import type { ProductLite } from "./product";

/** Token search over title, tagline, type and flavors, ranked by where it hits. */
export function searchProducts(products: ProductLite[], query: string, category = "all") {
  const pool = category === "all" ? products : products.filter((p) => p.categories.includes(category as never));
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return pool;
  return pool
    .map((p) => {
      const title = p.title.toLowerCase();
      const rest = `${p.tagline ?? ""} ${p.productType ?? ""} ${p.options.flatMap((o) => o.values).join(" ")} ${p.categories.join(" ")} ${p.tags.join(" ")}`.toLowerCase();
      let score = 0;
      for (const t of tokens) {
        if (title.startsWith(t)) score += 6;
        else if (title.includes(t)) score += 4;
        else if (rest.includes(t)) score += 1;
        else return { p, score: -1 };
      }
      return { p, score };
    })
    .filter((r) => r.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.p);
}
