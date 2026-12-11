/**
 * Builds the typed, public catalog from the 1.5x quotation extract.
 *
 * Source of truth: data/quotation-1.5x.json
 * Outputs:
 *   - src/data/catalog.json   (build-time site data)
 *   - public/data/products.json (headless JSON endpoint)
 *   - public/data/categories.json
 *
 * Supplier cost is deliberately absent from this repository. Every published
 * price is the 1.5x USD/box list price requested for the public catalog.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const rows = JSON.parse(readFileSync(resolve(root, 'data/quotation-1.5x.json'), 'utf8'));
const uploadedProducts = JSON.parse(
  readFileSync(resolve(root, 'src/data/products-uploaded.json'), 'utf8'),
);

const SITE = {
  name: 'MJ Lab',
  legalName: 'Guangdong Mingji Biotechnology Co., Ltd.',
  url: 'https://mjbiolab.com',
  email: 'info@mjbiolab.com',
  phone: '+852 6196 6635',
  phoneE164: '+85261966635',
  whatsapp: 'https://wa.me/85261966635',
  currency: 'USD',
  priceUnit: 'Box',
  purity: 99,
};

const categories = [
  {
    slug: 'metabolic-incretin',
    name: 'Metabolic & Incretin Research',
    navLabel: 'Metabolic & Incretin',
    short: 'Metabolic',
    icon: 'metabolic',
    accent: 'lime',
    tagline: 'Incretin, amylin and metabolic-pathway tools',
    intro:
      'Reference peptides and small molecules used to interrogate incretin receptor signalling, amylin biology, adipocyte metabolism and mitochondrial fuel handling. Each SKU is quoted per box with lot-level actual content.',
    focus: [
      'GIP, GLP-1 and glucagon receptor pharmacology',
      'Amylin and satiety-signalling pathways',
      'Adipocyte, hepatic and skeletal-muscle metabolism',
    ],
  },
  {
    slug: 'repair-immune',
    name: 'Repair & Immune Research',
    navLabel: 'Repair & Immune',
    short: 'Repair',
    icon: 'repair',
    accent: 'coral',
    tagline: 'Regenerative, antimicrobial and immune-signalling compounds',
    intro:
      'Peptides selected for extracellular-matrix, cell-migration, barrier and innate-immune research. Product pages separate label strength, measured actual content and lot documentation so procurement can review the material before quoting.',
    focus: [
      'Tissue repair and cell-migration models',
      'Innate immunity and antimicrobial peptide research',
      'Extracellular matrix and angiogenesis signalling',
    ],
  },
  {
    slug: 'mitochondrial-longevity',
    name: 'Mitochondrial & Longevity Research',
    navLabel: 'Mitochondrial & Longevity',
    short: 'Longevity',
    icon: 'longevity',
    accent: 'amber',
    tagline: 'Bioenergetics, senescence and cellular-ageing tools',
    intro:
      'Compounds used in mitochondrial function, NAD+ metabolism, senescence and cellular-stress research. The range includes mitochondrially targeted peptides, nucleotide coenzymes and small-molecule probes.',
    focus: [
      'Mitochondrial bioenergetics and cristae organisation',
      'NAD+ salvage and redox metabolism',
      'Senescence, telomere and ageing pathways',
    ],
  },
  {
    slug: 'growth-hormone-igf',
    name: 'Growth Hormone & IGF Research',
    navLabel: 'Growth Hormone & IGF',
    short: 'Growth',
    icon: 'growth',
    accent: 'sage',
    tagline: 'GHRH, ghrelin-receptor and IGF-axis research',
    intro:
      'Secretagogues, GHRH analogues and growth-factor proteins used to study pituitary signalling, pulsatile GH release and IGF-1 receptor biology in preclinical systems.',
    focus: [
      'GHRH and ghrelin-receptor signalling',
      'Pulsatile growth-hormone release models',
      'IGF-1 receptor and growth-factor biology',
    ],
  },
  {
    slug: 'neuro-melanocortin',
    name: 'Neuro & Melanocortin Research',
    navLabel: 'Neuro & Melanocortin',
    short: 'Neuro',
    icon: 'neuro',
    accent: 'violet',
    tagline: 'Neuropeptides, sleep and melanocortin pharmacology',
    intro:
      'Neuropeptide and melanocortin ligands used in cognitive, sleep, social-behaviour, reproductive and pigmentation research. Descriptions are written for laboratory context, without clinical or dosing guidance.',
    focus: [
      'Neuropeptide and neurotrophic signalling',
      'Sleep, stress-axis and cognitive models',
      'Melanocortin and reproductive endocrinology',
    ],
  },
  {
    slug: 'skin-hair-aesthetic',
    name: 'Skin, Hair & Aesthetic Research',
    navLabel: 'Skin, Hair & Aesthetic',
    short: 'Skin',
    icon: 'skin',
    accent: 'rose',
    tagline: 'Cosmetic peptides and skin-biology research',
    intro:
      'Copper peptides and cosmetic signal peptides used in extracellular-matrix, pigmentation and topical-formulation research. These materials are not cosmetics or finished consumer products.',
    focus: [
      'Dermal extracellular-matrix signalling',
      'Copper-peptide and collagen-pathway research',
      'Cosmetic formulation and stability studies',
    ],
  },
  {
    slug: 'peptide-blends',
    name: 'Peptide Blends & Stacks',
    navLabel: 'Blends & Stacks',
    short: 'Blends',
    icon: 'blend',
    accent: 'lime',
    tagline: 'Co-formulated multi-peptide research formats',
    intro:
      'Multi-component vials combining complementary research peptides. Blend composition is listed on every product page and should be verified against the lot COA before experimental use.',
    focus: [
      'Co-formulated peptide research',
      'Combined pathway and comparative studies',
      'Blend identity and lot-level verification',
    ],
  },
  {
    slug: 'vitamins-specialty',
    name: 'Vitamins, Antioxidants & Specialty',
    navLabel: 'Vitamins & Specialty',
    short: 'Specialty',
    icon: 'specialty',
    accent: 'amber',
    tagline: 'Laboratory reference formulations and specialty blends',
    intro:
      'Vitamin reference solutions, glutathione, lipotropic blends and specialty formulations for analytical and formulation research. These are laboratory materials, not dietary supplements or injectable medicines.',
    focus: [
      'Vitamin and antioxidant reference work',
      'Lipotropic and nutrient-blend formulation research',
      'Identity, strength and lot documentation',
    ],
  },
  {
    slug: 'lab-supplies',
    name: 'Reconstitution & Lab Supplies',
    navLabel: 'Reconstitution',
    short: 'Supplies',
    icon: 'supplies',
    accent: 'sage',
    tagline: 'Solvents and diluents for laboratory handling',
    intro:
      'Reconstitution solvents and diluents supplied for laboratory research only. Product pages state the listed concentration and direct buyers to the lot COA for handling and storage details.',
    focus: [
      'Peptide reconstitution research',
      'Solvent and diluent selection',
      'Laboratory handling documentation',
    ],
  },
];

const categoryBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

/**
 * Editorial metadata. Keys are whitespace-normalised source names, so the
 * newline differences in the supplier workbook do not fragment products.
 */
