# Deploy to AWS: EC2 + shared ALB + ACM + Route 53

This guide deploys the **Mega Prosound** website (`www.megaprosound.com`) to the same AWS account as Sure Law Solicitors.

The site runs on its own small **EC2 instance**. It **shares the Application Load Balancer you already built for Sure Law**: one load balancer can serve both websites by looking at the domain name in each request. This saves the ALB's fixed fee, about £16–£18 a month.

> **You are new to AWS.** Every step is spelled out. Follow the parts in order. Anything named `sure-law-…` already exists from the Sure Law deployment. Anything named `mps-…` is new.

---

## How this differs from the Sure Law guide

| | Sure Law | Mega Prosound |
|---|---|---|
| App type | Next.js server app | React single-page app (Vite build) served by a tiny Node server |
| Port | 3000 | **3001**, so both sites can share one instance if you choose ([Appendix A](#appendix-a--run-on-the-existing-sure-law-instance-instead)) |
| Health check path | `/` | **`/health`** |
| Load balancer | `sure-law-alb` (new) | **reuses `sure-law-alb`** with host-based rules |
| Node.js | 20 | **22 LTS** (Node 20 reached end of life in April 2026) |
| Certificate validation | CNAMEs added at the registrar | One click: **"Create records in Route 53"** |

---

## Architecture

```
Browser (HTTPS)
     │
     ▼
Route 53  (megaprosound.com + www.megaprosound.com)
     │
     ▼
sure-law-alb  (already exists)  ← ACM certificates for BOTH domains (SNI)
  Port 80  → redirect to HTTPS                       (already set up)
  Port 443 → rules, checked in priority order:
     1. Host = megaprosound.com          → 301 redirect to https://www.megaprosound.com
     2. Host = www.megaprosound.com      → forward to mps-tg
     Default                             → forward to sure-law-tg   (unchanged)
     │
     ▼
mps-tg  (target group, port 3001, health check /health)
     │
     ▼
EC2 mps-web  (Node 22 + PM2 → server/server.mjs serving dist/)
```

---

## Estimated monthly cost (extra, on top of Sure Law)

| Resource | Type | Approx. cost |
|---|---|---|
| EC2 | t3.micro (eu-west-2) + 8–20 GB gp3 | ~£7–£9/month |
| Application Load Balancer | **Shared — no new fixed fee** | £0 + a little extra LCU usage |
| ACM certificate | — | **Free** |
| Route 53 hosted zone | 1 zone | ~£0.40/month |
| Data transfer | First 100 GB/month free | ~£0 |

> **Total extra: roughly £8–£10 a month.** These are estimates; check the [AWS Pricing Calculator](https://calculator.aws/) for current prices. The site is static and light, so a `t3.micro` (1 GB RAM) is enough. If builds on the server run out of memory, add swap ([Step 7b](#step-7b--add-swap-space-recommended-on-t3micro)) or build on your Mac instead ([Option 9B](#option-9b--build-on-your-mac-and-copy-the-files)).

---

## Prerequisites

- Access to the **same AWS account** as Sure Law, region **Europe (London) eu-west-2**
- The **AWS CLI** configured (you did this for Sure Law: `aws configure`)
- The domain **megaprosound.com** (already registered)
- The project in a GitHub repository, e.g. `https://github.com/kaytom/megaprosound` (replace with your real repo URL throughout)
- On your Mac: Node.js 22 LTS (`brew install node@22`) if you want to build or test locally

### Before deploying — test the site locally once

```bash
cd megaprosound
npm install          # first time only; creates package-lock.json — commit it
npm run dev          # opens http://localhost:5173
npm run build        # production build into dist/
npm start            # serves dist/ on http://localhost:3001 exactly as EC2 will
```

Commit `package-lock.json` after the first `npm install`. The server then installs the exact same versions.

---

## Part 1 — Point the domain at AWS (Route 53)

Do this first, because the certificate in Part 3 is validated through Route 53.

### Step 1 — Check where megaprosound.com is registered

- **If you registered it in Route 53** (Route 53 → *Registered domains* lists it), a hosted zone was created automatically. Open **Route 53 → Hosted zones → megaprosound.com** and go to Part 2.
- **If it is registered elsewhere** (GoDaddy, Namecheap, 123-reg, etc.), do Steps 2 and 3.

### Step 2 — Create a hosted zone

1. AWS Console → search **Route 53** → **Hosted zones** → **Create hosted zone**
2. **Domain name:** `megaprosound.com`  **Type:** Public hosted zone → **Create hosted zone**
3. Note the **4 nameservers** in the `NS` record (e.g. `ns-123.awsdns-45.com`)

### Step 3 — Change the nameservers at your registrar

1. Log in to the registrar → DNS / Nameserver settings for `megaprosound.com`
2. Replace the existing nameservers with the 4 Route 53 nameservers → Save
3. Propagation usually takes a few hours, and at most 48. Carry on while you wait.

> **Email warning:** if you already receive email at `@megaprosound.com`, copy your existing **MX** (and any **TXT/SPF/DKIM**) records into the new Route 53 zone **before** switching nameservers, or email will stop arriving.

---

## Part 2 — Launch the EC2 instance

### Step 4 — Key pair

EC2 → **Key Pairs** → **Create key pair**
- **Name:** `mps-key` · **Type:** RSA · **Format:** `.pem` → **Create** (it downloads)

```bash
mv ~/Downloads/mps-key.pem ~/.ssh/mps-key.pem
chmod 400 ~/.ssh/mps-key.pem
```

### Step 5 — Security group for the instance

EC2 → **Security Groups** → **Create security group**
- **Name:** `mps-ec2-sg` · **Description:** `EC2 for Mega Prosound website` · **VPC:** default
- **Inbound rules:**

  | Type | Port | Source | Why |
  |---|---|---|---|
  | SSH | 22 | **My IP** | Your SSH access only |
  | Custom TCP | 3001 | **`sure-law-alb-sg`** (start typing and pick the security group) | Only the load balancer can reach the app |

- **Create security group**

> Unlike the Sure Law guide, there is no "open to everyone, tighten later" step: the load balancer's security group already exists, so you can lock port 3001 to it straight away.

### Step 6 — Launch the instance

EC2 → **Instances** → **Launch instances**
- **Name:** `mps-web`
- **AMI:** Amazon Linux 2023
- **Instance type:** `t3.micro`
- **Key pair:** `mps-key`
- **Network settings → Edit:** default VPC · any eu-west-2 subnet · **Auto-assign public IP: Enable** · **Select existing security group:** `mps-ec2-sg`
- **Storage:** 20 GB gp3
- **Launch instance** → wait for **Running** and **2/2 checks passed**, then note the **Public IPv4 address**

> **Tip:** allocate an **Elastic IP** (EC2 → Elastic IPs → Allocate → Associate with `mps-web`) so the SSH address doesn't change when the instance restarts. An Elastic IP attached to a running instance is billed like any public IPv4 address (about £3 a month).

---

## Part 3 — Set up the app on the server

### Step 7 — Connect and install Node.js 22, Git and PM2

```bash
ssh -i ~/.ssh/mps-key.pem ec2-user@YOUR_EC2_PUBLIC_IP
```

On the server:

```bash
# Node.js 22 LTS
curl -fsSL https://rpm.nodesource.com/setup_22.x | sudo bash -
sudo dnf install -y nodejs git
node --version     # v22.x.x

# PM2 keeps the site running and restarts it after reboots
sudo npm install -g pm2
```

#### Step 7b — Add swap space (recommended on t3.micro)

1 GB of RAM can be tight while building. Add 1 GB of swap once:

```bash
sudo dd if=/dev/zero of=/swapfile bs=1M count=1024
sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile swap swap defaults 0 0' | sudo tee -a /etc/fstab
```

### Step 8 — Get the code

```bash
cd ~
git clone https://github.com/kaytom/megaprosound.git
cd megaprosound
```

(For a private repo, use a GitHub personal access token or deploy key when prompted.)

### Step 9 — Configure and build

#### Option 9A — Build on the server (simplest)

```bash
cp .env.example .env.production.local
nano .env.production.local
```

Set:

```
VITE_SITE_URL=https://www.megaprosound.com
VITE_API_MODE=mock
VITE_MOCK_LATENCY_MS=0
```

`VITE_API_MODE=mock` serves the stubbed content built into the UI. When the real backend is ready, change it to `live` and set `VITE_API_BASE_URL` (see [Part 7](#part-7--when-the-backend-is-ready)).

Save (`Ctrl+X`, `Y`, `Enter`), then:

```bash
npm ci        # or "npm install" if package-lock.json isn't committed yet
npm run build # type-checks, then writes the production site to dist/
```

#### Option 9B — Build on your Mac and copy the files

If the server struggles to build, build locally and copy only what's needed:

```bash
# on your Mac, in the project folder
npm run build
scp -i ~/.ssh/mps-key.pem -r dist server ecosystem.config.cjs package.json \
  ec2-user@YOUR_EC2_PUBLIC_IP:~/megaprosound/
```

The server needs **no** `npm install` for this option: `server/server.mjs` has zero dependencies.

### Step 10 — Start with PM2

```bash
cd ~/megaprosound
pm2 start ecosystem.config.cjs
pm2 status                       # megaprosound → online
curl http://localhost:3001/health
# {"status":"ok","uptime":3}

pm2 save
sudo env PATH=$PATH pm2 startup systemd -u ec2-user --hp /home/ec2-user
# run the exact command PM2 prints, then:
pm2 save
```

---

## Part 4 — SSL certificate (ACM)

### Step 11 — Request the certificate

1. AWS Console → **Certificate Manager** (region **eu-west-2**, the same region as the ALB) → **Request** → **Request a public certificate** → **Next**
2. **Fully qualified domain names:**
   - `megaprosound.com`
   - `www.megaprosound.com`
3. **Validation method:** DNS validation → **Request**

### Step 12 — Validate it with one click

1. Open the new certificate (status **Pending validation**)
2. Click **Create records in Route 53** → select both domains → **Create records**
3. Status changes to **Issued** within 5–30 minutes. (If you changed nameservers in Step 3, it waits until they have propagated.)

> Leave the `_…acm-validations.aws` CNAME records in place forever. ACM uses them to auto-renew the certificate for free.

---

## Part 5 — Connect the site to the existing load balancer

### Step 13 — Create the target group

EC2 → **Target Groups** → **Create target group**
- **Target type:** Instances · **Name:** `mps-tg` · **Protocol:** HTTP · **Port:** `3001` · **VPC:** default
- **Health checks:** Protocol HTTP · **Path:** `/health`
  - Advanced: Healthy threshold `2`, Interval `15` seconds (faster recovery after deploys)
- **Next** → tick `mps-web` → **Include as pending below** → **Create target group**

### Step 14 — Add the certificate to the HTTPS listener

1. EC2 → **Load Balancers** → `sure-law-alb` → **Listeners and rules** tab
2. Click **HTTPS:443** → **Certificates** tab → **Add certificate**
3. Tick the `megaprosound.com` certificate → **Include as pending below** → **Add pending certificates**

The ALB now holds both certificates and automatically presents the right one for each domain (SNI). The Sure Law certificate remains the default; don't change it.

### Step 15 — Add host-based rules

Still on **HTTPS:443** → **Rules** tab → **Add rule**.

**Rule 1 — redirect the bare domain to www**
- **Name:** `mps-apex-redirect`
- **Add condition:** **Host header** → `megaprosound.com`
- **Action:** **Redirect to URL** → Protocol `HTTPS`, Port `443`, Host `www.megaprosound.com`, Path `/#{path}`, Query `#{query}`, Status code **301**
- **Priority:** `10` → **Create**

**Rule 2 — send www to the new site**
- **Name:** `mps-www`
- **Add condition:** **Host header** → `www.megaprosound.com`
- **Action:** **Forward to target group** → `mps-tg`
- **Priority:** `20` → **Create**

The listener's **Default** action stays as **forward to `sure-law-tg`**, so Sure Law is unaffected. The existing **HTTP:80 → HTTPS** redirect already covers the new domain too.

> **Tip:** Rule priorities only matter between rules. If Sure Law later gets its own host rules, give them different numbers (e.g. 30, 40).

---

## Part 6 — DNS records and checks

### Step 16 — Point the domain at the ALB

Route 53 → **Hosted zones** → `megaprosound.com` → **Create record**. Create two records:

| Record name | Type | Alias | Route traffic to |
|---|---|---|---|
| `www` | A | **On** | Alias to Application and Classic Load Balancer → eu-west-2 → `sure-law-alb` |
| *(blank — the root domain)* | A | **On** | Alias to Application and Classic Load Balancer → eu-west-2 → `sure-law-alb` |

### Step 17 — Check target health

EC2 → **Target Groups** → `mps-tg` → **Targets** → `mps-web` should be **healthy** within a minute.

If it's **unhealthy**:
- On the server: `pm2 status` and `curl localhost:3001/health`
- `mps-ec2-sg` allows port **3001** from **`sure-law-alb-sg`** (Step 5)
- The target group port is **3001** and the path is **`/health`** (Step 13)

### Step 18 — Test

Before DNS has propagated, you can test through the ALB with the right host name:

```bash
curl -sI https://YOUR-ALB-DNS-NAME.eu-west-2.elb.amazonaws.com/ \
  -H "Host: www.megaprosound.com" -k | head -5
```

After propagation, check each of these:

- `https://www.megaprosound.com` loads with a padlock
- `http://www.megaprosound.com` redirects to `https://`
- `https://megaprosound.com` redirects to `https://www.megaprosound.com`
- A deep link such as `https://www.megaprosound.com/hire/sound-equipment` loads directly (and on refresh)
- `https://www.surelawsolicitors.co.uk` still works

---

## Part 7 — When the backend is ready

The UI already calls the API endpoints listed in `docs/API.md`. To switch from the stub data to a real backend:

1. Deploy the backend (for example on the same instance on port 8080, or its own instance), with a target group `mps-api-tg` and health check path `/api/health`.
2. On `sure-law-alb` → HTTPS:443, add a rule **above** `mps-www` (e.g. priority 15): Host `www.megaprosound.com` **AND** Path `/api/*` → forward to `mps-api-tg`.
3. In `.env.production.local` set `VITE_API_MODE=live` and `VITE_API_BASE_URL=/api`, then redeploy (Part 8).

The site and the API then share one domain, so no CORS setup is needed.

---

## Part 8 — Redeploying updates

On the server:

```bash
ssh -i ~/.ssh/mps-key.pem ec2-user@YOUR_EC2_PUBLIC_IP
cd ~/megaprosound
./scripts/deploy.sh
```

The script pulls from `main`, installs dependencies, builds, reloads PM2 and checks `/health`.

For Option 9B, rebuild on your Mac, copy `dist` again with `scp`, then run `pm2 reload megaprosound`.

Caching is handled for you: `index.html` is never cached, and the hashed files in `dist/assets/` are cached for a year. Visitors get new versions immediately after a deploy.

---

## Useful commands

```bash
# On the server
pm2 status
pm2 logs megaprosound          # live logs
pm2 reload megaprosound        # zero-downtime restart
curl localhost:3001/health

# From your Mac
aws elbv2 describe-target-health --region eu-west-2 \
  --target-group-arn $(aws elbv2 describe-target-groups --names mps-tg \
  --region eu-west-2 --query 'TargetGroups[0].TargetGroupArn' --output text)

aws acm list-certificates --region eu-west-2
```

---

## Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| Sure Law site now shows Mega Prosound (or vice versa) | Host rule missing or wrong | Check Step 15. Only `www.megaprosound.com` forwards to `mps-tg`; the default stays `sure-law-tg` |
| Browser warns the certificate is for surelawsolicitors.co.uk | Mega Prosound cert not added to the listener | Step 14 |
| 502 Bad Gateway | App stopped or crashed | `pm2 status`, `pm2 logs megaprosound` |
| 503 Service Unavailable | No healthy targets in `mps-tg` | Step 17 checks |
| Deep links 404 | Requests are hitting something other than `server.mjs` | Make sure PM2 runs `ecosystem.config.cjs`, not `vite preview` |
| Blank page after deploy | Old tab still holds stale files | Hard refresh. If it persists, check `dist/index.html` exists and run `pm2 reload megaprosound` |
| `npm run build` killed / out of memory | 1 GB instance | Add swap (Step 7b) or use Option 9B |
| Certificate stuck "Pending validation" | Nameservers not switched yet | Wait for propagation; check at https://dnschecker.org |
| Emails stopped after the DNS move | MX records not copied | Add your mail provider's MX/TXT records to Route 53 |

---

## Shutting down (stop billing for this site only)

Remove things in this order. **Do not delete `sure-law-alb`**, because Sure Law uses it.

1. `sure-law-alb` → HTTPS:443 → delete rules `mps-www` and `mps-apex-redirect`, and remove the megaprosound certificate
2. EC2 → Target Groups → delete `mps-tg`
3. EC2 → Instances → `mps-web` → **Terminate**. This deletes its disk; your code stays safe in GitHub.
4. Release the Elastic IP if you allocated one
5. Route 53 → delete the `www` and root A records (keep the zone if the domain or email still uses it)
6. ACM certificates are free, so you can leave them

---

## Appendix A — Run on the existing Sure Law instance instead

To save the cost of the new instance, you can run both sites on `sure-law-web`, because Mega Prosound uses port 3001 and Sure Law uses 3000:

1. Skip Steps 4–6. SSH into `sure-law-web` and do Steps 7–10 there (Node is already installed; check `node --version`. Sure Law runs on Node 20, which also works for this site).
2. Edit `sure-law-ec2-sg` → add inbound **Custom TCP 3001** from `sure-law-alb-sg`.
3. In Step 13, register **`sure-law-web`** in `mps-tg` (port 3001).

The trade-off: one server problem takes both sites down, and a t3.small shares its 2 GB of memory between them.

## Appendix B — Fixes compared with the Sure Law guide

Worth applying to the Sure Law guide too:

- Its "Shutting down" section mentions deleting an **ECS service**. There isn't one in that setup, so ignore that step.
- It validates the certificate with CNAMEs at the registrar, but then moves DNS to Route 53. Creating the hosted zone first and using **Create records in Route 53** avoids doing it twice.
- **Node 20 reached end of life in April 2026.** Plan to move Sure Law to Node 22 LTS.
- `pm2 startup` needs `sudo env PATH=$PATH …` on Amazon Linux, or the generated service can't find `node`.
