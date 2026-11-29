export type FaqItem = { q: string; a: string };

export const homeFaqs: FaqItem[] = [
  {
    q: 'What does Mingji Bio supply?',
    a: 'Mingji Bio supplies research-grade peptides, peptide blends, laboratory reference formulations, and reconstitution supplies to qualified B2B buyers and research institutions. The public catalog contains 63 products and 114 box configurations, each listed with USD pricing, pack format, and actual-content data where available.',
  },
  {
    q: 'How are the published USD prices calculated?',
    a: 'Every list price is shown in US dollars per box on a published 1.5× catalog basis. One box contains the number of vials stated on the product page — usually ten. The list price covers the product only; freight, duties, and any special handling are quoted separately.',
  },
  {
    q: 'Can I review a COA before placing an order?',
    a: 'Yes. Send the product name and SKU code by email or WhatsApp. We will provide the available lot-specific certificate of analysis, including identity, HPLC purity, and actual content. A representative COA can be shared during evaluation; the final lot COA is matched to the shipped lot.',
  },
  {
    q: 'Do you support US wholesale and bulk buyers?',
    a: 'Yes. The catalog is structured for US B2B procurement, distributors, laboratories, and larger private buyers. Single-box list orders are supported, and quantities from five boxes per SKU can be submitted for a volume quotation with consolidated freight and payment terms.',
  },
  {
    q: 'Are these products for human use?',
    a: 'No. All products are for laboratory research use only. They are not drugs, dietary supplements, cosmetics, or medical devices, and are not for human or veterinary use, injection, ingestion, diagnosis, treatment, or prevention of disease. Mingji Bio does not provide dosing or administration guidance.',
  },
];

export const faqGroups: Array<{ title: string; intro: string; items: FaqItem[] }> = [
  {
    title: 'Products, purity and documentation',
    intro:
      'The questions procurement and R&D teams ask before a first order. The short answer: verify the lot, not just the label.',
    items: [
      {
        q: 'What purity specification applies to the catalog?',
        a: 'The catalog release specification is ≥99% by HPLC, based on the supplier quotation basis. Purity is a lot-level analytical result, not a promise that every future lot will produce an identical chromatogram. Review the lot-specific COA before experimental use.',
      },
      {
        q: 'What does “Actual Content” mean?',
        a: 'Actual Content is the measured content reported for the listed production lot, expressed per vial. It can differ from the label strength because of fill weight, peptide content, counter-ion, and analytical method. The product table shows label strength and actual content separately so buyers can see the difference before ordering.',
      },
      {
        q: 'Is testing performed by an independent third party?',
        a: 'The documentation package is based on the supplier’s raw-material inspection report and lot COA. If your protocol requires independent third-party testing, tell us the method and laboratory requirements in the RFQ; we can discuss whether it can be arranged and quote it separately.',
      },
      {
        q: 'Can I get a sample or a small evaluation quantity?',
        a: 'The smallest listed order is one box of a single SKU. Sample requests are reviewed case by case and may require a minimum order, freight prepayment, and documentation review. Submit the intended research use and ship-to institution through the RFQ form.',
      },
      {
        q: 'How should material be stored?',
        a: 'Unless the lot COA says otherwise, sealed lyophilized peptide should be stored at -20 °C, protected from light and moisture. Liquid and specialty formulations are typically stored at 2–8 °C. Always follow the lot-specific COA, label, and your institution’s SOP.',
      },
    ],
  },
  {
    title: 'Pricing, MOQ and payment',
    intro:
      'Transparent list pricing, written quotations, and no card details over email.',
    items: [
      {
        q: 'What is the 1.5× catalog basis?',
        a: 'Published list prices are set at 1.5× the underlying factory benchmark and shown in USD per box. This gives buyers a consistent reference price across the catalog rather than opaque, enquiry-only pricing. Volume quotations may be better than list for qualifying orders.',
      },
      {
        q: 'What is the minimum order quantity?',
        a: 'One box per SKU is available at list price. Volume pricing is reviewed from five boxes per SKU, and mixed-SKU consolidated orders are welcome. Final MOQ, stock allocation, and lead time are confirmed in the written quotation.',
      },
      {
        q: 'How do I pay?',
        a: 'Accepted payment methods and terms are stated on the proforma invoice after order review. Do not send card numbers, bank credentials, or identity documents by ordinary email. Payment instructions are only valid when issued in the quotation package from our verified contact addresses.',
      },
      {
        q: 'Is freight included?',
        a: 'No. List prices are product-only, per box. Freight, insurance, cold-chain or temperature-control requests, duties, taxes, and customs brokerage are quoted separately based on destination and service level.',
      },
      {
        q: 'How long does dispatch take?',
        a: 'Dispatch timing depends on current stock, lot allocation, documentation review, and destination. It is confirmed in writing with the proforma invoice. We do not guarantee a delivery date until the carrier and service level are confirmed.',
      },
    ],
  },
  {
    title: 'Shipping, US import and order review',
    intro:
      'We quote the route, but the buyer remains responsible for lawful import and use.',
    items: [
      {
        q: 'Do you ship to the United States?',
        a: 'Yes, US B2B and institutional shipments are supported. Shipping method and terms are quoted per destination. Buyers are responsible for confirming that the products, quantities, and intended research use are lawful in their state and institution, and for any required import permits or licences.',
      },
      {
        q: 'Can you guarantee customs clearance?',
        a: 'No. Customs decisions are made by the destination authority and carrier, not by Mingji Bio. We provide commercial documents and product information to support the shipment, but clearance, duties, taxes, and regulatory admissibility remain the importer’s responsibility.',
      },
      {
        q: 'What happens if a shipment is damaged or a quality issue is found?',
        a: 'Contact us within seven days of delivery with the order number, SKU, lot number, photographs, and a description of the issue. Keep the material and packaging intact and do not use it. Returns require written authorisation; unauthorised returns cannot be accepted.',
      },
      {
        q: 'Do you sell to individual consumers?',
        a: 'Mingji Bio serves qualified B2B buyers, institutions, and researchers. Orders are subject to buyer and intended-use review. We may decline or cancel an order that does not meet our research-use, documentation, or jurisdiction requirements.',
      },
    ],
  },
  {
    title: 'Compliance and intended use',
    intro:
      'The boundaries matter more than the marketing. Read this before requesting a quote.',
    items: [
      {
        q: 'Are these products FDA-approved?',
        a: 'No. They are research materials, not approved drugs, biologics, supplements, cosmetics, or medical devices. No statement on this website is intended to diagnose, treat, cure, or prevent any disease, and no statement has been evaluated by the FDA.',
      },
      {
        q: 'Do you provide dosing, injection, or reconstitution instructions for human use?',
        a: 'No. We do not provide dosing, administration, injection, or clinical guidance. Any laboratory handling must be performed by qualified personnel under an approved institutional protocol, with appropriate safety controls and disposal procedures.',
      },
      {
        q: 'Are the vitamins and “injection” catalog items medicines?',
        a: 'No. Catalog names that originated in the supplier list are retained for identification, but items are supplied as laboratory reference formulations only. They are not sterile medicines, dietary supplements, or products for human or veterinary injection. The product page and COA govern the laboratory description.',
      },
      {
        q: 'Are brand names such as Lemon Bottle affiliated with Mingji Bio?',
        a: 'No. Any third-party brand name is used only to identify a catalog item or formulation style. It does not imply affiliation, endorsement, or a licence. Buyers must independently verify trademark and regulatory obligations for their market.',
      },
    ],
  },
];

export const allFaqs = [...homeFaqs, ...faqGroups.flatMap((group) => group.items)];