const productMeta = {
  Retatrutide: {
    name: 'Retatrutide',
    abbr: 'RT',
    slug: 'retatrutide',
    category: 'metabolic-incretin',
    klass: 'Triple GIP / GLP-1 / glucagon receptor agonist peptide',
    tagline: 'Triple incretin receptor agonist',
    summary:
      'Retatrutide is a synthetic 39-amino-acid peptide studied as a triple agonist at the GIP, GLP-1 and glucagon receptors. It is a principal reference compound for incretin co-agonism and energy-balance research.',
    focus: [
      'Triple GIP / GLP-1 / glucagon receptor pharmacology',
      'Incretin co-agonism and receptor trafficking',
      'Energy-balance and metabolic-endpoint models',
    ],
    aliases: ['Reta', 'LY3437943'],
    featured: 1,
  },
  Tirzepatide: {
    name: 'Tirzepatide',
    abbr: 'TR',
    slug: 'tirzepatide',
    category: 'metabolic-incretin',
    klass: 'Dual GIP / GLP-1 receptor agonist peptide',
    tagline: 'Dual GIP / GLP-1 agonist',
    summary:
      'Tirzepatide is a synthetic dual GIP and GLP-1 receptor agonist used to investigate incretin co-agonism, receptor signalling and metabolic control in preclinical models.',
    focus: [
      'Dual GIP / GLP-1 receptor activation',
      'Incretin signalling and receptor internalisation',
      'Metabolic and glucose-handling research',
    ],
    aliases: ['Tirz', 'LY3298176'],
    featured: 2,
  },
  'GHK-CU': {
    name: 'GHK-Cu',
    abbr: 'Cu',
    slug: 'ghk-cu',
    category: 'skin-hair-aesthetic',
    klass: 'Copper-binding tripeptide (Gly-His-Lys)',
    tagline: 'Copper tripeptide for matrix research',
    summary:
      'GHK-Cu is a copper-binding tripeptide studied in extracellular-matrix, wound-repair and skin-biology models. The copper complex is a common reference material in dermal and hair-follicle research.',
    focus: [
      'Copper-peptide and extracellular-matrix signalling',
      'Dermal repair and remodelling models',
      'Hair-follicle and skin-barrier research',
    ],
    aliases: ['GHK Copper', 'Copper Peptide GHK'],
    featured: 5,
  },
  'AHK-CU': {
    name: 'AHK-Cu',
    abbr: 'AU',
    slug: 'ahk-cu',
    category: 'skin-hair-aesthetic',
    klass: 'Copper tripeptide (Ala-His-Lys)',
    tagline: 'Copper tripeptide analogue',
    summary:
      'AHK-Cu is a copper-binding tripeptide analogue of GHK studied in extracellular-matrix and hair-follicle biology research. It is supplied as a lyophilized research material.',
    focus: [
      'Copper-peptide matrix signalling',
      'Hair-follicle and dermal papilla research',
      'Comparative GHK / AHK studies',
    ],
    aliases: ['AHK Copper'],
  },
  'NAD+': {
    name: 'NAD+',
    abbr: 'NJ',
    slug: 'nad-plus',
    category: 'mitochondrial-longevity',
    klass: 'Pyridine dinucleotide coenzyme',
    tagline: 'Central redox and sirtuin coenzyme',
    summary:
      'Nicotinamide adenine dinucleotide (NAD+) is a central redox coenzyme used in mitochondrial, sirtuin and cellular-energy research. It is supplied as a laboratory-grade lyophilized material.',
    focus: [
      'NAD+ salvage and redox metabolism',
      'Sirtuin and PARP pathway research',
      'Mitochondrial bioenergetics',
    ],
    aliases: ['NAD', 'Nicotinamide adenine dinucleotide'],
    featured: 6,
  },
  bpc157: {
    name: 'BPC-157',
    abbr: 'BC',
    slug: 'bpc-157',
    category: 'repair-immune',
    klass: 'Synthetic pentadecapeptide (15 amino acids)',
    tagline: 'Pentadecapeptide repair research',
    summary:
      'BPC-157 is a synthetic 15-amino-acid pentadecapeptide derived from a gastric protein sequence. It is widely used in tissue-repair, cytoprotection and angiogenesis research models.',
    focus: [
      'Tissue-repair and cytoprotection models',
      'Angiogenesis and fibroblast migration',
      'Gastrointestinal barrier research',
    ],
    aliases: ['BPC 157', 'Body Protection Compound 157', 'PL 14736'],
    featured: 3,
  },
  KPV: {
    name: 'KPV',
    abbr: 'KPV',
    slug: 'kpv',
    category: 'repair-immune',
    klass: 'Alpha-MSH tripeptide fragment (Lys-Pro-Val)',
    tagline: 'Tripeptide immune-signalling research',
    summary:
      'KPV is the C-terminal tripeptide of alpha-melanocyte-stimulating hormone, studied in inflammation, barrier and innate-immune signalling research.',
    focus: [
      'Innate-immune and inflammatory signalling',
      'Epithelial barrier research',
      'Melanocortin fragment pharmacology',
    ],
    aliases: ['Lys-Pro-Val'],
  },
  Selank: {
    name: 'Selank',
    abbr: 'SK',
    slug: 'selank',
    category: 'neuro-melanocortin',
    klass: 'Synthetic heptapeptide tuftsin analogue',
    tagline: 'Tuftsin analogue neuropeptide',
    summary:
      'Selank is a synthetic heptapeptide analogue of the immunopeptide tuftsin, investigated in neuropeptide signalling, stress-response and cognitive research models.',
    focus: [
      'Neuropeptide and neuroimmune signalling',
      'Stress-response and cognitive models',
      'Tuftsin analogue structure–activity research',
    ],
    aliases: ['TP-7'],
  },
  Semax: {
    name: 'Semax',
    abbr: 'SX',
    slug: 'semax',
    category: 'neuro-melanocortin',
    klass: 'Synthetic ACTH(4–10) analogue heptapeptide',
    tagline: 'ACTH(4–10) neurotrophic research',
    summary:
      'Semax is a synthetic heptapeptide analogue of ACTH(4–10), studied in neurotrophic signalling, attention and neuroprotection research models.',
    focus: [
      'Neurotrophic factor signalling',
      'Attention and cognitive research',
      'ACTH fragment structure–activity studies',
    ],
    aliases: ['ACTH 4-10 analogue'],
  },
  'SS-31': {
    name: 'SS-31',
    abbr: '2S',
    slug: 'ss-31',
    category: 'mitochondrial-longevity',
    klass: 'Mitochondria-targeted tetrapeptide (elamipretide)',
    tagline: 'Cardiolipin-targeted tetrapeptide',
    summary:
      'SS-31 (elamipretide) is a mitochondria-targeted tetrapeptide used to study cardiolipin binding, cristae organisation and mitochondrial bioenergetics.',
    focus: [
      'Cardiolipin binding and cristae architecture',
      'Mitochondrial ROS and bioenergetics',
      'Ischaemia-reperfusion research models',
    ],
    aliases: ['Elamipretide', 'SS31', 'MTP-131'],
  },
  PT141: {
    name: 'PT-141 (Bremelanotide)',
    abbr: 'P41',
    slug: 'pt-141',
    category: 'neuro-melanocortin',
    klass: 'Cyclic melanocortin receptor agonist',
    tagline: 'Cyclic melanocortin agonist',
    summary:
      'PT-141 (bremelanotide) is a cyclic melanocortin receptor agonist used in central melanocortin signalling and sexual-response research.',
    focus: [
      'Central melanocortin receptor pharmacology',
      'Hypothalamic signalling research',
      'Cyclic peptide stability and receptor studies',
    ],
    aliases: ['Bremelanotide', 'PT 141'],
  },
  Ipamorelin: {
    name: 'Ipamorelin',
    abbr: 'IPA',
    slug: 'ipamorelin',
    category: 'growth-hormone-igf',
    klass: 'Pentapeptide ghrelin-receptor agonist',
    tagline: 'Selective GH secretagogue',
    summary:
      'Ipamorelin is a selective pentapeptide growth-hormone secretagogue studied at the ghrelin receptor in endocrine and GH-pulse research.',
    focus: [
      'Ghrelin-receptor / GHS-R1a signalling',
      'Pulsatile growth-hormone release',
      'Secretagogue selectivity studies',
    ],
    aliases: ['IPA', 'NNC 26-0161'],
  },
  AOD9604: {
    name: 'AOD9604',
    abbr: 'AOD',
    slug: 'aod9604',
    category: 'metabolic-incretin',
    klass: 'Modified human growth hormone fragment (hGH 176–191)',
    tagline: 'hGH fragment metabolic research',
    summary:
      'AOD9604 is a modified human growth hormone fragment (hGH 176–191) studied in lipolysis, adipocyte and metabolic-endpoint models.',
    focus: [
      'Adipocyte lipolysis research',
      'hGH fragment structure–activity',
      'Metabolic-endpoint models',
    ],
    aliases: ['AOD 9604', 'hGH 176-191'],
  },
  ARA290: {
    name: 'ARA-290',
    abbr: 'ARA',
    slug: 'ara-290',
    category: 'repair-immune',
    klass: 'Eleven-amino-acid innate repair receptor ligand',
    tagline: 'EPO-derived repair ligand',
    summary:
      'ARA-290 is an 11-amino-acid innate repair receptor ligand derived from erythropoietin, used in tissue-protection and repair research.',
    focus: [
      'Innate repair receptor signalling',
      'Tissue-protection models',
      'EPO-derived peptide pharmacology',
    ],
    aliases: ['ARA 290', 'Cibinetide'],
  },
  'Thymosin alpha 1': {
    name: 'Thymosin Alpha-1',
    abbr: 'THY-1',
    slug: 'thymosin-alpha-1',
    category: 'repair-immune',
    klass: 'Synthetic 28-amino-acid thymic peptide',
    tagline: 'Thymic immune-signalling peptide',
    summary:
      'Thymosin alpha-1 is a synthetic 28-amino-acid thymic peptide studied in T-cell maturation, innate immunity and immune-modulation models.',
    focus: [
      'T-cell maturation and adaptive immunity',
      'Innate immune-signalling research',
      'Thymic peptide pharmacology',
    ],
    aliases: ['Tα1', 'Thymalfasin', 'TA1'],
  },
  'Snap-8': {
    name: 'SNAP-8',
    abbr: 'NP8',
    slug: 'snap-8',
    category: 'skin-hair-aesthetic',
    klass: 'Acetyl octapeptide-3 cosmetic research peptide',
    tagline: 'Cosmetic expression-line peptide',
    summary:
      'SNAP-8 is an acetyl octapeptide-3 cosmetic research peptide, an elongated SNAP-25 mimetic studied in neurotransmitter-release and topical formulation work.',
    focus: [
      'SNARE-complex and neurotransmitter-release research',
      'Cosmetic formulation stability',
      'Expression-line and skin-biology models',
    ],
    aliases: ['Acetyl Octapeptide-3', 'SNAP 8'],
  },
  Epithalon: {
    name: 'Epitalon',
    abbr: 'ET',
    slug: 'epitalon',
    category: 'mitochondrial-longevity',
    klass: 'Tetrapeptide bioregulator (Ala-Glu-Asp-Gly)',
    tagline: 'Pineal and telomere research tetrapeptide',
    summary:
      'Epitalon is a tetrapeptide (Ala-Glu-Asp-Gly) studied in pineal regulation, telomerase activity and ageing-related research models.',
    focus: [
      'Telomerase and telomere biology',
      'Pineal and circadian research',
      'Ageing-related cellular models',
    ],
    aliases: ['Epithalon', 'Epithalamin fragment', 'AEDG'],
  },
  Aicar: {
    name: 'AICAR',
    abbr: 'AICAR',
    slug: 'aicar',
    category: 'metabolic-incretin',
    klass: 'AMPK-activating nucleotide analogue',
    tagline: 'AMPK pathway research tool',
    summary:
      'AICAR is a cell-permeable AMPK activator (5-aminoimidazole-4-carboxamide ribonucleotide) used in metabolic and mitochondrial signalling studies.',
    focus: [
      'AMPK activation and energy sensing',
      'Mitochondrial biogenesis research',
      'Exercise-mimetic and metabolic models',
    ],
    aliases: ['AICA ribonucleotide', 'Acadesine'],
  },
  'Kiss Peptin-10': {
    name: 'Kisspeptin-10',
    abbr: 'KS',
    slug: 'kisspeptin-10',
    category: 'neuro-melanocortin',
    klass: 'RFamide neuropeptide (10 amino acids)',
    tagline: 'GnRH and reproductive neuropeptide',
    summary:
      'Kisspeptin-10 is a 10-amino-acid RFamide neuropeptide studied in GnRH regulation, reproductive endocrinology and kisspeptin receptor signalling.',
    focus: [
      'KISS1R / GPR54 receptor signalling',
      'GnRH pulse regulation',
      'Reproductive endocrinology research',
    ],
    aliases: ['Kisspeptin 10', 'KP-10', 'Metastin 45-54'],
  },
  'MOTS-c (Human)': {
    name: 'MOTS-c (Human)',
    abbr: 'MS',
    slug: 'mots-c',
    category: 'mitochondrial-longevity',
    klass: 'Mitochondrial-derived peptide (16 amino acids)',
    tagline: 'Mitochondrial-derived metabolic peptide',
    summary:
      'MOTS-c is a 16-amino-acid mitochondrial-derived peptide studied in insulin sensitivity, metabolic homeostasis and mitonuclear communication.',
    focus: [
      'Mitochondrial retrograde signalling',
      'Insulin sensitivity and metabolic homeostasis',
      'Mitonuclear communication research',
    ],
    aliases: ['MOTS-c', 'MT-RNR2-derived peptide'],
  },
  'TB500(Thymosin B4 Acetate)': {
    name: 'TB-500 (Thymosin Beta-4 Acetate)',
    abbr: 'BT',
    slug: 'tb-500',
    category: 'repair-immune',
    klass: 'Thymosin beta-4-derived actin-binding fragment',
    tagline: 'Actin-binding repair fragment',
    summary:
      'TB-500 is a synthetic thymosin beta-4-derived actin-binding fragment studied in cell migration, angiogenesis and tissue-repair models.',
    focus: [
      'Actin cytoskeleton and cell migration',
      'Angiogenesis and wound-repair models',
      'Thymosin beta-4 fragment pharmacology',
    ],
    aliases: ['TB500', 'Thymosin Beta-4', 'Tβ4 fragment'],
    featured: 4,
  },
  Tesamorelin: {
    name: 'Tesamorelin',
    abbr: 'TSM',
    slug: 'tesamorelin',
    category: 'growth-hormone-igf',
    klass: 'Stabilised GHRH(1–44) analogue',
    tagline: 'GHRH analogue for GH-axis research',
    summary:
      'Tesamorelin is a stabilised GHRH(1–44) analogue used in growth-hormone axis, pituitary and lipodystrophy research models.',
    focus: [
      'GHRH receptor and pituitary signalling',
      'Growth-hormone axis research',
      'Adipose-tissue metabolism models',
    ],
    aliases: ['TSM', 'Egrifta'],
  },
  DSIP: {
    name: 'DSIP',
    abbr: 'DS',
    slug: 'dsip',
    category: 'neuro-melanocortin',
    klass: 'Delta sleep-inducing peptide (nonapeptide)',
    tagline: 'Sleep and stress-axis neuropeptide',
    summary:
      'DSIP (delta sleep-inducing peptide) is a nonapeptide studied in sleep architecture, stress-axis and neuroendocrine signalling research.',
    focus: [
      'Sleep-architecture research',
      'HPA-axis and stress signalling',
      'Neuropeptide metabolism',
    ],
    aliases: ['Delta Sleep-Inducing Peptide'],
  },
  'Melanotan II': {
    name: 'Melanotan II',
    abbr: 'MT-2',
    slug: 'melanotan-ii',
    category: 'neuro-melanocortin',
    klass: 'Cyclic alpha-MSH analogue',
    tagline: 'Melanocortin receptor research analogue',
    summary:
      'Melanotan II is a cyclic alpha-MSH analogue studied in melanocortin receptor pharmacology, pigmentation and energy-balance research.',
    focus: [
      'Melanocortin receptor subtype pharmacology',
      'Pigmentation biology',
      'Energy-balance and appetite signalling',
    ],
    aliases: ['MT-2', 'MT2', 'Melanotan 2'],
  },
  Matrixyl: {
    name: 'Matrixyl',
    abbr: 'MX10',
    slug: 'matrixyl',
    category: 'skin-hair-aesthetic',
    klass: 'Cosmetic signal peptide (Matrixyl-class)',
    tagline: 'Cosmetic matrix-signalling peptide',
    summary:
      'Matrixyl is a Matrixyl-class cosmetic signal peptide used in extracellular-matrix signalling and skin-formulation research. Two quotation lines exist for the 10 mg format; both are retained with their listed actual content.',
    focus: [
      'Extracellular-matrix signalling',
      'Collagen-pathway research',
      'Cosmetic formulation and stability',
    ],
    aliases: ['Palmitoyl Pentapeptide', 'Matrixyl 3000'],
    note: 'The source quotation contains two 10 mg × 10-vial lines at different list prices. Both are shown; confirm the current lot and price before ordering.',
  },
  'BPC5mg+TB5mg': {
    name: 'BPC-157 + TB-500 10 mg Blend',
    abbr: 'BB10',
    slug: 'bpc-157-tb-500-10',
    category: 'peptide-blends',
    klass: 'Two-peptide research blend (5 mg + 5 mg per vial)',
    tagline: 'BPC-157 and TB-500 co-formulation',
    summary:
      'A co-formulated blend of BPC-157 (5 mg) and TB-500 (5 mg) per vial, supplied as ten vials per box for combined repair-pathway research.',
    focus: [
      'Combined repair-pathway research',
      'BPC-157 / TB-500 comparative models',
      'Blend identity and content verification',
    ],
    aliases: ['BPC TB blend 10', 'BB10'],
  },
  'BPC10mg+TB10mg': {
    name: 'BPC-157 + TB-500 20 mg Blend',
    abbr: 'BB20',
    slug: 'bpc-157-tb-500-20',
    category: 'peptide-blends',
    klass: 'Two-peptide research blend (10 mg + 10 mg per vial)',
    tagline: 'Higher-strength BPC/TB co-formulation',
    summary:
      'A higher-strength co-formulated blend of BPC-157 (10 mg) and TB-500 (10 mg) per vial, supplied as ten vials per box.',
    focus: [
      'Combined repair-pathway research',
      'Higher-strength blend formulation',
      'Blend identity and content verification',
    ],
    aliases: ['BPC TB blend 20', 'BB20'],
  },
  '(BPC157 10mg+GHK-CU50mg+TB500 10mg)': {
    name: 'GLOW70 Repair Blend',
    abbr: 'GLOW70',
    slug: 'glow70',
    category: 'peptide-blends',
    klass: 'Three-peptide research blend (70 mg total per vial)',
    tagline: 'BPC-157 / GHK-Cu / TB-500 blend',
    summary:
      'GLOW70 combines BPC-157 (10 mg), GHK-Cu (50 mg) and TB-500 (10 mg) in a 70 mg total per vial research blend, supplied as ten vials per box.',
    focus: [
      'Multi-pathway repair research',
      'Copper-peptide plus repair fragment models',
      'Blend identity and content verification',
    ],
    aliases: ['GLOW 70', 'GLOW blend'],
  },
  '(BPC157 10mg+GHK-CU50mg+TB500 10mg+kpv10mg)': {
    name: 'KLOW80 Repair Blend',
    abbr: 'KLOW80',
    slug: 'klow80',
    category: 'peptide-blends',
    klass: 'Four-peptide research blend (80 mg total per vial)',
    tagline: 'BPC / GHK-Cu / TB-500 / KPV blend',
    summary:
      'KLOW80 combines BPC-157 (10 mg), GHK-Cu (50 mg), TB-500 (10 mg) and KPV (10 mg) in an 80 mg total per vial research blend.',
    focus: [
      'Repair and immune-signalling blend research',
      'Four-component formulation characterisation',
      'Blend identity and content verification',
    ],
    aliases: ['KLOW 80', 'KLOW blend'],
  },
  'CJC 1295 (without DAC)': {
    name: 'CJC-1295 (No DAC)',
    abbr: 'CND',
    slug: 'cjc-1295-no-dac',
    category: 'growth-hormone-igf',
    klass: 'Modified GRF(1–29) GHRH analogue',
    tagline: 'Short-acting GHRH analogue',
    summary:
      'CJC-1295 without DAC is a modified GRF(1–29) GHRH analogue used in pulsatile growth-hormone and pituitary-signalling research.',
    focus: [
      'GHRH receptor activation',
      'Pulsatile growth-hormone research',
      'Mod GRF(1–29) pharmacology',
    ],
    aliases: ['CJC-1295 no DAC', 'Mod GRF 1-29', 'CJC 1295 without DAC'],
  },
  'CJC 1295(without DAC)5mg+IPA 5mg': {
    name: 'CJC-1295 + Ipamorelin 10 mg Blend',
    abbr: 'CP10',
    slug: 'cjc-1295-ipamorelin-10',
    category: 'peptide-blends',
    klass: 'Two-peptide research blend (5 mg + 5 mg per vial)',
    tagline: 'GHRH and ghrelin-receptor co-formulation',
    summary:
      'A co-formulated blend of CJC-1295 (no DAC, 5 mg) and ipamorelin (5 mg) per vial for combined GHRH and ghrelin-receptor signalling research.',
    focus: [
      'Combined GHRH / ghrelin-receptor research',
      'Growth-hormone secretagogue blends',
      'Blend identity and content verification',
    ],
    aliases: ['CJC IPA 10', 'CP10'],
  },
  'CJC 1295(without DAC)10mg+IPA 10mg': {
    name: 'CJC-1295 + Ipamorelin 20 mg Blend',
    abbr: 'CP20',
    slug: 'cjc-1295-ipamorelin-20',
    category: 'peptide-blends',
    klass: 'Two-peptide research blend (10 mg + 10 mg per vial)',
    tagline: 'Higher-strength GHRH/ghrelin blend',
    summary:
      'A higher-strength co-formulated blend of CJC-1295 (no DAC, 10 mg) and ipamorelin (10 mg) per vial.',
    focus: [
      'Combined GHRH / ghrelin-receptor research',
      'Higher-strength secretagogue formulation',
      'Blend identity and content verification',
    ],
    aliases: ['CJC IPA 20', 'CP20'],
  },
  'CJC 1295 (with DAC)': {
    name: 'CJC-1295 (With DAC)',
    abbr: 'CD',
    slug: 'cjc-1295-dac',
    category: 'growth-hormone-igf',
    klass: 'Long-acting GHRH analogue with drug affinity complex',
    tagline: 'Long-acting GHRH analogue',
    summary:
      'CJC-1295 with DAC is a long-acting GHRH analogue bearing a drug affinity complex, used to study extended growth-hormone-axis exposure in preclinical models.',
    focus: [
      'Extended GHRH receptor exposure',
      'Drug affinity complex pharmacology',
      'Growth-hormone axis research',
    ],
    aliases: ['CJC-1295 DAC', 'CJC 1295 with DAC'],
  },
  Cagrilintide: {
    name: 'Cagrilintide',
    abbr: 'CGL',
    slug: 'cagrilintide',
    category: 'metabolic-incretin',
    klass: 'Long-acting amylin analogue',
    tagline: 'Long-acting amylin analogue',
    summary:
      'Cagrilintide is a long-acting amylin analogue studied in amylin-receptor signalling, satiety and metabolic research.',
    focus: [
      'Amylin-receptor pharmacology',
      'Satiety and energy-balance models',
      'Incretin / amylin combination research',
    ],
    aliases: ['Cag', 'AM833'],
  },
  'FOX04 -DRI': {
    name: 'FOXO4-DRI',
    abbr: 'F410',
    slug: 'foxo4-dri',
    category: 'mitochondrial-longevity',
    klass: 'D-retro-inverso FOXO4–p53 disruptor peptide',
    tagline: 'Senolytic pathway research peptide',
    summary:
      'FOXO4-DRI is a D-retro-inverso peptide that disrupts the FOXO4–p53 interaction, used in senescence and ageing research.',
    focus: [
      'FOXO4–p53 interaction and senescence',
      'Senolytic pathway research',
      'D-retro-inverso peptide design',
    ],
    aliases: ['FOXO4 DRI', 'FOXO4-D-Retro-Inverso'],
  },
  'GHRP-6 Acctate': {
    name: 'GHRP-6 Acetate',
    abbr: 'G6',
    slug: 'ghrp-6',
    category: 'growth-hormone-igf',
    klass: 'Hexapeptide ghrelin-receptor agonist',
    tagline: 'Hexapeptide GH secretagogue',
    summary:
      'GHRP-6 is a hexapeptide growth-hormone secretagogue and ghrelin-receptor agonist used in endocrine and appetite-signalling research.',
    focus: [
      'Ghrelin-receptor signalling',
      'Growth-hormone release models',
      'Appetite and energy-balance research',
    ],
    aliases: ['GHRP 6', 'Growth Hormone Releasing Peptide-6'],
  },
  LL37: {
    name: 'LL-37',
    abbr: '37',
    slug: 'll-37',
    category: 'repair-immune',
    klass: 'Cathelicidin-derived antimicrobial peptide (37 amino acids)',
    tagline: 'Cathelicidin antimicrobial peptide',
    summary:
      'LL-37 is a cathelicidin-derived 37-amino-acid antimicrobial peptide studied in innate immunity, biofilm and membrane-interaction research.',
    focus: [
      'Antimicrobial peptide and membrane research',
      'Biofilm and innate-immunity models',
      'Cathelicidin structure–activity studies',
    ],
    aliases: ['LL37', 'Cathelicidin LL-37', 'CAP-18'],
  },
  'Oxytocin Acetate': {
    name: 'Oxytocin Acetate',
    abbr: 'OT',
    slug: 'oxytocin',
    category: 'neuro-melanocortin',
    klass: 'Nonapeptide neurohypophyseal hormone',
    tagline: 'Neurohypophyseal nonapeptide',
    summary:
      'Oxytocin acetate is a nonapeptide neurohypophyseal hormone studied in social behaviour, uterine and neuroendocrine signalling models.',
    focus: [
      'Oxytocin receptor signalling',
      'Social-behaviour and neuroendocrine research',
      'Nonapeptide stability and formulation',
    ],
    aliases: ['Oxytocin', 'OXT'],
  },
  'IGF-1 LR3': {
    name: 'IGF-1 LR3',
    abbr: 'IGF',
    slug: 'igf-1-lr3',
    category: 'growth-hormone-igf',
    klass: 'Long-Arg3 insulin-like growth factor-1 analogue',
    tagline: 'Long-acting IGF-1 analogue',
    summary:
      'IGF-1 LR3 is a long-arginine-3 insulin-like growth factor-1 analogue with reduced IGFBP binding, used in growth-factor signalling research.',
    focus: [
      'IGF-1 receptor signalling',
      'IGFBP binding and bioavailability',
      'Growth-factor research models',
    ],
    aliases: ['IGF1 LR3', 'Long R3 IGF-1'],
  },
  VIP: {
    name: 'VIP (Vasoactive Intestinal Peptide)',
    abbr: 'VIP',
    slug: 'vip',
    category: 'neuro-melanocortin',
    klass: 'Neuropeptide (28 amino acids)',
    tagline: 'Vasoactive intestinal peptide',
    summary:
      'VIP is a 28-amino-acid neuropeptide studied in neuroendocrine, immune and smooth-muscle signalling research.',
    focus: [
      'VPAC receptor signalling',
      'Neuroendocrine and immune research',
      'Smooth-muscle and secretory models',
    ],
    aliases: ['Vasoactive Intestinal Peptide', 'VIP peptide'],
  },
  '5-AMINO-1MQ': {
    name: '5-Amino-1MQ',
    abbr: '5AM',
    slug: '5-amino-1mq',
    category: 'metabolic-incretin',
    klass: 'Small-molecule NNMT inhibitor',
    tagline: 'NNMT inhibitor metabolic probe',
    summary:
      '5-Amino-1MQ is a small-molecule nicotinamide N-methyltransferase (NNMT) inhibitor used in adipocyte, metabolic and NAD+ salvage research.',
    focus: [
      'NNMT inhibition and NAD+ salvage',
      'Adipocyte metabolism research',
      'Small-molecule metabolic probes',
    ],
    aliases: ['5 Amino 1MQ', '5-amino-1-methylquinolinium'],
  },
  SLU332: {
    name: 'SLU-PP-332',
    abbr: 'SLU',
    slug: 'slu-pp-332',
    category: 'metabolic-incretin',
    klass: 'Small-molecule ERRα / ERRγ agonist',
    tagline: 'Exercise-mimetic research probe',
    summary:
      'SLU-PP-332 is a small-molecule ERRα/ERRγ agonist studied as an exercise-mimetic tool in skeletal-muscle and metabolic research.',
    focus: [
      'ERRα / ERRγ nuclear-receptor signalling',
      'Skeletal-muscle metabolism',
      'Exercise-mimetic research models',
    ],
    aliases: ['SLU PP 332', 'SLU-PP-332'],
  },
  Pinealon: {
    name: 'Pinealon',
    abbr: 'Pin',
    slug: 'pinealon',
    category: 'neuro-melanocortin',
    klass: 'Tripeptide bioregulator (Glu-Asp-Arg)',
    tagline: 'Neuroprotective tripeptide research',
    summary:
      'Pinealon is a tripeptide bioregulator (Glu-Asp-Arg) studied in neuroprotection, oxidative stress and cognitive-ageing models.',
    focus: [
      'Neuronal oxidative-stress research',
      'Cognitive-ageing models',
      'Tripeptide bioregulator pharmacology',
    ],
    aliases: ['EDR peptide'],
  },
  'Retatrutide 20mg+Cagrilintide 5mg': {
    name: 'Retatrutide + Cagrilintide 25 mg Blend',
    abbr: 'RC25',
    slug: 'retatrutide-cagrilintide-25',
    category: 'peptide-blends',
    klass: 'Incretin / amylin research blend (25 mg total per vial)',
    tagline: 'Reta and cagrilintide co-formulation',
    summary:
      'A dual-pathway research blend combining retatrutide (20 mg label) and cagrilintide (5 mg label) in a 25 mg total per vial format.',
    focus: [
      'Combined incretin and amylin research',
      'Multi-receptor metabolic pharmacology',
      'Blend identity and content verification',
    ],
    aliases: ['Reta Cag 25', 'RC25'],
  },
  'Relaxation PM': {
    name: 'Relaxation PM',
    abbr: 'RP226',
    slug: 'relaxation-pm',
    category: 'vitamins-specialty',
    klass: 'Multi-component specialty research formulation',
    tagline: 'Specialty relaxation research formulation',
    summary:
      'Relaxation PM is a multi-component specialty research formulation supplied in 10 mL vials. Exact composition and strength are lot-specific and should be confirmed on the COA.',
    focus: [
      'Specialty formulation characterisation',
      'Multi-component identity testing',
      'Laboratory-only handling research',
    ],
    aliases: ['RP226'],
    format: 'Liquid formulation',
    featured: 7,
  },
  'L-carnitine': {
    name: 'L-Carnitine',
    abbr: 'LC',
    slug: 'l-carnitine',
    category: 'vitamins-specialty',
    klass: 'Quaternary ammonium metabolic compound',
    tagline: 'Mitochondrial fatty-acid transport research',
    summary:
      'L-Carnitine is a quaternary ammonium compound involved in fatty-acid transport into mitochondria, used in metabolic research.',
    focus: [
      'Mitochondrial fatty-acid transport',
      'Energy-substrate metabolism',
      'Analytical reference work',
    ],
    aliases: ['Carnitine', 'Levocarnitine'],
    format: 'Aqueous laboratory solution',
  },
  'lipc-c with b12': {
    name: 'Lipotropic Blend + B12',
    abbr: 'LC216',
    slug: 'lipotropic-b12',
    category: 'vitamins-specialty',
    klass: 'Lipotropic / vitamin B12 research blend',
    tagline: 'Lipotropic research blend with B12',
    summary:
      'A lipotropic research blend containing vitamin B12, supplied as 10 mL vials. Composition and strength are lot-specific and documented on the COA.',
    focus: [
      'Lipotropic formulation research',
      'Vitamin B12 analytical work',
      'Multi-component identity testing',
    ],
    aliases: ['LC216', 'Lipotropic B12'],
    format: 'Liquid formulation',
  },
  'lipc-c(FatBLaster)': {
    name: 'Lipotropic FatBlaster',
    abbr: 'LC526',
    slug: 'lipotropic-fatblaster',
    category: 'vitamins-specialty',
    klass: 'Lipotropic specialty research solution',
    tagline: 'Lipotropic formulation research',
    summary:
      'Lipotropic FatBlaster is a specialty lipotropic solution for laboratory formulation research. Composition and strength are lot-specific.',
    focus: [
      'Lipotropic formulation research',
      'Solution stability and compatibility',
      'Multi-component identity testing',
    ],
    aliases: ['LC526', 'FatBlaster'],
    format: 'Liquid formulation',
  },
  'Healthy Hair akin nails Blend': {
    name: 'Healthy Hair, Skin & Nails Blend',
    abbr: 'HHB',
    slug: 'hair-skin-nails-blend',
    category: 'vitamins-specialty',
    klass: 'Multi-nutrient specialty research blend',
    tagline: 'Hair, skin and nail biology blend',
    summary:
      'A multi-nutrient research blend for hair, skin and nail biology studies, supplied as 10 mL vials with lot-specific composition documentation.',
    focus: [
      'Hair and nail biology research',
      'Nutrient-blend formulation characterisation',
      'Multi-component identity testing',
    ],
    aliases: ['HHB', 'Hair Skin Nails Blend'],
    format: 'Liquid formulation',
  },
  'SUPER Human Blend': {
    name: 'Super Human Blend',
    abbr: 'SHB',
    slug: 'super-human-blend',
    category: 'vitamins-specialty',
    klass: 'Multi-component specialty research formulation',
    tagline: 'Specialty multi-component research blend',
    summary:
      'Super Human Blend is a multi-component specialty research formulation supplied in 10 mL vials. Exact composition is lot-specific.',
    focus: [
      'Specialty formulation characterisation',
      'Multi-component identity testing',
      'Laboratory-only handling research',
    ],
    aliases: ['SHB'],
    format: 'Liquid formulation',
  },
  'Lemon Bottle': {
    name: 'Lemon Bottle',
    abbr: 'LB',
    slug: 'lemon-bottle',
    category: 'vitamins-specialty',
    klass: 'Lemon Bottle-style lipolytic research solution',
    tagline: 'Specialty lipolytic research solution',
    summary:
      'A Lemon Bottle-style lipolytic research solution supplied in 10 mL vials. The catalog name is used for identification only; composition is lot-specific.',
    focus: [
      'Lipolytic solution formulation research',
      'Multi-component identity testing',
      'Laboratory-only handling research',
    ],
    aliases: ['LemonBottle'],
    format: 'Liquid formulation',
    note: 'Brand names, if referenced, are used only to describe the catalog item and do not imply affiliation or endorsement.',
  },
  lc553: {
    name: 'Super Shred 553 (LC553)',
    abbr: 'LC553',
    slug: 'lc553',
    category: 'vitamins-specialty',
    klass: 'Specialty lipotropic research solution',
    tagline: 'Lipotropic solution LC553',
    summary:
      'Super Shred 553 (catalog code LC553) is a specialty lipotropic research solution. Composition and strength are lot-specific and listed on the COA.',
    focus: [
      'Lipotropic formulation research',
      'Solution identity and stability',
      'Laboratory-only handling research',
    ],
    aliases: ['lc553', 'Super Shred 553'],
    format: 'Liquid formulation',
  },
  GGH: {
    name: 'GGH',
    abbr: 'GGH',
    slug: 'ggh',
    category: 'vitamins-specialty',
    klass: 'Specialty research formulation',
    tagline: 'Specialty formulation GGH',
    summary:
      'GGH is a specialty research formulation identified by catalog code. Composition and strength are lot-specific and documented on the COA.',
    focus: [
      'Specialty formulation characterisation',
      'Identity and strength testing',
      'Laboratory-only handling research',
    ],
    aliases: ['GGH solution'],
    format: 'Liquid formulation',
  },
  'Vitamin B6 Injection': {
    name: 'Vitamin B6 (Lab Reference)',
    abbr: 'B6',
    slug: 'vitamin-b6',
    category: 'vitamins-specialty',
    klass: 'Vitamin B6 laboratory reference formulation',
    tagline: 'Vitamin B6 reference solution',
    summary:
      'Vitamin B6 laboratory reference formulation supplied in 2 mL : 0.1 g ampoules. For analytical and formulation research only; not for injection.',
    focus: [
      'Vitamin B6 analytical reference work',
      'Formulation compatibility research',
      'Identity and strength documentation',
    ],
    aliases: ['Pyridoxine', 'Vitamin B6 Injection'],
    format: 'Aqueous laboratory solution',
  },
  'Vitamin B1 Injection': {
    name: 'Vitamin B1 (Lab Reference)',
    abbr: 'B1',
    slug: 'vitamin-b1',
    category: 'vitamins-specialty',
    klass: 'Vitamin B1 laboratory reference formulation',
    tagline: 'Vitamin B1 reference solution',
    summary:
      'Vitamin B1 laboratory reference formulation supplied in 2 mL : 0.1 g ampoules. For analytical and formulation research only; not for injection.',
    focus: [
      'Vitamin B1 analytical reference work',
      'Formulation compatibility research',
      'Identity and strength documentation',
    ],
    aliases: ['Thiamine', 'Vitamin B1 Injection'],
    format: 'Aqueous laboratory solution',
  },
  'Vitamin B Injection': {
    name: 'Vitamin B Complex (Lab Reference)',
    abbr: 'B',
    slug: 'vitamin-b-complex',
    category: 'vitamins-specialty',
    klass: 'B-complex laboratory reference formulation',
    tagline: 'B-complex reference solution',
    summary:
      'B-complex laboratory reference formulation supplied in 2 mL ampoules. For analytical and formulation research only; not for injection.',
    focus: [
      'B-vitamin analytical reference work',
      'Multi-component formulation research',
      'Identity and strength documentation',
    ],
    aliases: ['Vitamin B Complex', 'Vitamin B Injection'],
    format: 'Aqueous laboratory solution',
  },
  'Vitamin B12 Injection': {
    name: 'Vitamin B12 (Lab Reference)',
    abbr: 'B12',
    slug: 'vitamin-b12',
    category: 'vitamins-specialty',
    klass: 'Vitamin B12 laboratory reference formulation',
    tagline: 'Vitamin B12 reference solution',
    summary:
      'Vitamin B12 laboratory reference formulation supplied in 1 mL : 0.5 mg ampoules. For analytical and formulation research only; not for injection.',
    focus: [
      'Vitamin B12 analytical reference work',
      'Formulation compatibility research',
      'Identity and strength documentation',
    ],
    aliases: ['Cyanocobalamin', 'Vitamin B12 Injection'],
    format: 'Aqueous laboratory solution',
  },
  'Vitamin C Injection': {
    name: 'Vitamin C (Lab Reference)',
    abbr: 'C',
    slug: 'vitamin-c',
    category: 'vitamins-specialty',
    klass: 'Vitamin C laboratory reference formulation',
    tagline: 'Vitamin C reference solution',
    summary:
      'Vitamin C laboratory reference formulation supplied in 2 mL : 0.5 g ampoules. For analytical and formulation research only; not for injection.',
    focus: [
      'Ascorbate analytical reference work',
      'Antioxidant formulation research',
      'Identity and strength documentation',
    ],
    aliases: ['Ascorbic Acid', 'Vitamin C Injection'],
    format: 'Aqueous laboratory solution',
  },
  'Vitamin D2 Injection': {
    name: 'Vitamin D2 Injection',
    abbr: 'D2',
    slug: 'vitamin-d2',
    category: 'vitamins-specialty',
    klass: 'Vitamin D2 laboratory reference formulation',
    tagline: 'D2 laboratory reference',
    summary:
      'Vitamin D2 laboratory reference formulation supplied in 1 mL : 5 mg ampoules, six per box. For analytical and formulation research only; not for injection.',
    focus: [
      'Vitamin D2 analytical reference work',
      'Formulation compatibility research',
      'Identity and strength documentation',
    ],
    aliases: ['Ergocalciferol', 'Vitamin D2 Injection'],
    format: 'Aqueous laboratory solution',
    featured: 8,
  },
  'Glutathione(brand)': {
    name: 'Glutathione (Branded)',
    abbr: 'GSH',
    slug: 'glutathione',
    category: 'vitamins-specialty',
    klass: 'Reduced glutathione antioxidant',
    tagline: 'ATUOMOLAN / FUAN glutathione',
    summary:
      'Reduced glutathione antioxidant research material, available in two branded presentations with lot-specific documentation. For laboratory research only.',
    focus: [
      'Glutathione redox biology',
      'Antioxidant formulation research',
      'Branded presentation comparison',
    ],
    aliases: ['GSH', 'Reduced Glutathione', 'ATUOMOLAN', 'FUAN'],
    format: 'Lyophilized powder',
    featured: 9,
  },
  'Benzyl Alcohol 0.9%': {
    name: 'Benzyl Alcohol 0.9%',
    abbr: 'BAC',
    slug: 'benzyl-alcohol',
    category: 'lab-supplies',
    klass: 'Reconstitution solvent (0.9% benzyl alcohol)',
    tagline: '0.9% benzyl alcohol solvent',
    summary:
      'Benzyl alcohol 0.9% reconstitution solvent for laboratory use only. Not for human or veterinary injection. Handling and storage follow the lot COA and laboratory SOP.',
    focus: [
      'Peptide reconstitution research',
      'Preservative compatibility studies',
      'Laboratory solvent documentation',
    ],
    aliases: ['Bacteriostatic Water', 'BAC'],
    format: 'Solution',
  },
  'BAC Water': {
    name: 'BAC Water',
    abbr: 'WAC',
    slug: 'bac-water',
    category: 'lab-supplies',
    klass: 'Bacteriostatic water (0.9% benzyl alcohol)',
    tagline: 'Bacteriostatic laboratory water',
    summary:
      'Bacteriostatic water containing 0.9% benzyl alcohol for laboratory reconstitution and dilution research. Not for human or veterinary injection.',
    focus: [
      'Laboratory reconstitution and dilution',
      'Preservative compatibility research',
      'Solvent documentation and traceability',
    ],
    aliases: ['Bacteriostatic Water', 'BAC Water'],
    format: 'Solution',
  },
  'Acetic Acid water 0.6%': {
    name: 'Acetic Acid 0.6%',
    abbr: 'AA',
    slug: 'acetic-acid',
    category: 'lab-supplies',
    klass: '0.6% acetic acid laboratory diluent',
    tagline: '0.6% acetic acid diluent',
    summary:
      'Acetic acid 0.6% solution used as a laboratory diluent for peptide reconstitution research. Not for human or veterinary injection.',
    focus: [
      'Peptide solubilisation research',
      'Diluent compatibility studies',
      'Laboratory solvent documentation',
    ],
    aliases: ['Acetic Acid Water', 'AA'],
    format: 'Solution',
  },
};

