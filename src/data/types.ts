export interface Offer {
  id: string;
  sku: string;
  sourceRow: number;
  code: string;
  rawSpec: string;
  packLabel: string;
  strength: string;
  vialCount: number;
  inferredVials: boolean;
  price: number;
  currency: 'USD';
  priceUnit: 'Box';
  actualContent: string;
  actualContentRaw: string;
  actualContentNote: string | null;
  duplicateQuote: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  abbr: string;
  category: string;
  categoryName: string;
  categoryShort: string;
  klass: string;
  tagline: string;
  summary: string;
  focus: string[];
  aliases: string[];
  keywords?: string[];
  image?: { src: string; width: number; height: number };
  purity: string;
  format: string;
  storage: string;
  coa: string;
  use: string;
  note: string | null;
  featured: number | null;
  offers: Offer[];
  priceFrom: number;
  priceTo: number;
  offerCount: number;
  codes: string[];
  abbrDisplay: string;
  specSummary: string;
  actualSummary: string;
}

export interface Category {
  slug: string;
  name: string;
  navLabel: string;
  short: string;
  icon: string;
  accent: string;
  tagline: string;
  intro: string;
  focus: string[];
  productCount: number;
  offerCount: number;
}

export interface SiteInfo {
  name: string;
  legalName: string;
  url: string;
  email: string;
  phone: string;
  phoneE164: string;
  whatsapp: string;
  currency: string;
  priceUnit: string;
  purity: number;
}

export interface Catalog {
  schemaVersion: string;
  generatedAt: string;
  site: SiteInfo;
  stats: {
    products: number;
    offers: number;
    categories: number;
    purity: number;
    currency: string;
    minPrice: number;
    maxPrice: number;
  };
  categories: Category[];
  products: Product[];
}
