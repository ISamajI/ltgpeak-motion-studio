import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/categories";
import { getCatalog } from "@/lib/shopify";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products } = await getCatalog();
  const pages = ["", "/about", "/standards", "/testing", "/finder", "/protein-calculator", "/compare"];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...CATEGORIES.map((c) => ({ url: `${SITE_URL}/collections/${c.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: `${SITE_URL}/products/${p.handle}`, changeFrequency: "daily" as const, priority: 0.9 })),
  ];
}
