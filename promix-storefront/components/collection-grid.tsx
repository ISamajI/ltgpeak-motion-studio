"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ProductCard } from "./product-card";
import { priceRange, type ProductLite } from "@/lib/product";

const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "az", label: "Name A–Z" },
  { id: "low", label: "Price: low to high" },
  { id: "high", label: "Price: high to low" },
] as const;

export function CollectionGrid({ products }: { products: ProductLite[] }) {
  const [sort, setSort] = useState<(typeof SORTS)[number]["id"]>("featured");
  const [onlyNew, setOnlyNew] = useState(false);
  const hasPrices = products.some((p) => priceRange(p as never));
  const hasNew = products.some((p) => p.isNew);
  const list = useMemo(() => {
    const out = products.filter((p) => !onlyNew || p.isNew);
    const price = (p: ProductLite) => priceRange(p as never)?.min ?? Number.POSITIVE_INFINITY;
    if (sort === "az") return [...out].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "low") return [...out].sort((a, b) => price(a) - price(b));
    if (sort === "high") return [...out].sort((a, b) => (priceRange(b as never)?.max ?? -1) - (priceRange(a as never)?.max ?? -1));
    return out;
  }, [products, sort, onlyNew]);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
        <p className="text-[13px] text-stone" aria-live="polite">
          {list.length} product{list.length === 1 ? "" : "s"}
        </p>
        <div className="flex items-center gap-3">
          {hasNew && (
            <button className="chip h-9 text-[12px]" aria-pressed={onlyNew} onClick={() => setOnlyNew((v) => !v)}>
              New arrivals
            </button>
          )}
          <label className="flex items-center gap-2 text-[13px]">
            <span className="text-stone">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="h-9 rounded-full border border-ink/20 bg-transparent px-3 text-[13px] font-medium">
              {SORTS.filter((s) => hasPrices || (s.id !== "low" && s.id !== "high")).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-14 xl:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p, i) => (
            <motion.li key={p.handle} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.03 }}>
              <ProductCard product={p} priority={i < 4} sizes="(min-width:1280px) 22vw, (min-width:768px) 30vw, 46vw" />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {list.length === 0 && <p className="py-16 text-stone">No products match that filter.</p>}
    </>
  );
}
