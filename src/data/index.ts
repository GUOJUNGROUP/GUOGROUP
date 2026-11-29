import rawCatalog from './catalog.json';
import type { Catalog, Category, Product } from './types';

export const catalog = rawCatalog as Catalog;
export const products = catalog.products;
export const categories = catalog.categories;
export const stats = catalog.stats;

export const featuredProducts = products.filter((product) => product.featured);
export const topProducts = products.slice(0, 8);

export function getProduct(slug: string): Product {
  const product = products.find((item) => item.slug === slug);
  if (!product) throw new Error(`Unknown product slug: ${slug}`);
  return product;
}

export function getCategory(slug: string): Category {
  const category = categories.find((item) => item.slug === slug);
  if (!category) throw new Error(`Unknown category slug: ${slug}`);
  return category;
}

export function productsInCategory(slug: string): Product[] {
  return products.filter((product) => product.category === slug);
}

export function relatedProducts(product: Product, limit = 3): Product[] {
  const sameCategory = products.filter(
    (item) => item.category === product.category && item.slug !== product.slug,
  );
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);
  const others = products.filter(
    (item) => item.category !== product.category && item.slug !== product.slug,
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function searchProducts(query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return products;
  return products.filter((product) => {
    const haystack = [
      product.name,
      product.abbr,
      product.abbrDisplay,
      product.categoryName,
      product.klass,
      product.tagline,
      ...product.aliases,
      ...product.offers.map((offer) => `${offer.code} ${offer.rawSpec} ${offer.packLabel}`),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}
