# Catalog data provenance

## What this folder contains

`quotation-1.5x.json` is the public source dataset for the Mingji Bio catalog.
It contains **114 offer rows** covering **63 products**.

Each row has:

| Field | Meaning |
| --- | --- |
| `sourceRow` | Row number in the supplier quotation workbook |
| `sourceName` | Product name from the quotation |
| `abbreviation` | Supplier catalog code |
| `spec` | Pack format, e.g. `10mg*10vials` |
| `listPriceUsd` | Public list price, USD per box, **source benchmark × 1.5** |
| `actualContent` | Supplier-reported actual content |

The original supplier cost is deliberately **not** included. Do not add it to
this file or to any file under `public/`; this repository is intended to be
safe to publish.

## Reproducing the data

```bash
python scripts/import-quotation.py "path/to/Latest Quotation.xlsx"
pnpm catalog
pnpm test
```

The importer forward-fills merged product-name/abbreviation cells, skips rows
without a numeric price, applies the 1.5× multiplier, and writes only public
fields. The source workbook itself is not committed.

The current snapshot was supplied as `最新目录HUAQI - Factory Quotation.xlsx`.
The headline price basis is 99% purity, USD per box.

Examples of the 1.5× calculation:

| Source benchmark | Public list |
| ---: | ---: |
| $42.00 | $63.00 |
| $68.00 | $102.00 |
| $95.00 | $142.50 |
| $250.00 | $375.00 |

## Normalization decisions

The supplier workbook contains a few ambiguities. These are handled
transparently rather than silently overwritten:

1. **Matrixyl duplicate.** Two 10 mg × 10-vial rows exist at different prices
   ($52.50 and $97.50 after 1.5×). Both are retained; the second is labelled
   “Alternate quote” on the product page and in the JSON.
2. **AHK-Cu 114G.** The source says `114G` for the 100 mg format. This is
   impossible as grams for a 100 mg vial and is normalized to **114 mg**, with
   an explicit note to confirm the lot COA.
3. **VIP abbreviation.** The workbook reuses `IGF/IF` for VIP. The public
   catalog uses `N/A` for the VIP code, matching the requested catalog.
4. **Vitamin abbreviations.** The workbook reuses `GGH` for several vitamin
   rows. Public offers use `N/A` rather than a misleading code.
5. **SLU-PP-332.** The requested catalog has no abbreviation; the display code
   is `N/A`. The chemical name is normalized from `SLU332` to `SLU-PP-332`.
6. **5-Amino-1MQ codes.** The supplier uses combined `5AM/10AM/50AM`; each offer
   now has the strength-specific code `5AM`, `10AM`, or `50AM`.
7. **Pack labels.** `10mg*10vials` becomes `10 mg × 10 vials`;
   `2ML:0.1G*10` becomes `2 mL : 0.1 g × 10 vials`. Raw source specs remain in
   each offer as `rawSpec`.
8. **Liquid/specialty formats.** Products listed with `ml` or explicitly liquid
   are described as liquid laboratory formulations, not lyophilized powder.
9. **“Injection” names.** The website preserves the supplier identity in the
   source data but presents these as laboratory reference formulations. It
   explicitly states they are not for injection and not medicines.
10. **Product naming.** Uppercase/lowercase and obvious typos are normalized
    (`bpc157` → BPC-157, `FOX04-DRI` → FOXO4-DRI, `Acctate` → Acetate,
    `Epithalon` → Epitalon, etc.). The original `sourceName` remains in this
    file.

## What the catalog does not claim

The source quotation states 99% purity and provides a raw-material inspection
report link. It does **not** establish sterility, safety, efficacy, or fitness
for human use. Public copy therefore describes a **≥99% HPLC release
specification**, lot-level COA availability, and explicit research-use limits.

## Adding or removing products

The build fails if a source product has no editorial metadata. Add a new entry
to `productMeta` in `scripts/build-catalog.mjs` with:

- canonical name and abbreviation
- slug
- category
- material class
- tagline and summary
- research focus
- aliases and format

Then run `pnpm test` and review the generated `src/data/catalog.json`,
`public/data/products.json`, and `dist/llms-full.txt`.
