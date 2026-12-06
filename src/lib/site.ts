export const site = {
  name: 'MJ Lab',
  legalName: 'Guangdong Mingji Biotechnology Co., Ltd.',
  domain: 'mjbiolab.com',
  url: 'https://mjbiolab.com',
  email: 'info@mjbiolab.com',
  phoneDisplay: '+852 6196 6635',
  phoneE164: '+85261966635',
  whatsappUrl: 'https://wa.me/85261966635',
  whatsappDisplay: 'WhatsApp +852 6196 6635',
  location: 'Guangzhou, Guangdong, China',
  hours: 'Mon–Sat · 09:00–18:00 China Standard Time',
  priceBasis: 1.5,
  priceUnit: 'Box',
  currency: 'USD',
  purity: 99,
  defaultImage: '/images/og-default.jpg',
} as const;

export const navItems = [
  { href: '/products/', label: 'Products' },
  { href: '/categories/', label: 'Categories' },
  { href: '/coa-and-qc/', label: 'Quality & COA' },
  { href: '/bulk-b2b/', label: 'Bulk supply' },
  { href: '/compare/', label: 'Compare' },
  { href: '/faq/', label: 'FAQ' },
] as const;

export const footerLinks = {
  catalog: [
    { href: '/products/', label: 'All products' },
    { href: '/categories/', label: 'Research categories' },
    { href: '/compare/', label: 'Compound comparisons' },
    { href: '/data/products.json', label: 'Product data (JSON)' },
  ],
  company: [
    { href: '/about/', label: 'About MJ Lab' },
    { href: '/coa-and-qc/', label: 'Quality & COA' },
    { href: '/bulk-b2b/', label: 'B2B & bulk supply' },
    { href: '/contact/', label: 'Contact' },
    { href: '/lab-monographs/', label: 'Lab Monographs' },
  ],
  support: [
    { href: '/faq/', label: 'FAQ' },
    { href: '/shipping/', label: 'Shipping & handling' },
    { href: '/research-use-policy/', label: 'Research-use policy' },
    { href: '/privacy/', label: 'Privacy' },
    { href: '/terms/', label: 'Terms of sale' },
  ],
} as const;

export const complianceShort =
  'For laboratory research use only. Not for human or veterinary use, diagnosis, treatment, or cosmetic application.';

export const complianceLong =
  'All products supplied by Guangdong Mingji Biotechnology Co., Ltd. are intended exclusively for laboratory research and development by qualified personnel and institutions. They are not drugs, dietary supplements, cosmetics, or medical devices, and are not for human or veterinary use, ingestion, injection, diagnosis, treatment, cure, or prevention of any disease. No dosing, administration, or clinical guidance is provided. Statements on this website have not been evaluated by the U.S. Food and Drug Administration. Buyers are responsible for verifying that their intended research use is lawful in their jurisdiction and for complying with all applicable import, safety, and institutional requirements.';

export const priceNote =
  'USD list price per box on the published 1.5× catalog basis. Each box contains the stated number of vials. Volume pricing, freight, duties, and payment terms are confirmed on a written quotation.';

export const qualityPoints = [
  {
    n: '01',
    title: 'Identity checked before release',
    body: 'Every listed lot is checked against its compound identity and documentation package. COA records are matched to the SKU and lot before dispatch.',
  },
  {
    n: '02',
    title: 'Purity measured, not assumed',
    body: 'The catalog release specification is ≥99% by HPLC. Analytical results, method details, and actual content are supplied in the lot documentation.',
  },
  {
    n: '03',
    title: 'Actual content disclosed',
    body: 'Label strength and measured actual content are shown separately. Buyers can review fill variance before placing a research order.',
  },
  {
    n: '04',
    title: 'A paper trail for procurement',
    body: 'Quotation, SKU, lot, COA, packing list, and commercial invoice are aligned so receiving and compliance teams can reconcile the shipment.',
  },
];

export const buyerTypes = [
  'Academic or institutional lab',
  'Biotech / pharma R&D',
  'Contract research organization',
  'Distributor or reseller',
  'Clinic or physician-led research group',
  'Brand / formulation company',
  'Independent qualified researcher',
  'Other',
];
