"""
Import the supplier quotation workbook into the public 1.5x data file.

Usage:
    python scripts/import-quotation.py "path/to/latest-quotation.xlsx"
    python scripts/import-quotation.py "path/to/latest-quotation.xlsx" --output data/quotation-1.5x.json

The source workbook is NOT stored in the repository. The output intentionally
contains only public list prices (benchmark * 1.5), never the supplier cost.
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

import openpyxl


def clean(value) -> str:
    if value is None:
        return ""
    return re.sub(r"\s+", " ", str(value)).strip()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("workbook", help="Path to the supplier .xlsx quotation")
    parser.add_argument(
        "--output",
        default="data/quotation-1.5x.json",
        help="Output JSON path (default: data/quotation-1.5x.json)",
    )
    parser.add_argument(
        "--multiplier",
        type=float,
        default=1.5,
        help="Public price multiplier applied to the source USD/Box price",
    )
    args = parser.parse_args()

    workbook_path = Path(args.workbook)
    if not workbook_path.exists():
        raise SystemExit(f"Workbook not found: {workbook_path}")

    wb = openpyxl.load_workbook(workbook_path, data_only=True)
    ws = wb[wb.sheetnames[0]]

    rows: list[dict] = []
    name = ""
    abbreviation = ""

    # Header is row 2 in the HUAQI quotation; data begins at row 3. Start at
    # row 1 and skip rows without a numeric price to tolerate minor formatting.
    for index, values in enumerate(ws.iter_rows(values_only=True), start=1):
        if index < 3:
            continue
        columns = list(values)
        while len(columns) < 6:
            columns.append(None)
        current_name, current_abbreviation, spec, price, actual, _coa = columns[:6]

        if clean(current_name):
            name = clean(current_name)
        if clean(current_abbreviation):
            abbreviation = clean(current_abbreviation)
        if not clean(spec) or price is None:
            continue
        try:
            benchmark = float(price)
        except (TypeError, ValueError):
            continue
        if benchmark <= 0:
            continue

        rows.append(
            {
                "sourceRow": index,
                "sourceName": name,
                "abbreviation": abbreviation,
                "spec": clean(spec),
                "listPriceUsd": round(benchmark * args.multiplier, 2),
                "actualContent": clean(actual) or "N/A",
            }
        )

    if not rows:
        raise SystemExit("No quotation rows were found. Check the workbook layout.")

    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(
        json.dumps(rows, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    unique_products = len({row["sourceName"] for row in rows})
    print(f"Wrote {len(rows)} rows / {unique_products} products to {output}")
    print(f"Applied {args.multiplier}x to the source USD/Box column; no supplier cost is written.")


if __name__ == "__main__":
    main()