const normalizeSourceName = (s) => s.replace(/\s+/g, ' ').trim();

function normalizeActual(raw) {
  if (!raw || /^n\/?a$/i.test(raw.trim())) {
    return { value: 'N/A', note: 'Not listed on the source quotation; confirm on the lot COA.' };
  }
  let s = raw.trim();
  let note = null;
  if (s === '114G') {
    s = '114mg';
    note = 'Source entry reads “114G”; shown as 114 mg. Confirm the lot COA.';
  }
  if (s.startsWith('(') && s.endsWith(')')) s = s.slice(1, -1);
  s = s
    .replace(/BPC157\s*(\d+(?:\.\d+)?)\s*mg/gi, 'BPC-157 $1 mg')
    .replace(/GHK-CU\s*(\d+(?:\.\d+)?)\s*mg/gi, 'GHK-Cu $1 mg')
    .replace(/TB500\s*(\d+(?:\.\d+)?)\s*mg/gi, 'TB-500 $1 mg')
    .replace(/\bkpv\s*(\d+(?:\.\d+)?)\s*mg/gi, 'KPV $1 mg')
    .replace(/BPC157/g, 'BPC-157')
    .replace(/GHK-CU/g, 'GHK-Cu')
    .replace(/TB500/g, 'TB-500')
    .replace(/\bkpv\b/gi, 'KPV')
    .replace(/(\d+(?:\.\d+)?)\s*(mg|g)\b/gi, (_, n, unit) => `${n} ${unit.toLowerCase()}`)
    .replace(/(\d+(?:\.\d+)?)\s*(MG)\b/g, (_, n) => `${n} mg`)
    .replace(/\s*\+\s*/g, ' + ')
    .replace(/\s+/g, ' ')
    .trim();
  return { value: s, note };
}

