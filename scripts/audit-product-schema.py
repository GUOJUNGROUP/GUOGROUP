from pathlib import Path
from lxml import html
import json

p = Path("dist/products/retatrutide/index.html")
doc = html.fromstring(p.read_text(encoding="utf-8"))
scripts = doc.xpath('//script[@type="application/ld+json"]')
for script in scripts:
    data = json.loads(script.text_content())
    if data.get("@type") == "Product":
        print("Product keys:", sorted(data.keys()))
        print("name:", data["name"])
        print("sku:", data["sku"])
        print("offers type:", data["offers"]["@type"])
        print("aggregate low/high/count:", data["offers"]["lowPrice"], data["offers"]["highPrice"], data["offers"]["offerCount"])
        print("nested offers:", len(data["offers"]["offers"]))
        print("first offer:", json.dumps(data["offers"]["offers"][0], indent=2)[:1200])
        print("purity:", data["additionalProperty"][0])
    if data.get("@type") == "FAQPage":
        print("FAQ questions:", len(data["mainEntity"]))
    if data.get("@type") == "BreadcrumbList":
        print("breadcrumbs:", [item["name"] for item in data["itemListElement"]])
