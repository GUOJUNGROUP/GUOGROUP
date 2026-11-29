from pathlib import Path
import json
import re
import xml.etree.ElementTree as ET

root = Path(".")
catalog = json.loads((root / "src/data/catalog.json").read_text(encoding="utf-8"))
products_json = json.loads((root / "public/data/products.json").read_text(encoding="utf-8"))
sitemap = ET.parse(root / "dist/sitemap.xml").getroot()
urls = [el.text for el in sitemap.findall("{http://www.sitemaps.org/schemas/sitemap/0.9}url/{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
robots = (root / "dist/robots.txt").read_text(encoding="utf-8")
llms = (root / "dist/llms.txt").read_text(encoding="utf-8")
llms_full = (root / "dist/llms-full.txt").read_text(encoding="utf-8")

print("catalog", catalog["stats"])
print("public products", len(products_json["products"]))
print("sitemap urls", len(urls))
print("product urls", len([u for u in urls if u.startswith("https://mjbiolab.com/products/") and u != "https://mjbiolab.com/products/"]))
print("category urls", len([u for u in urls if u.startswith("https://mjbiolab.com/categories/") and u != "https://mjbiolab.com/categories/"]))
print("comparison urls", len([u for u in urls if u.startswith("https://mjbiolab.com/compare/") and u != "https://mjbiolab.com/compare/"]))
print("robots bytes", len(robots), "bots", len(re.findall(r"User-agent:", robots)))
print("llms bytes", len(llms), "product lines", llms.count("https://mjbiolab.com/products/"))
print("llms-full bytes", len(llms_full), "product sections", llms_full.count("### "))
print("supplier cost keys", "basePrice" in json.dumps(catalog), "supplierCost" in json.dumps(catalog))
print("llms full offers", len(re.findall(r"^\s+- .*— \$", llms_full, re.M)))
print("all source rows", len(json.loads((root / "data/quotation-1.5x.json").read_text(encoding="utf-8"))))
print("header exists", (root / "dist/_headers").exists(), "redirects exists", (root / "dist/_redirects").exists())
print("og image", (root / "public/images/og-default.jpg").stat().st_size)
for required in ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "Googlebot", "Google-Extended", "Applebot-Extended", "CCBot"]:
    assert required in robots, required
for product in catalog["products"]:
    assert product["name"] in llms_full
    assert f"/products/{product['slug']}/" in llms_full
print("All product sections and AI crawler allow rules verified.")
