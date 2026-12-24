// ─── Typed endpoint functions ────────────────────────────────────────────────
// Components never build URLs themselves; they call these functions.
// The paths here are the contract for the future backend (docs/API.md).

import { request, qs } from './client';
import type {
  Category,
  ContentPage,
  Faq,
  HomePage,
  Navigation,
  Product,
  ProductList,
  ProductQuery,
  GalleryPhoto,
  QuoteInput,
  Service,
  SiteSettings,
  SubmissionResult,
  Testimonial,
} from '@/types/api';

type Opts = { signal?: AbortSignal };

export const api = {
  // Site-wide
  getSiteSettings: (o?: Opts) => request<SiteSettings>('/site', o),
  getNavigation: (o?: Opts) => request<Navigation>('/navigation', o),

  // Pages
  getHomePage: (o?: Opts) => request<HomePage>('/pages/home', o),
  getPage: (slug: string, o?: Opts) => request<ContentPage>(`/pages/${encodeURIComponent(slug)}`, o),

  // Catalogue
  getCategories: (o?: Opts) => request<Category[]>('/categories', o),
  getCategory: (slug: string, o?: Opts) =>
    request<Category>(`/categories/${encodeURIComponent(slug)}`, o),
  getProducts: (query: ProductQuery = {}, o?: Opts) =>
    request<ProductList>(
      `/products${qs({
        category: query.category,
        subcategory: query.subcategory,
        availability: query.availability,
        q: query.q,
        featured: query.featured,
        slugs: query.slugs,
      })}`,
      o,
    ),
  getProduct: (slug: string, o?: Opts) =>
    request<Product>(`/products/${encodeURIComponent(slug)}`, o),

  // Services, work, social proof
  getServices: (o?: Opts) => request<Service[]>('/services', o),
  getService: (slug: string, o?: Opts) =>
    request<Service>(`/services/${encodeURIComponent(slug)}`, o),
  getGallery: (o?: Opts) => request<GalleryPhoto[]>('/gallery', o),
  getTestimonials: (o?: Opts) => request<Testimonial[]>('/testimonials', o),
  getFaqs: (topic?: Faq['topic'], o?: Opts) => request<Faq[]>(`/faqs${qs({ topic })}`, o),

  // Submissions
  submitQuote: (input: QuoteInput) =>
    request<SubmissionResult>('/quotes', { method: 'POST', body: input }),
};

export type Api = typeof api;
