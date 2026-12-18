import type { CartLine, Product, Variant } from "./types";
import { SHOP_URL } from "./site";

export const firstAvailable = (p: Product): Variant => p.variants.find((v) => v.available) ?? p.variants[0];

export function priceRange(p: Product) {
  const prices = p.variants.map((v) => v.price).filter((n): n is number => n != null);
  if (!prices.length) return null;
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

export function findVariant(p: Product, selected: string[]) {
  return p.variants.find((v) => v.options.every((o, i) => o === selected[i])) ?? null;
}

/**
 * Shopify cart permalink: opens the real store checkout with these lines.
 * Returns null if any line has no variant id (seed catalog).
 */
export function checkoutUrl(lines: CartLine[]) {
  if (!lines.length || lines.some((l) => l.variantId == null)) return null;
  return `${SHOP_URL}/cart/${lines.map((l) => `${l.variantId}:${l.quantity}`).join(",")}`;
}

/** Small, serialisable product shape for client components (search, compare). */
export type ProductLite = Pick<Product, "handle" | "title" | "tagline" | "images" | "categories" | "options" | "variants" | "source" | "isNew" | "productType">;

export const lite = (p: Product): ProductLite => ({
  handle: p.handle,
  title: p.title,
  tagline: p.tagline,
  images: p.images.slice(0, 2),
  categories: p.categories,
  options: p.options,
  variants: p.variants,
  source: p.source,
  isNew: p.isNew,
  productType: p.productType,
});
