"use client";
import Link from "next/link";
import { useStore } from "./store";
import { ProductImage } from "./product-image";
import { PriceLine } from "./product-card";
import { CloseIcon } from "./icons";
import { RatingInline } from "./reviews";
import { CATEGORIES } from "@/lib/categories";
import type { ProductLite } from "@/lib/product";

export function CompareTable({ products }: { products: ProductLite[] }) {
  const { compare, toggleCompare, compareFull, setQuickAdd } = useStore();
  const picked = compare.map((h) => products.find((p) => p.handle === h)).filter((p): p is ProductLite => !!p);
  const rest = products.filter((p) => !compare.includes(p.handle));
  const catName = (p: ProductLite) => p.categories.filter((c) => c !== "best-sellers").map((c) => CATEGORIES.find((x) => x.slug === c)?.name).filter(Boolean).join(", ") || "—";
  const opt = (p: ProductLite, re: RegExp) => p.options.find((o) => re.test(o.name))?.values;

  const rows: { label: string; cell: (p: ProductLite) => React.ReactNode }[] = [
    { label: "Best for", cell: (p) => p.tagline ?? "—" },
    { label: "Category", cell: catName },
    { label: "Price", cell: (p) => <PriceLine product={p} /> },
    { label: "Rating", cell: (p) => (p.rating ? <RatingInline rating={p.rating} /> : "—") },
    { label: "Flavors", cell: (p) => opt(p, /flavou?r/i)?.join(", ") ?? (p.source === "seed" ? "See product page" : "Single flavor") },
    { label: "Sizes", cell: (p) => opt(p, /size|serving|count|pack/i)?.join(", ") ?? (p.source === "seed" ? "See product page" : "One size") },
    { label: "Best seller", cell: (p) => (p.categories.includes("best-sellers") ? "Yes" : "—") },
    { label: "Standards", cell: () => "No Artificial Anything. Third-party tested." },
  ];

  return (
    <div>
      {picked.length === 0 ? (
        <p className="max-w-lg text-[17px] text-charcoal">Pick up to three products below to line them up side by side.</p>
      ) : (
        <div className="no-scrollbar -mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
          <table className="w-full min-w-[620px] border-collapse text-left text-[14px]">
            <caption className="sr-only">Product comparison</caption>
            <thead>
              <tr>
                <td className="w-32" />
                {picked.map((p) => (
                  <th key={p.handle} scope="col" className="w-[30%] p-3 align-top font-normal">
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-sand-soft">
                      <div className={`absolute inset-0 ${p.images[0] ? "p-6" : ""}`}>
                        <div className="relative h-full w-full">
                          <ProductImage src={p.images[0]} alt="" title={p.title} sizes="300px" />
                        </div>
                      </div>
                      <button onClick={() => toggleCompare(p.handle)} aria-label={`Remove ${p.title}`} className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-paper hover:bg-sand">
                        <CloseIcon />
                      </button>
                    </div>
                    <Link href={`/products/${p.handle}`} className="mt-3 block text-[15px] font-semibold leading-snug hover:underline">
                      {p.title}
                    </Link>
                    <button onClick={() => setQuickAdd(p)} className="btn-dark mt-3 h-10 w-full px-3 text-[11px]">
                      Quick add
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-t border-line">
                  <th scope="row" className="py-4 pr-3 align-top text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">
                    {r.label}
                  </th>
                  {picked.map((p) => (
                    <td key={p.handle} className="px-3 py-4 align-top leading-snug">
                      {r.cell(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="display mb-6 mt-16 text-[28px]">{compareFull ? "Comparison is full" : "Add a product"}</h2>
      <ul className="flex flex-wrap gap-2">
        {rest.map((p) => (
          <li key={p.handle}>
            <button className="chip" disabled={compareFull} onClick={() => toggleCompare(p.handle)}>
              + {p.title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