function parsePack(spec) {
  const raw = spec.trim();
  const normalized = raw.replace(/\s+/g, '').replace(/\*/g, '×');
  const countMatch = normalized.match(/[×/](\d+)\s*vials?/i);
  const looseCount = normalized.split(/[×/]/)[1]?.match(/\b(\d+)\b/);
  const vialCount = countMatch ? Number(countMatch[1]) : looseCount ? Number(looseCount[1]) : 10;
  const inferred = !countMatch && !looseCount;

  let strength = normalized.split(/[×/]/)[0];
  if (strength.includes(':')) {
    const [vol, dose] = strength.split(':');
    strength = `${formatMeasure(vol)} : ${formatMeasure(dose)}`;
  } else {
    strength = formatMeasure(strength);
  }

  return {
    rawSpec: spec,
    strength,
    vialCount,
    inferredVials: inferred,
    packLabel: `${strength} × ${vialCount} ${vialCount === 1 ? 'vial' : 'vials'}`,
    totalLabel: `${strength} per vial · ${vialCount} ${vialCount === 1 ? 'vial' : 'vials'} per box`,
  };
}

function formatMeasure(value) {
  return value
    .replace(/(\d+(?:\.\d+)?)(mg|ml|g)\b/gi, (_, n, unit) => {
      const label = unit.toLowerCase() === 'ml' ? 'mL' : unit.toLowerCase();
      return `${n} ${label}`;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

const productsBySource = new Map();
const catalog = [];

for (const row of rows) {
  const key = normalizeSourceName(row.sourceName);
  const meta = productMeta[key];
  if (!meta) {
    throw new Error(`No editorial metadata for source product: ${JSON.stringify(key)}`);
  }
  if (!productsBySource.has(key)) {
    const category = categoryBySlug[meta.category];
    if (!category) throw new Error(`Unknown category ${meta.category} for ${key}`);
    const product = {
      id: meta.slug,
      slug: meta.slug,
      name: meta.name,
      abbr: meta.abbr,
      category: meta.category,
      categoryName: category.name,
      categoryShort: category.short,
      klass: meta.klass,
      tagline: meta.tagline,
      summary: meta.summary,
      focus: meta.focus || [
        meta.klass,
        category.focus[0],
        'Lot-specific COA and actual-content documentation',
      ],
      aliases: meta.aliases || [],
      purity: '≥99% (HPLC release specification)',
      format: meta.format || 'Lyophilized powder',
      storage:
        meta.format && meta.format !== 'Lyophilized powder'
          ? 'Store sealed at 2–8 °C, protected from light; confirm lot-specific storage on the COA.'
          : 'Store sealed at -20 °C, protected from light; confirm lot-specific storage on the COA.',
      coa: 'Lot-specific COA available on request',
      use: 'For laboratory research use only. Not for human or veterinary use.',
      note: meta.note || null,
      featured: meta.featured || null,
      offers: [],
    };
    productsBySource.set(key, product);
    catalog.push(product);
  }

  const product = productsBySource.get(key);
  const pack = parsePack(row.spec);
  const actual = normalizeActual(row.actualContent);
  let code = ['VIP', 'SLU332', 'Vitamin B6 Injection', 'Vitamin B1 Injection', 'Vitamin B Injection', 'Vitamin B12 Injection', 'Vitamin C Injection'].includes(key)
    ? 'N/A'
    : row.abbreviation.trim();
  if (key === '5-AMINO-1MQ') code = `${pack.strength.split(' ')[0]}AM`;
  if (key === 'Aicar') code = 'AICAR';
  if (key === 'lc553') code = 'LC553';
  if (key === 'Lemon Bottle') code = 'LB';
  const duplicateIndex = product.offers.filter((o) => o.packLabel === pack.packLabel).length + 1;
  const suffix = duplicateIndex > 1 ? `-${duplicateIndex}` : '';
  const offer = {
    id: `${product.slug}-${String(row.sourceRow).padStart(3, '0')}`,
    sku: `MJ-${meta.abbr.replace(/[^A-Za-z0-9]/g, '').toUpperCase()}-${String(row.sourceRow).padStart(3, '0')}${suffix}`,
    sourceRow: row.sourceRow,
    code,
    rawSpec: row.spec,
    packLabel: pack.packLabel,
    strength: pack.strength,
    vialCount: pack.vialCount,
    inferredVials: pack.inferredVials,
    price: Number(row.listPriceUsd.toFixed(2)),
    currency: 'USD',
    priceUnit: 'Box',
    actualContent: actual.value,
    actualContentRaw: row.actualContent,
    actualContentNote: actual.note,
    duplicateQuote: duplicateIndex > 1,
  };
  product.offers.push(offer);
}

for (const product of catalog) {
  product.offers.sort((a, b) => {
    const pa = parseFloat(a.strength) || 0;
    const pb = parseFloat(b.strength) || 0;
    return pa - pb || a.sourceRow - b.sourceRow;
  });
  product.priceFrom = Math.min(...product.offers.map((o) => o.price));
  product.priceTo = Math.max(...product.offers.map((o) => o.price));
  product.offerCount = product.offers.length;
  product.codes = [...new Set(product.offers.map((o) => o.code).filter((c) => c && c !== 'N/A'))];
  product.abbrDisplay = product.codes.length ? product.codes.join(' / ') : 'N/A';
  product.specSummary = product.offers.map((o) => o.packLabel).join(' · ');
  product.actualSummary = [...new Set(product.offers.map((o) => o.actualContent))].join(' · ');
}

// Products created through the private uploader are appended after the
// quotation catalogue. They carry the same serialized shape as a built product.
for (const product of uploadedProducts) {
  if (product && product.slug && Array.isArray(product.offers) && product.offers.length) {
    catalog.push(product);
  }
}

// Stable merchandising order, then alphabetical.
catalog.sort((a, b) => {
  if (a.featured && b.featured) return a.featured - b.featured;
  if (a.featured) return -1;
  if (b.featured) return 1;
  return a.name.localeCompare(b.name);
});

for (const category of categories) {
  category.productCount = catalog.filter((p) => p.category === category.slug).length;
  category.offerCount = catalog
    .filter((p) => p.category === category.slug)
    .reduce((sum, p) => sum + p.offerCount, 0);
}

const offers = catalog.flatMap((p) => p.offers);
const data = {
  schemaVersion: '1.0.0',
  generatedAt: '2026-11-29T00:00:00.000Z',
  site: SITE,
  stats: {
    products: catalog.length,
    offers: offers.length,
    categories: categories.length,
    purity: SITE.purity,
    currency: SITE.currency,
    minPrice: Math.min(...offers.map((o) => o.price)),
    maxPrice: Math.max(...offers.map((o) => o.price)),
  },
  categories,
  products: catalog,
};

mkdirSync(resolve(root, 'src/data'), { recursive: true });
mkdirSync(resolve(root, 'public/data'), { recursive: true });
writeFileSync(resolve(root, 'src/data/catalog.json'), JSON.stringify(data, null, 2) + '\n');
writeFileSync(resolve(root, 'public/data/products.json'), JSON.stringify({ meta: data.site, generatedAt: data.generatedAt, products: catalog }, null, 2) + '\n');
writeFileSync(resolve(root, 'public/data/categories.json'), JSON.stringify({ meta: data.site, generatedAt: data.generatedAt, categories }, null, 2) + '\n');

console.log(
  `Catalog built: ${data.stats.products} products, ${data.stats.offers} offers, ${data.stats.categories} categories.`,
);
for (const category of categories) {
  console.log(`  ${category.slug}: ${category.productCount} products / ${category.offerCount} offers`);
}
