import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { CATEGORIES } from "@/lib/categories";
import { getCatalog, getCategoryProducts } from "@/lib/shopify";
import { lite } from "@/lib/product";
import { searchProducts } from "@/lib/search";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const { q = "", category = "all" } = await searchParams;
  const [{ products }, best] = await Promise.all([getCatalog(), getCategoryProducts("best-sellers")]);
  const results = searchProducts(products.map(lite), q, category);
  const href = (cat: string) => `/search?q=${encodeURIComponent(q)}${cat !== "all" ? `&category=${cat}` : ""}`;
  return (
    <div className="wrap pb-24 pt-28 md:pt-36">
      <p className="eyebrow mb-4">Search</p>
      <form role="search" action="/search" className="border-b border-ink pb-4">
        <label htmlFor="q" className="sr-only">Search products</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search Promix" autoComplete="off" className="display w-full bg-transparent text-[clamp(32px,7vw,96px)] outline-none placeholder:text-ink/20" />
        {category !== "all" && <input type="hidden" name="category" value={category} />}
      </form>
      <nav aria-label="Filter by category" className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
        {CATEGORIES.map((c) => (
          <Link key={c.slug} href={href(c.slug)} aria-current={category === c.slug ? "true" : undefined} className={`chip shrink-0 ${category === c.slug ? "border-ink bg-ink text-paper" : ""}`}>
            {c.slug === "all" ? "All" : c.name}
          </Link>
        ))}
      </nav>
      <p className="mt-10 text-[13px] text-stone" aria-live="polite">
        {results.length} result{results.length === 1 ? "" : "s"}
        {q ? <> for &ldquo;{q}&rdquo;</> : null}
      </p>
      {results.length ? (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
          {results.map((p, i) => (
            <li key={p.handle}>
              <ProductCard product={p} priority={i < 4} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8">
          <p className="max-w-md text-charcoal">Nothing matched. Try a product name like &ldquo;whey&rdquo; or &ldquo;creatine&rdquo;, or start with what most people buy:</p>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {best.slice(0, 4).map((p) => (
              <li key={p.handle}>
                <ProductCard product={lite(p)} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
