import { site, complianceShort, priceNote } from './site';
import type { Category, Offer, Product } from '../data/types';

export const absoluteUrl = (path: string): string => {
  if (/^https?:\/\//.test(path)) return path;
  return new URL(path, site.url).toString();
};

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${site.url}/#organization`,
  name: site.name,
  legalName: site.legalName,
  url: `${site.url}/`,
  sameAs: [
    'https://peptidealliance.io/guangdong-china/guangdong-mingji-biotechnology-co-ltd-rpmz4',
  ],
  logo: {
    '@type': 'ImageObject',
    url: absoluteUrl('/images/mingji-logo.png'),
    width: 512,
    height: 512,
  },
  image: absoluteUrl(site.defaultImage),
  email: site.email,
  telephone: site.phoneE164,
  description:
    'Guangdong Mingji Biotechnology Co., Ltd. supplies research-grade peptides, laboratory reference materials, and specialty formulations to qualified B2B buyers and research institutions, with transparent USD/box pricing and lot-specific COA documentation.',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Guangzhou',
    addressRegion: 'Guangdong',
    addressCountry: 'CN',
  },
  areaServed: [
    { '@type': 'Country', name: 'United States' },
    { '@type': 'Country', name: 'Canada' },
    { '@type': 'Country', name: 'United Kingdom' },
  ],
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: site.email,
      telephone: site.phoneE164,
      areaServed: 'US',
      availableLanguage: ['English', 'Chinese'],
    },
  ],
  knowsAbout: [
    'research peptides',
    'peptide purity testing',
    'HPLC analysis',
    'certificate of analysis',
    'laboratory reference materials',
    'B2B peptide supply',
  ],
};

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${site.url}/#website`,
  url: `${site.url}/`,
  name: `${site.name} — Research Peptides & Laboratory Materials`,
  publisher: { '@id': `${site.url}/#organization` },
  inLanguage: 'en-US',
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${site.url}/products/?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
};

export function productSchema(product: Product) {
  const offers = product.offers.map((offer) => offerSchema(offer, product));
  const aggregateOffer = aggregateOfferSchema(product);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${site.url}/products/${product.slug}/#product`,
    name: product.name,
    alternateName: [product.abbrDisplay, ...product.aliases].filter(Boolean),
    description: `${product.summary} ${complianceShort}`,
    image: [absoluteUrl(product.image?.src || '/images/og-default.jpg')],
    sku: product.offers.map((offer) => offer.sku).join(', '),
    mpn: product.abbrDisplay,
    category: product.categoryName,
    keywords: product.keywords?.join(', ') || undefined,
    brand: {
      '@type': 'Brand',
      name: site.name,
    },
    manufacturer: { '@id': `${site.url}/#organization` },
    additionalProperty: [
      {
        '@type': 'PropertyValue',
        name: 'Purity specification',
        value: '≥99% by HPLC',
      },
      {
        '@type': 'PropertyValue',
        name: 'Research category',
        value: product.categoryName,
      },
      {
        '@type': 'PropertyValue',
        name: 'Molecular class',
        value: product.klass,
      },
      {
        '@type': 'PropertyValue',
        name: 'Pack format',
        value: `${product.offerCount} box configurations`,
      },
      {
        '@type': 'PropertyValue',
        name: 'Intended use',
        value: 'Laboratory research use only',
      },
    ],
    offers: {
      ...aggregateOffer,
      offers,
    },
  };
}

export function offerSchema(offer: Offer, product: Product) {
  return {
    '@type': 'Offer',
    '@id': `${site.url}/products/${product.slug}/#${offer.id}`,
    sku: offer.sku,
    url: `${site.url}/products/${product.slug}/`,
    priceCurrency: offer.currency,
    price: offer.price.toFixed(2),
    priceValidUntil: new Date(Date.now() + 1000 * 60 * 60 * 24 * 180).toISOString().slice(0, 10),
    availability: 'https://schema.org/LimitedAvailability',
    itemCondition: 'https://schema.org/NewCondition',
    seller: { '@id': `${site.url}/#organization` },
    eligibleQuantity: {
      '@type': 'QuantitativeValue',
      value: 1,
      unitCode: 'BX',
      unitText: 'box',
    },
    description: `${offer.packLabel}; actual content ${offer.actualContent}. ${priceNote}`,
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: offer.price.toFixed(2),
      priceCurrency: 'USD',
      unitText: 'Box',
      referenceQuantity: {
        '@type': 'QuantitativeValue',
        value: offer.vialCount,
        unitCode: 'VI',
        unitText: 'vial',
      },
    },
  };
}

export function aggregateOfferSchema(product: Product) {
  return {
    '@type': 'AggregateOffer',
    priceCurrency: 'USD',
    lowPrice: product.priceFrom.toFixed(2),
    highPrice: product.priceTo.toFixed(2),
    offerCount: product.offerCount,
    availability: 'https://schema.org/LimitedAvailability',
    seller: { '@id': `${site.url}/#organization` },
  };
}

export function breadcrumbSchema(
  crumbs: Array<{ name: string; href?: string }>,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      ...(crumb.href ? { item: absoluteUrl(crumb.href) } : {}),
    })),
  };
}

export function faqSchema(items: Array<{ q: string; a: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function itemListSchema(
  name: string,
  products: Product[],
  listUrl: string,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    url: absoluteUrl(listUrl),
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: product.name,
      url: absoluteUrl(`/products/${product.slug}/`),
    })),
  };
}

export function collectionPageSchema(category: Category) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${site.url}/categories/${category.slug}/#collection`,
    url: `${site.url}/categories/${category.slug}/`,
    name: category.name,
    description: category.intro,
    isPartOf: { '@id': `${site.url}/#website` },
    publisher: { '@id': `${site.url}/#organization` },
    about: category.focus.map((focus) => ({ '@type': 'Thing', name: focus })),
  };
}

export function serviceSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${site.url}/bulk-b2b/#service`,
    name: 'B2B research peptide supply and bulk quotation',
    serviceType: 'Research peptide bulk supply',
    provider: { '@id': `${site.url}/#organization` },
    areaServed: { '@type': 'Country', name: 'United States' },
    description:
      'Bulk and wholesale supply of research-grade peptides and laboratory reference materials for qualified B2B buyers, with USD/box pricing, lot-specific COA documentation, and direct quotation support.',
  };
}

export function webpageSchema(
  name: string,
  description: string,
  path: string,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${site.url}${path}#webpage`,
    url: absoluteUrl(path),
    name,
    description,
    isPartOf: { '@id': `${site.url}/#website` },
    about: { '@id': `${site.url}/#organization` },
    inLanguage: 'en-US',
  };
}

export function articleSchema(input: {
  title: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.title,
    description: input.description,
    mainEntityOfPage: absoluteUrl(input.path),
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    author: { '@id': `${site.url}/#organization` },
    publisher: { '@id': `${site.url}/#organization` },
    inLanguage: 'en-US',
  };
}

