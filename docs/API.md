# Mega Prosound — API contract

The website gets **all** of its content from the endpoints below. Today they are answered by the stub in `src/api/mock/router.ts`, which reads the JSON files in `src/api/mock/data/`. A real backend must return the **same shapes**, which are defined as TypeScript types in `src/types/api.ts`.

- Base URL: `VITE_API_BASE_URL` (default `/api`)
- Content type: `application/json`
- Errors: a non-2xx status with `{ "message": "Human readable reason" }`
- Prices are numbers in GBP, excluding VAT. `null` means "price on application".
- Images: `{ "src": string | null, "alt": string }`. When `src` is `null`, the UI shows a branded placeholder.

## Site & navigation

| Method | Path | Returns | Used by |
|---|---|---|---|
| GET | `/site` | `SiteSettings` — name, phone, WhatsApp, email, service area, address, socials | Header, footer, call buttons |
| GET | `/navigation` | `Navigation` — main menu (with mega-menu groups), header CTA, footer columns, legal links | Header, mobile menu, footer |

## Pages

| Method | Path | Returns | Notes |
|---|---|---|---|
| GET | `/pages/home` | `HomePage` | Hero, marquee, intro, featured categories/products (by slug), event types, process, why us, CTA |
| GET | `/pages/{slug}` | `ContentPage` | `about`, `privacy-policy`, `terms-of-hire`. Add more slugs plus a route in `App.tsx` |

## Catalogue

| Method | Path | Returns | Notes |
|---|---|---|---|
| GET | `/categories` | `Category[]` | Top-level hire categories, each with subcategories and `productCount` |
| GET | `/categories/{slug}` | `Category` | 404 if unknown |
| GET | `/products` | `{ items: Product[], total: number }` | Query params below |
| GET | `/products/{slug}` | `Product` | 404 if unknown |

`/products` query parameters (all optional; combine freely):

| Param | Example | Meaning |
|---|---|---|
| `category` | `sound-equipment` | Category slug |
| `subcategory` | `microphones` | Subcategory slug |
| `availability` | `hire` or `sale` | Only items available that way |
| `q` | `wireless mic` | Text search over name, summary and tags (all words must match) |
| `featured` | `true` | Only featured items |
| `slugs` | `a,b,c` | Specific items, returned in this order |

### Product shape (abridged)

```json
{
  "slug": "wireless-mic-handheld-pair",
  "name": "Wireless Handheld Microphone (Pair)",
  "categorySlug": "sound-equipment",
  "subcategorySlug": "microphones",
  "availability": ["hire", "sale"],
  "dayRate": 60,
  "weekendRate": 90,
  "salePrice": 649,
  "condition": "new",
  "summary": "One-line card text",
  "description": "Full description",
  "specs": [{ "label": "Channels", "value": "2" }],
  "includes": ["Receiver", "Batteries"],
  "image": { "src": null, "alt": "Wireless handheld microphones" },
  "tags": ["wedding", "church"],
  "featured": true,
  "inStock": true
}
```

## Services, work, social proof

| Method | Path | Returns |
|---|---|---|
| GET | `/services` | `Service[]` |
| GET | `/services/{slug}` | `Service` |
| GET | `/gallery` | `GalleryPhoto[]` (photos for "Our Work", built by `npm run gallery`) |
| GET | `/testimonials` | `Testimonial[]` — return `[]` to hide the section |
| GET | `/faqs?topic=hire\|sales\|events\|general` | `Faq[]` |

## Submissions

| Method | Path | Body | Returns |
|---|---|---|---|

| POST | `/quotes` | `QuoteInput` (an enquiry plus `hireStart`, `hireEnd`, `delivery`, `items[]`) | `SubmissionResult` |

```json
// SubmissionResult
{ "success": true, "reference": "QTE-2026-1001", "message": "Quote request received…" }
```

Server-side rules the backend should enforce (the UI checks the same things first):

- `name` at least 2 characters, valid `email`, `message` at least 10 characters
- `company` is a honeypot field: reject the submission if it is not empty
- `/quotes` requires `hireStart`
- Rate-limit by IP (the Sure Law contact route's 5 per minute is a good starting point)
- Email the enquiry to the business (e.g. via Amazon SES) and store it

## Suggested backend roadmap

1. **Headless CMS or admin** for products, categories and pages, exposing these endpoints (e.g. Strapi, Payload, Sanity or a small Node/Express + PostgreSQL service).
2. **Image storage** in S3 with CloudFront, putting the URLs into `image.src`.
3. **Availability calendar**: add `GET /products/{slug}/availability?from&to` and show it on the product page.
4. **Online booking and deposits** (Stripe) once quotes are working.
