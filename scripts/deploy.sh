#!/usr/bin/env bash
# ─── Redeploy Mega Prosound on the EC2 instance ─────────────────────────────
# Run ON the server from the project folder:   ./scripts/deploy.sh
# Pulls the latest code, installs dependencies, builds, and reloads PM2.
set -euo pipefail

cd "$(dirname "$0")/.."

echo "→ Pulling latest code"
git pull --ff-only origin main

echo "→ Installing dependencies"
if [ -f package-lock.json ]; then
  npm ci --no-audit --no-fund
else
  npm install --no-audit --no-fund
fi

echo "→ Building"
npm run build

echo "→ Reloading app"
if pm2 describe megaprosound > /dev/null 2>&1; then
  pm2 reload megaprosound
else
  pm2 start ecosystem.config.cjs
  pm2 save
fi

sleep 2
if curl -fsS "http://localhost:${PORT:-3001}/health" > /dev/null; then
  echo "✓ Deployed — health check OK"
else
  echo "✗ Health check failed — run: pm2 logs megaprosound" >&2
  exit 1
fi
