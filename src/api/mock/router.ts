// ─── Stub API ────────────────────────────────────────────────────────────────
// An in-browser imitation of the backend. Each route mirrors an endpoint in
// docs/API.md and returns data from ./data/*.json. Edit the JSON to change
// site content until the real backend is ready.

import site from './data/site.json';
import navigation from './data/navigation.json';
import home from './data/home.json';
import categoriesData from './data/categories.json';
import productsData from './data/products.json';
import services from './data/services.json';
import gallery from './data/gallery.json';
import testimonials from './data/testimonials.json';
import faqs from './data/faqs.json';
import pages from './data/pages.json';
import type {
  Availability,
  Category,
  EnquiryInput,
  Faq,
  Product,
  QuoteInput,
} from '@/types/api';

interface MockResponse {
  status: number;
  body: unknown;
}

const products = productsData as Product[];
const categories: Category[] = (categoriesData as Category[]).map((c) => ({
  ...c,
  productCount: products.filter((p) => p.categorySlug === c.slug && p.availability.includes('hire')).length,
}));

const ok = (body: unknown): MockResponse => ({ status: 200, body });
const notFound = (what: string): MockResponse => ({ status: 404, body: { message: `${what} not found` } });
const badRequest = (message: string): MockResponse => ({ status: 400, body: { success: false, message } });

function filterProducts(params: URLSearchParams) {
  const category = params.get('category');
  const sub = params.get('subcategory');
  const availability = params.get('availability') as Availability | null;
  const q = params.get('q')?.trim().toLowerCase();
  const featured = params.get('featured') === 'true';
  const slugs = params.get('slugs')?.split(',').filter(Boolean);

  let items = products.filter((p) => {
    if (category && p.categorySlug !== category) return false;
    if (sub && p.subcategorySlug !== sub) return false;
    if (availability && !p.availability.includes(availability)) return false;
    if (featured && !p.featured) return false;
    if (slugs && !slugs.includes(p.slug)) return false;
    if (q) {
      const hay = `${p.name} ${p.summary} ${p.tags.join(' ')}`.toLowerCase();
      if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  });
  if (slugs) items = slugs.map((s) => items.find((p) => p.slug === s)).filter(Boolean) as Product[];
  return { items, total: items.length };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEnquiry(input: Partial<EnquiryInput> | undefined): string | null {
  if (!input) return 'Missing form data';
  if (input.company) return 'Submission rejected';
  if (!input.name || input.name.trim().length < 2) return 'Please enter your name';
  if (!input.email || !EMAIL_RE.test(input.email)) return 'Please enter a valid email address';
  if (!input.message || input.message.trim().length < 10) return 'Please tell us a little more about your event';
  return null;
}

let refCounter = 1000;
const reference = (prefix: string) => `${prefix}-${new Date().getFullYear()}-${++refCounter}`;

export function handleMockRequest(method: string, rawPath: string, body?: unknown): MockResponse {
  const url = new URL(rawPath, 'http://mock.local');
  const path = url.pathname.replace(/\/$/, '') || '/';
  const seg = path.split('/').filter(Boolean).map(decodeURIComponent);

  if (method === 'GET') {
    switch (seg[0]) {
      case 'site':
        return ok(site);
      case 'navigation':
        return ok(navigation);
      case 'pages': {
        if (seg[1] === 'home') return ok(home);
        const page = (pages as Record<string, unknown>)[seg[1] ?? ''];
        return page ? ok(page) : notFound('Page');
      }
      case 'categories': {
        if (!seg[1]) return ok(categories);
        const c = categories.find((x) => x.slug === seg[1]);
        return c ? ok(c) : notFound('Category');
      }
      case 'products': {
        if (!seg[1]) return ok(filterProducts(url.searchParams));
        const p = products.find((x) => x.slug === seg[1]);
        return p ? ok(p) : notFound('Product');
      }
      case 'services': {
        if (!seg[1]) return ok(services);
        const s = services.find((x) => x.slug === seg[1]);
        return s ? ok(s) : notFound('Service');
      }
      case 'gallery':
        // Built by `npm run gallery`. Hidden photos and bookkeeping fields stay out of the response.
        return ok(
          (gallery as Array<Record<string, unknown>>)
            .filter((p) => !p.hidden)
            .map(({ source: _s, version: _v, hidden: _h, hiddenReason: _r, ...photo }) => photo),
        );
      case 'testimonials':
        return ok(testimonials);
      case 'faqs': {
        const topic = url.searchParams.get('topic') as Faq['topic'] | null;
        return ok(topic ? (faqs as Faq[]).filter((f) => f.topic === topic) : faqs);
      }
    }
  }

  if (method === 'POST') {
    if (path === '/quotes') {
      const q = body as QuoteInput;
      const err = validateEnquiry(q);
      if (err) return badRequest(err);
      if (!q.hireStart) return badRequest('Please choose a hire start date');
      return ok({ success: true, reference: reference('QTE'), message: 'Quote request received. We will send your itemised quote shortly.' });
    }
  }

  return { status: 404, body: { message: `No stub for ${method} ${path}` } };
}
