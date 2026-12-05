#!/usr/bin/env python3
"""Build published product images from the supplied MJ Bio Lab photo set.

Source photos are not committed. The script crops the studio-white margins,
resizes, and writes one WebP per catalog slug plus a JSON manifest.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PUBLIC_DIR = ROOT / "public" / "images" / "products"
MANIFEST = ROOT / "src" / "data" / "product-images.json"
DEFAULT_SOURCE = Path(r"C:\Users\panli\Desktop\mj和kangmei的图片\MJBioLab")

# Exact source filename -> catalog slug. Every catalog product has one image.
IMAGE_MAP: dict[str, str] = {
    "(BPC157 10mg+GHK-CU50mg+TB500 10mg).png": "glow70",
    "(BPC157 10mg+GHK-CU50mg+TB500 10mg+kpv10mg).png": "klow80",
    "5-AMINO-1MQ.png": "5-amino-1mq",
    "Acetic Acid water 0.6%.png": "acetic-acid",
    "AHK-CU.png": "ahk-cu",
    "Aicar.png": "aicar",
    "AOD9604.png": "aod9604",
    "ARA290.png": "ara-290",
    "BAC Water.png": "bac-water",
    "Benzyl Alcohol 0.9%.png": "benzyl-alcohol",
    "BPC-157.png": "bpc-157",
    "BPC10mg+TB10mg.png": "bpc-157-tb-500-20",
    "BPC5mg+TB5mg.png": "bpc-157-tb-500-10",
    "Cagrilintide.png": "cagrilintide",
    "CJC 1295 (with DAC).png": "cjc-1295-dac",
    "CJC 1295 (without DAC).png": "cjc-1295-no-dac",
    "CJC 1295(without DAC)10mg+IPA 10mg.png": "cjc-1295-ipamorelin-20",
    "CJC 1295(without DAC)5mg+IPA 5mg.png": "cjc-1295-ipamorelin-10",
    "DSIP.png": "dsip",
    "Epithalon.png": "epitalon",
    "FOX04 -DRI.png": "foxo4-dri",
    "GGH.png": "ggh",
    "GHK-CU.png": "ghk-cu",
    "GHRP-6 Acctate.png": "ghrp-6",
    "Glutathione(brand).png": "glutathione",
    "Healthy Hair akin nails Blend.png": "hair-skin-nails-blend",
    "IGF-1 LR3.png": "igf-1-lr3",
    "Ipamorelin.png": "ipamorelin",
    "Kiss Peptin-10.png": "kisspeptin-10",
    "KPV.png": "kpv",
    "L-carnitine.png": "l-carnitine",
    "Lemon Bottle.png": "lemon-bottle",
    "lipc-c with b12.png": "lipotropic-b12",
    "lipc-c(FatBLaster).png": "lipotropic-fatblaster",
    "LL37.png": "ll-37",
    "Matrixyl.png": "matrixyl",
    "Melanotan II.png": "melanotan-ii",
    "MOTS-c (Human).png": "mots-c",
    "NAD+.png": "nad-plus",
    "Oxytocin Acetate.png": "oxytocin",
    "Pinealon.png": "pinealon",
    "PT141.png": "pt-141",
    "Relaxation PM.png": "relaxation-pm",
    "Retatrutide 20mg+Cagrilintide 5mg.png": "retatrutide-cagrilintide-25",
    "Retatrutide.png": "retatrutide",
    "Selank.png": "selank",
    "Semax.png": "semax",
    "SLU332.png": "slu-pp-332",
    "Snap-8.png": "snap-8",
    "SS-31.png": "ss-31",
    "SUPER Human Blend.png": "super-human-blend",
    "Super Shred 553.png": "lc553",
    "TB500(Thymosin B4 Acetate).png": "tb-500",
    "Tesamorelin.png": "tesamorelin",
    "Thymosin alpha 1.png": "thymosin-alpha-1",
    "Tirzepatide.png": "tirzepatide",
    "VIP.png": "vip",
    "Vitamin B Injection.png": "vitamin-b-complex",
    "Vitamin B1 Injection.png": "vitamin-b1",
    "Vitamin B12 Injection.png": "vitamin-b12",
    "Vitamin B6 Injection.png": "vitamin-b6",
    "Vitamin C Injection.png": "vitamin-c",
    "Vitamin D2 Injection.png": "vitamin-d2",
}


def content_crop(image: Image.Image) -> Image.Image:
    """Trim near-white studio margins while retaining the vial and its shadow."""
    rgb = image.convert("RGB")
    arr = np.asarray(rgb)
    # Anything visibly darker than the paper background.
    mask = arr.min(axis=2) < 244
    rows = np.flatnonzero(mask.any(axis=1))
    cols = np.flatnonzero(mask.any(axis=0))
    if not len(rows) or not len(cols):
        return rgb
    top, bottom = int(rows[0]), int(rows[-1]) + 1
    left, right = int(cols[0]), int(cols[-1]) + 1
    pad_x = max(12, int((right - left) * 0.055))
    pad_y = max(12, int((bottom - top) * 0.055))
    box = (
        max(0, left - pad_x),
        max(0, top - pad_y),
        min(rgb.width, right + pad_x),
        min(rgb.height, bottom + pad_y),
    )
    return rgb.crop(box)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--max-edge", type=int, default=1000)
    args = parser.parse_args()

    if not args.source.is_dir():
        raise SystemExit(f"Source image folder not found: {args.source}")

    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    manifest: dict[str, dict[str, object]] = {}
    missing: list[str] = []

    for filename, slug in sorted(IMAGE_MAP.items()):
        source = args.source / filename
        if not source.is_file():
            missing.append(filename)
            continue
        with Image.open(source) as opened:
            image = ImageOps.exif_transpose(opened)
            image = content_crop(image)
            image.thumbnail((args.max_edge, args.max_edge), Image.Resampling.LANCZOS)
            output = PUBLIC_DIR / f"{slug}.webp"
            image.save(output, "WEBP", quality=82, method=6)
            manifest[slug] = {
                "src": f"/images/products/{slug}.webp",
                "width": image.width,
                "height": image.height,
            }

    if missing:
        raise SystemExit("Missing source images:\n" + "\n".join(missing))

    MANIFEST.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {len(manifest)} product images to {PUBLIC_DIR}")
    print(f"Wrote manifest to {MANIFEST}")


if __name__ == "__main__":
    main()
