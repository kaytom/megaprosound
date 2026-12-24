// ─── API contract ─────────────────────────────────────────────────────────────
// These types describe every payload the UI expects. The mock layer
// (src/api/mock) returns exactly these shapes, and a real backend must too.
// See docs/API.md for the endpoint list.

export type IconName =
  | 'speaker'
  | 'sliders'
  | 'mic'
  | 'music'
  | 'drum'
  | 'guitar'
  | 'piano'
  | 'lightbulb'
  | 'zap'
  | 'cable'
  | 'truck'
  | 'wrench'
  | 'shopping-bag'
  | 'disc'
  | 'headphones'
  | 'calendar'
  | 'building'
  | 'party'
  | 'church'
  | 'heart'
  | 'briefcase'
  | 'shield'
  | 'clock'
  | 'package'
  | 'waveform'
  | 'radio';

export interface ImageRef {
  /** Absolute URL or path under /public. Null means "show the branded placeholder". */
  src: string | null;
  alt: string;
  /** 'contain' for product cut-outs on a plain background, so nothing is cropped */
  fit?: 'cover' | 'contain';
  /** Backdrop colour behind a 'contain' image (defaults to white) */
  background?: string;
  /** CSS object-position for 'cover' crops, e.g. 'center 20%' to keep the top of the photo */
  position?: string;
  /** Photo credit / licence, shown where the image is displayed large */
  credit?: string;
}

export interface Cta {
  label: string;
  href: string;
}

// ── Site settings ────────────────────────────────────────────────────────────
export interface SocialLink {
  platform: 'instagram' | 'facebook' | 'youtube' | 'tiktok' | 'x' | 'linkedin';
  handle: string;
  url: string;
}

export interface SiteSettings {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  phone: { display: string; e164: string };
  whatsapp: { display: string; e164: string } | null;
  email: string;
  serviceArea: string;
  address: string | null;
  socials: SocialLink[];
  companyNumber: string | null;
  vatNumber: string | null;
}

// ── Navigation ───────────────────────────────────────────────────────────────
export interface NavChild {
  label: string;
  href: string;
  description?: string;
  icon?: IconName;
}

export interface NavGroup {
  label: string;
  href: string;
  children: NavChild[];
}

export interface NavItem {
  label: string;
  href: string;
  /** When present the item opens a mega menu of groups */
  groups?: NavGroup[];
  /** Optional feature link shown at the foot of a mega menu */
  footerLinks?: Cta[];
}

export interface Navigation {
  primary: NavItem[];
  headerCta: Cta;
  footer: { heading: string; links: Cta[] }[];
  legal: Cta[];
}

// ── Pages / sections ─────────────────────────────────────────────────────────
export interface HeroBlock {
  eyebrow: string;
  title: string;
  highlight: string;
  subtitle: string;
  primaryCta: Cta;
  secondaryCta: Cta;
  image: ImageRef;
  badges: string[];
}

export interface Feature {
  icon: IconName;
  title: string;
  text: string;
}

export interface ProcessStep {
  title: string;
  text: string;
}

export interface EventType {
  icon: IconName;
  title: string;
  text: string;
}

export interface HomePage {
  hero: HeroBlock;
  marquee: string[];
  intro: { eyebrow: string; title: string; text: string; points: string[] };
  featuredCategorySlugs: string[];
  featuredProductSlugs: string[];
  eventTypes: { title: string; subtitle: string; items: EventType[] };
  process: { title: string; subtitle: string; steps: ProcessStep[] };
  whyUs: { title: string; subtitle: string; features: Feature[] };
  cta: { title: string; text: string; primaryCta: Cta; secondaryCta: Cta };
}

export interface ContentSection {
  heading: string;
  body: string[];
  bullets?: string[];
}

export interface ContentPage {
  slug: string;
  title: string;
  intro: string;
  image: ImageRef | null;
  sections: ContentSection[];
  updatedAt?: string;
}

// ── Catalogue ────────────────────────────────────────────────────────────────
export interface Subcategory {
  slug: string;
  name: string;
  /** 'table' shows the products as a comparison table instead of cards */
  layout?: 'cards' | 'table';
  /** Table columns: which spec to show, and its heading */
  columns?: { spec: string; label: string }[];
}

export interface Category {
  slug: string;
  name: string;
  icon: IconName;
  summary: string;
  description: string;
  image: ImageRef;
  subcategories: Subcategory[];
  productCount: number;
}

export type Availability = 'hire' | 'sale';

export interface Product {
  slug: string;
  name: string;
  categorySlug: string;
  subcategorySlug: string;
  availability: Availability[];
  /** Hire price per day in GBP, null = price on application */
  dayRate: number | null;
  /** Hire price per weekend (Fri–Mon) in GBP */
  weekendRate: number | null;
  /** Sale price in GBP, null when not for sale or POA */
  salePrice: number | null;
  condition?: 'new' | 'ex-hire' | 'used';
  summary: string;
  description: string;
  specs: { label: string; value: string }[];
  includes: string[];
  image: ImageRef;
  tags: string[];
  featured: boolean;
  inStock: boolean;
}

export interface ProductQuery {
  category?: string;
  subcategory?: string;
  availability?: Availability;
  q?: string;
  featured?: boolean;
  slugs?: string[];
}

export interface ProductList {
  items: Product[];
  total: number;
}

// ── Services / work / testimonials / FAQ ─────────────────────────────────────
export interface Service {
  slug: string;
  title: string;
  icon: IconName;
  summary: string;
  description: string[];
  highlights: string[];
  image: ImageRef;
  cta: Cta;
}

export interface GalleryPhoto {
  id: string;
  /** Large image for the full-screen viewer */
  src: string;
  /** Small image for the grid */
  thumb: string;
  width: number;
  height: number;
  /** Width of the grid image (its height is at most 640px) */
  thumbWidth?: number;
  /** Main colour, shown while the image loads */
  color: string;
  alt: string;
  caption: string;
  /** From the gallery/ sub-folder; null when the photo is in the top folder */
  category: string | null;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  context: string;
  rating?: number;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  topic: 'hire' | 'sales' | 'events' | 'general';
}

// ── Submissions ──────────────────────────────────────────────────────────────
export interface EnquiryInput {
  name: string;
  email: string;
  phone: string;
  eventType: string;
  eventDate: string;
  venue: string;
  message: string;
  /** Honeypot – must be empty */
  company?: string;
}

export interface QuoteLine {
  productSlug: string;
  name: string;
  quantity: number;
}

export interface QuoteInput extends EnquiryInput {
  hireStart: string;
  hireEnd: string;
  delivery: 'collect' | 'deliver' | 'deliver-and-setup';
  items: QuoteLine[];
}

export interface SubmissionResult {
  success: boolean;
  reference?: string;
  message: string;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}
