import "server-only";
import { cache } from "react";
import sanitizeHtml from "sanitize-html";
import type { Catalog, CategorySlug, Product, Variant } from "./types";
import { CATEGORIES } from "./categories";
import { SEED_BEST_SELLERS, SEED_PRODUCTS, SEED_TAGLINES } from "./seed";
import { SHOP_URL } from "./site";
import { stripSize } from "./image";

/**
 * Commerce integration layer.
 *
 * Catalog  — read from the store's public `products.json` endpoints (no
 *            credentials needed), revalidated every 15 minutes.
 * Cart     — kept client-side (components/cart.tsx).
 * Checkout — handed to Shopify's real checkout through a cart permalink
 *            (see `checkoutUrl`). Nothing is ever charged by this frontend.
 *
 * If the store cannot be reached, the verified seed in lib/seed.ts is served
 * instead and the UI states that prices are not loaded.
 *
 * To move to the Storefront API (selling plans / subscriptions, metafields,
 * customer accounts), replace `fetchJson` + `normalize` here; every page reads
 * through `getCatalog()` and does not care where the data came from.
 */

const REVALIDATE = 900;

interface RawVariant {
  id: number;
  title: string;
  price: string;
  compare_at_price: string | null;
  available?: boolean;
  option1: string | null;
  option2: string | null;
  option3: string | null;
  featured_image?: { src: string } | null;
}
interface RawProduct {
  handle: string;
  title: string;
  body_html: string | null;
  product_type: string;
  tags: string[] | string;
  created_at?: string;
  variants: RawVariant[];
  images: { src: string }[];
  options: { name: string; values: string[] }[];
}

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${SHOP_URL}${path}`, {
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(8000),
      headers: { accept: "application/json" },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function clean(html: string | null) {
  if (!html) return undefined;
  return sanitizeHtml(html, {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "ul", "ol", "li", "h2", "h3", "h4", "table", "thead", "tbody", "tr", "td", "th", "a", "span", "sup", "sub"],
    allowedAttributes: { a: ["href"] },
    allowedSchemes: ["https", "mailto"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer", target: "_blank" }),
    },
  });
}

function normalize(raw: RawProduct): Product {
  const tags = Array.isArray(raw.tags) ? raw.tags : String(raw.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean);
  const variants: Variant[] = raw.variants.map((v) => ({
    id: v.id,
    title: v.title === "Default Title" ? "Default" : v.title,
    price: Number.isFinite(parseFloat(v.price)) ? parseFloat(v.price) : null,
    compareAtPrice: v.compare_at_price ? parseFloat(v.compare_at_price) : null,
    available: v.available !== false,
    options: [v.option1, v.option2, v.option3].filter((o): o is string => !!o && o !== "Default Title"),
    image: v.featured_image?.src ? stripSize(v.featured_image.src) : undefined,
  }));
  const options = (raw.options ?? []).filter((o) => !(o.values.length === 1 && o.values[0] === "Default Title"));
  const base = { title: raw.title, productType: raw.product_type, tags };
  const categories = CATEGORIES.filter((c) => c.slug !== "all" && c.slug !== "best-sellers" && c.match?.(base)).map((c) => c.slug);
  const created = raw.created_at ? Date.parse(raw.created_at) : 0;
  return {
    handle: raw.handle,
    title: raw.title,
    tagline: SEED_TAGLINES[raw.handle],
    descriptionHtml: clean(raw.body_html),
    images: raw.images.map((i) => stripSize(i.src)),
    options,
    variants,
    productType: raw.product_type || undefined,
    tags,
    categories,
    source: "live",
    isNew: created > 0 && Date.now() - created < 1000 * 60 * 60 * 24 * 75,
  };
}

async function fetchAllProducts(): Promise<Product[] | null> {
  const all: RawProduct[] = [];
  for (let page = 1; page <= 4; page++) {
    const data = await fetchJson<{ products: RawProduct[] }>(`/products.json?limit=250&page=${page}`);
    if (!data?.products) return page === 1 ? null : all.map(normalize);
    all.push(...data.products);
    if (data.products.length < 250) break;
  }
  return all.length ? all.map(normalize) : null;
}

export const getCatalog = cache(async (): Promise<Catalog> => {
  const live = await fetchAllProducts();
  if (!live) {
    return { products: SEED_PRODUCTS, source: "seed", collections: { "best-sellers": SEED_BEST_SELLERS } };
  }
  // Skip non-merchandise (gift wrap, shipping protection and similar add-ons).
  const products = live.filter((p) => p.images.length > 0 && p.variants.some((v) => (v.price ?? 0) > 0));
  const collections: Catalog["collections"] = {};
  await Promise.all(
    CATEGORIES.filter((c) => c.shopifyCollection && c.slug !== "all").map(async (c) => {
      const data = await fetchJson<{ products: { handle: string }[] }>(`/collections/${c.shopifyCollection}/products.json?limit=250`);
      if (data?.products?.length) collections[c.slug] = data.products.map((p) => p.handle);
    }),
  );
  for (const p of products) {
    for (const [slug, handles] of Object.entries(collections) as [CategorySlug, string[]][]) {
      if (handles.includes(p.handle) && !p.categories.includes(slug)) p.categories.push(slug);
    }
  }
  return { products, source: "live", collections };
});

export async function getProduct(handle: string) {
  const { products } = await getCatalog();
  return products.find((p) => p.handle === handle) ?? null;
}

export async function getCategoryProducts(slug: CategorySlug) {
  const { products, collections } = await getCatalog();
  if (slug === "all") return products;
  const order = collections[slug];
  if (order?.length) {
    const byHandle = new Map(products.map((p) => [p.handle, p]));
    const listed = order.map((h) => byHandle.get(h)).filter((p): p is Product => !!p);
    if (listed.length) return listed;
  }
  return products.filter((p) => p.categories.includes(slug));
}
