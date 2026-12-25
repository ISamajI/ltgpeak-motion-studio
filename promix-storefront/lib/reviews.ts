import "server-only";
import { cache } from "react";

/**
 * Reviews integration: Junip, the provider the Promix store already uses.
 *
 * Reads go through Junip's public storefront API with the store's public
 * widget key (the same key the store's own pages ship to every browser).
 * Nothing here is written or invented: if Junip cannot be reached, every
 * function returns empty and the UI falls back to non-review content.
 */

const API = "https://api.juniphq.com/v1";
// Public storefront key, published in the store's HTML as `data-store-key`.
const STORE_KEY = process.env.JUNIP_STORE_KEY || "9TawHp54WKxPALUakdGzKZUQ";
const REVALIDATE = 1800;

export interface Rating {
  average: number;
  count: number;
  /** Count of reviews per star, index 0 = 1 star … index 4 = 5 stars. */
  distribution: number[];
  recommendedPercent: number | null;
}

export interface Review {
  id: number;
  author: string;
  rating: number;
  title: string | null;
  body: string;
  date: string;
  verified: boolean;
  /** The reviewer received a reward (e.g. a discount) for leaving the review. */
  rewarded: boolean;
  variant: string | null;
  productHandle: string | null;
  productTitle: string | null;
  response: string | null;
}

interface RawProduct {
  id: number;
  remote_id: string;
  remote_handle: string;
  title: string;
  rating_average: number;
  rating_count: number;
  rating_distribution: Record<string, number> | null;
  recommended_percentage: number | null;
  published: boolean;
}
interface RawReview {
  id: number;
  body: string | null;
  title: string | null;
  rating: number;
  created_at: string;
  verified_buyer: boolean;
  rewarded: boolean;
  target_title: string | null;
  response: string | null;
  customer?: { first_name: string | null; last_name: string | null } | null;
  product?: { remote_handle: string; title: string } | null;
}
type Page = { page?: { after: string | null } };

async function junip<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API}${path}`, {
      headers: { "Junip-Store-Key": STORE_KEY, accept: "application/json" },
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function toReview(r: RawReview): Review | null {
  const body = r.body?.trim();
  if (!body) return null;
  const first = r.customer?.first_name?.trim();
  const last = r.customer?.last_name?.trim();
  const productTitle = r.product?.title ?? null;
  // target_title is "Product - Variant"; keep only the variant part.
  const variant = r.target_title && productTitle && r.target_title.startsWith(`${productTitle} - `) ? r.target_title.slice(productTitle.length + 3) : null;
  return {
    id: r.id,
    author: first ? `${first}${last ? ` ${last[0].toUpperCase()}.` : ""}` : "Promix customer",
    rating: r.rating,
    title: r.title?.trim() || null,
    body,
    date: r.created_at,
    verified: r.verified_buyer,
    rewarded: r.rewarded,
    variant,
    productHandle: r.product?.remote_handle ?? null,
    productTitle,
    response: r.response?.trim() || null,
  };
}

interface Index {
  ratings: Record<string, Rating>;
  remoteIds: Record<string, string>;
}

/** Ratings for every product, keyed by Shopify handle. Two requests cover the catalog. */
const getIndex = cache(async (): Promise<Index> => {
  const index: Index = { ratings: {}, remoteIds: {} };
  let after: string | null = null;
  for (let page = 0; page < 6; page++) {
    const data: ({ products: RawProduct[]; meta?: Page }) | null = await junip(`/products?page[size]=100${after ? `&page[after]=${encodeURIComponent(after)}` : ""}`);
    if (!data?.products) break;
    for (const p of data.products) {
      if (!p.published || !p.remote_handle) continue;
      index.remoteIds[p.remote_handle] = p.remote_id;
      if (p.rating_count > 0) {
        index.ratings[p.remote_handle] = {
          average: p.rating_average,
          count: p.rating_count,
          distribution: [1, 2, 3, 4, 5].map((n) => p.rating_distribution?.[String(n)] ?? 0),
          recommendedPercent: p.recommended_percentage,
        };
      }
    }
    after = data.meta?.page?.after ?? null;
    if (!after) break;
  }
  return index;
});

export async function getRatings() {
  return (await getIndex()).ratings;
}

/** One page of reviews for a product, newest first, unfiltered. */
export async function getProductReviews(handle: string, after?: string | null): Promise<{ reviews: Review[]; next: string | null }> {
  const remoteId = (await getIndex()).remoteIds[handle];
  if (!remoteId) return { reviews: [], next: null };
  const data = await junip<{ product_reviews: RawReview[]; meta?: Page }>(
    `/product_reviews?filter[product_remote_ids]=${encodeURIComponent(remoteId)}&include=customer,product&page[size]=8&sort[field]=created_at&sort[order]=desc${after ? `&page[after]=${encodeURIComponent(after)}` : ""}`,
  );
  if (!data?.product_reviews) return { reviews: [], next: null };
  return { reviews: data.product_reviews.map(toReview).filter((r): r is Review => !!r), next: data.meta?.page?.after ?? null };
}

/**
 * Homepage selection: the most recent 5-star reviews from verified buyers,
 * one per product, long enough to say something. The section is labelled as
 * recent 5-star reviews so the filter is visible to the reader.
 */
export async function getRecentFiveStarReviews(limit = 6): Promise<Review[]> {
  const data = await junip<{ product_reviews: RawReview[] }>(`/product_reviews?filter[rating]=5&include=customer,product&page[size]=40&sort[field]=created_at&sort[order]=desc`);
  if (!data?.product_reviews) return [];
  const seen = new Set<string>();
  const out: Review[] = [];
  for (const raw of data.product_reviews) {
    const r = toReview(raw);
    if (!r || r.rating !== 5 || !r.verified || !r.productHandle || seen.has(r.productHandle)) continue;
    if (r.body.length < 70 || r.body.length > 320) continue;
    seen.add(r.productHandle);
    out.push(r);
    if (out.length >= limit) break;
  }
  return out;
}
