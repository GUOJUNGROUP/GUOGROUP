export interface Comparison {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  intro: string;
  productSlugs: [string, string];
  rows: Array<{ label: string; a: string; b: string }>;
  takeaway: string[];
  faqs: Array<{ q: string; a: string }>;
  updated: string;
}

export const comparisons: Comparison[] = [
  {
    slug: 'retatrutide-vs-tirzepatide',
    title: 'Retatrutide vs Tirzepatide: receptor profile and catalog differences',
    shortTitle: 'Retatrutide vs Tirzepatide',
    description:
      'A factual comparison of retatrutide and tirzepatide receptor pharmacology, catalog formats, USD/box pricing, and documentation for research procurement.',
    intro:
      'Both compounds sit in the incretin research category, but they are not interchangeable research tools. Retatrutide is studied as a triple GIP / GLP-1 / glucagon agonist; tirzepatide is studied as a dual GIP / GLP-1 agonist. This page compares the material as catalogued, not clinical effects.',
    productSlugs: ['retatrutide', 'tirzepatide'],
    rows: [
      {
        label: 'Molecular class',
        a: 'Synthetic 39-amino-acid triple GIP / GLP-1 / glucagon receptor agonist peptide',
        b: 'Synthetic dual GIP / GLP-1 receptor agonist peptide',
      },
      {
        label: 'Receptor focus',
        a: 'GIP, GLP-1 and glucagon receptor signalling',
        b: 'GIP and GLP-1 receptor signalling',
      },
      {
        label: 'Research positioning',
        a: 'Triple incretin co-agonism; glucagon-receptor contribution; energy-balance models',
        b: 'Dual incretin co-agonism; receptor trafficking; metabolic control models',
      },
      {
        label: 'Catalog formats',
        a: '9 box configurations from 5 mg to 100 mg per vial',
        b: '8 box configurations from 10 mg to 100 mg per vial',
      },
      {
        label: 'Price from (USD/box)',
        a: '$63.00 for 5 mg × 10 vials',
        b: '$64.50 for 10 mg × 10 vials',
      },
      {
        label: 'Purity specification',
        a: '≥99% by HPLC release specification',
        b: '≥99% by HPLC release specification',
      },
      {
        label: 'Documentation',
        a: 'Lot-specific COA with listed actual content',
        b: 'Lot-specific COA with listed actual content',
      },
    ],
    takeaway: [
      'Choose retatrutide when the research question involves glucagon-receptor signalling alongside GIP and GLP-1 activity.',
      'Choose tirzepatide when the study is designed around dual GIP / GLP-1 co-agonism without a glucagon component.',
      'Do not infer clinical equivalence, potency, or safety from catalog price, pack size, or peptide length.',
    ],
    faqs: [
      {
        q: 'Is retatrutide stronger than tirzepatide?',
        a: 'That cannot be concluded from catalog data. Potency depends on the receptor, assay, model, and endpoint. The compounds have different receptor profiles and should be selected for the biological question, not ranked by price or label strength.',
      },
      {
        q: 'Why is the lowest retatrutide price lower than tirzepatide?',
        a: 'The entry prices reflect different pack strengths. Retatrutide starts at 5 mg per vial ($63.00/box); tirzepatide starts at 10 mg per vial ($64.50/box). Compare price per mg and per vial for the formats you actually need.',
      },
      {
        q: 'Are both supplied with a COA?',
        a: 'Yes. Both products are listed with a lot-specific COA on request, including identity, HPLC purity, and actual content where reported. Confirm the current lot before ordering.',
      },
    ],
    updated: '2026-11-29',
  },
  {
    slug: 'bpc-157-vs-tb-500',
    title: 'BPC-157 vs TB-500: two different repair-research tools',
    shortTitle: 'BPC-157 vs TB-500',
    description:
      'Compare BPC-157 and TB-500 molecular class, repair-research context, catalog pack sizes, and USD/box pricing for laboratory procurement.',
    intro:
      'BPC-157 and TB-500 are often discussed together, but they are structurally different peptides with different research histories. BPC-157 is a synthetic pentadecapeptide derived from a gastric protein sequence; TB-500 is a thymosin beta-4-derived actin-binding fragment.',
    productSlugs: ['bpc-157', 'tb-500'],
    rows: [
      {
        label: 'Molecular class',
        a: 'Synthetic 15-amino-acid pentadecapeptide',
        b: 'Thymosin beta-4-derived actin-binding fragment',
      },
      {
        label: 'Research context',
        a: 'Tissue repair, cytoprotection, angiogenesis and gastrointestinal barrier models',
        b: 'Actin cytoskeleton, cell migration, angiogenesis and wound-repair models',
      },
      {
        label: 'Catalog formats',
        a: '5 mg and 10 mg per vial; 10 vials per box',
        b: '5 mg and 10 mg per vial; 10 vials per box',
      },
      {
        label: 'Price from (USD/box)',
        a: '$63.00 for 5 mg × 10 vials',
        b: '$159.00 for 5 mg × 10 vials',
      },
      {
        label: 'Listed actual content',
        a: '6.03 mg at the 5 mg label; 12.06 mg at the 10 mg label',
        b: '6.03 mg at the 5 mg label; 12.06 mg at the 10 mg label',
      },
      {
        label: 'Blend availability',
        a: 'Available alone or in BPC-157 + TB-500 blends',
        b: 'Available alone or in BPC-157 + TB-500 blends',
      },
    ],
    takeaway: [
      'Use the compound whose mechanism fits the assay: cytoprotection and barrier work for BPC-157; actin dynamics and cell migration for TB-500.',
      'The similar listed actual content does not make the peptides interchangeable; their sequences and research contexts differ.',
      'Blend products combine both, but a blend is not a substitute for a single-compound control arm.',
    ],
    faqs: [
      {
        q: 'Can BPC-157 and TB-500 be used interchangeably?',
        a: 'No. They are different peptides with different sequences and research contexts. Catalog similarity in pack size or actual content does not establish interchangeability.',
      },
      {
        q: 'Do you sell a BPC-157 and TB-500 blend?',
        a: 'Yes. Two co-formulated formats are listed: 5 mg + 5 mg per vial and 10 mg + 10 mg per vial. Blend composition and lot documentation should be reviewed before use.',
      },
      {
        q: 'Why is TB-500 more expensive than BPC-157?',
        a: 'The quoted list prices differ by compound and format. TB-500 starts at $159.00 per 5 mg box, while BPC-157 starts at $63.00 per 5 mg box. Pricing reflects the catalog quotation, not a claim about relative research value.',
      },
    ],
    updated: '2026-11-29',
  },
  {
    slug: 'ghk-cu-vs-ahk-cu',
    title: 'GHK-Cu vs AHK-Cu: copper tripeptide comparison',
    shortTitle: 'GHK-Cu vs AHK-Cu',
    description:
      'Compare GHK-Cu and AHK-Cu sequences, copper-peptide research context, pack formats, actual content, and USD/box prices.',
    intro:
      'GHK-Cu and AHK-Cu are both copper-binding tripeptides used in skin and hair biology research. Their sequences differ by one residue: GHK begins with glycine, while AHK begins with alanine. That difference matters for receptor and matrix studies.',
    productSlugs: ['ghk-cu', 'ahk-cu'],
    rows: [
      {
        label: 'Sequence',
        a: 'Gly-His-Lys (GHK), copper complex',
        b: 'Ala-His-Lys (AHK), copper complex',
      },
      {
        label: 'Research context',
        a: 'Extracellular matrix, dermal repair, hair-follicle and skin-barrier models',
        b: 'Extracellular matrix, dermal papilla and hair-follicle models',
      },
      {
        label: 'Catalog formats',
        a: '50 mg and 100 mg per vial; 10 vials per box',
        b: '50 mg and 100 mg per vial; 10 vials per box',
      },
      {
        label: 'Price from (USD/box)',
        a: '$52.50 for 50 mg × 10 vials',
        b: '$75.00 for 50 mg × 10 vials',
      },
      {
        label: 'Listed actual content',
        a: '50 mg at the 50 mg label; 100 mg at the 100 mg label',
        b: '56 mg at the 50 mg label; 114 mg at the 100 mg label',
      },
      {
        label: 'Documentation',
        a: 'Lot-specific COA on request',
        b: 'Lot-specific COA on request',
      },
    ],
    takeaway: [
      'GHK-Cu has the larger research literature around dermal matrix biology and cosmetic formulation.',
      'AHK-Cu is the alanine analogue and is selected when the study specifically calls for AHK rather than GHK.',
      'Copper content and peptide identity should be verified on the lot COA; “copper peptide” is not a single substance.',
    ],
    faqs: [
      {
        q: 'Is AHK-Cu a stronger version of GHK-Cu?',
        a: 'No. AHK-Cu is a different tripeptide with a different sequence. “Stronger” is not a meaningful description without a defined assay and endpoint. Select the molecule specified by the research protocol.',
      },
      {
        q: 'Are the listed actual-content values above label strength?',
        a: 'Yes for some AHK-Cu and GHK-Cu formats. This reflects the supplier’s reported content and may include counter-ion or fill-weight effects. Confirm the analytical basis on the lot COA.',
      },
      {
        q: 'Can these be used in cosmetic products?',
        a: 'They are supplied as research materials, not finished cosmetics or cosmetic ingredients cleared for a specific market. Cosmetic use, labelling, and safety substantiation are the buyer’s responsibility.',
      },
    ],
    updated: '2026-11-29',
  },
  {
    slug: 'cjc-1295-with-dac-vs-without-dac',
    title: 'CJC-1295 with DAC vs without DAC: what changes',
    shortTitle: 'CJC-1295 DAC vs no DAC',
    description:
      'Compare CJC-1295 with and without the drug affinity complex, their GHRH research contexts, catalog formats, and USD/box prices.',
    intro:
      'The DAC (drug affinity complex) is the key difference. CJC-1295 with DAC is designed for extended exposure through albumin binding; CJC-1295 without DAC is the modified GRF(1–29) analogue used in shorter-window GHRH research. The two are separate catalog products.',
    productSlugs: ['cjc-1295-no-dac', 'cjc-1295-dac'],
    rows: [
      {
        label: 'Molecular class',
        a: 'Modified GRF(1–29) GHRH analogue',
        b: 'Long-acting GHRH analogue with drug affinity complex',
      },
      {
        label: 'DAC status',
        a: 'No DAC',
        b: 'With DAC',
      },
      {
        label: 'Research context',
        a: 'Pulsatile growth-hormone and GHRH-receptor signalling',
        b: 'Extended GHRH-receptor exposure and GH-axis research',
      },
      {
        label: 'Catalog formats',
        a: '5 mg and 10 mg per vial; 10 vials per box',
        b: '5 mg per vial; 10 vials per box',
      },
      {
        label: 'Price from (USD/box)',
        a: '$121.50 for 5 mg × 10 vials',
        b: '$333.00 for 5 mg × 10 vials',
      },
      {
        label: 'Listed actual content',
        a: '6.07 mg at the 5 mg label; 12.15 mg at the 10 mg label',
        b: '6.21 mg at the 5 mg label',
      },
      {
        label: 'Blend availability',
        a: 'Available in CJC-1295 + ipamorelin blends',
        b: 'Single-compound catalog item',
      },
    ],
    takeaway: [
      'Use the no-DAC form when the protocol calls for modified GRF(1–29) without an albumin-binding tag.',
      'Use the DAC form only when extended exposure is the intended research variable.',
      'Do not substitute one for the other on a molar basis without accounting for the DAC and exposure difference.',
    ],
    faqs: [
      {
        q: 'Does the DAC make CJC-1295 more potent?',
        a: 'The DAC changes exposure and albumin binding, not a simple potency number. “More potent” depends on the assay and time course. The two forms are different research tools.',
      },
      {
        q: 'Why is CJC-1295 with DAC more expensive?',
        a: 'The catalog lists $333.00 for the 5 mg × 10-vial box with DAC, compared with $121.50 for the no-DAC 5 mg box. The difference reflects the quoted product, not a clinical value judgement.',
      },
      {
        q: 'Is CJC-1295 with DAC available in a blend?',
        a: 'The current catalog lists the DAC form as a single-compound item. The CJC-1295 + ipamorelin blends use the no-DAC form.',
      },
    ],
    updated: '2026-11-29',
  },
];

export function getComparison(slug: string): Comparison {
  const comparison = comparisons.find((item) => item.slug === slug);
  if (!comparison) throw new Error(`Unknown comparison: ${slug}`);
  return comparison;
}
