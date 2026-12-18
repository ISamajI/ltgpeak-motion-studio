"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Drawer } from "./drawer";
import { useStore } from "./store";
import { Purchase, Quantity } from "./purchase";
import { ProductImage } from "./product-image";
import { ArrowIcon, CheckIcon, CloseIcon, SearchIcon } from "./icons";
import { checkoutUrl, type ProductLite } from "@/lib/product";
import { CATEGORIES } from "@/lib/categories";
import { EXTERNAL, SHOP_URL, money } from "@/lib/site";
import { searchProducts } from "@/lib/search";
import { PriceLine } from "./product-card";

export function CartDrawer() {
  const { lines, subtotal, count, setQty, remove, cartOpen, setCartOpen, justAdded } = useStore();
  const url = checkoutUrl(lines);
  return (
    <Drawer open={cartOpen} onClose={() => setCartOpen(false)} title={`Your bag${count ? ` (${count})` : ""}`}>
      <AnimatePresence>
        {justAdded && (
          <motion.p role="status" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden bg-ink text-paper">
            <span className="flex items-center gap-2 px-5 py-3 text-[12px] font-medium uppercase tracking-[0.14em] md:px-7">
              <CheckIcon /> Added to your bag
            </span>
          </motion.p>
        )}
      </AnimatePresence>
      {lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-start justify-center gap-5 px-5 md:px-7">
          <p className="display text-[40px]">
            Your bag <span className="serif">is empty.</span>
          </p>
          <p className="text-stone">Start with what everyone else starts with.</p>
          <Link href="/collections/best-sellers" onClick={() => setCartOpen(false)} className="btn-dark" data-autofocus>
            Shop best sellers
          </Link>
        </div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-line overflow-y-auto px-5 md:px-7">
            <AnimatePresence initial={false}>
              {lines.map((l) => (
                <motion.li key={l.key} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.35 }} className="flex gap-4 py-5">
                  <Link href={`/products/${l.handle}`} onClick={() => setCartOpen(false)} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-sand-soft">
                    {l.image ? <Image src={l.image} alt="" fill sizes="80px" className="object-contain p-2" /> : null}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <Link href={`/products/${l.handle}`} onClick={() => setCartOpen(false)} className="text-[14px] font-semibold leading-snug hover:underline">
                        {l.title}
                      </Link>
                      <span className="shrink-0 text-[14px] font-medium tabular-nums">{l.price != null ? money(l.price * l.quantity) : "—"}</span>
                    </div>
                    {l.variantTitle && <p className="mt-0.5 text-[13px] text-stone">{l.variantTitle}</p>}
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="origin-left scale-[0.82]">
                        <Quantity value={l.quantity} onChange={(n) => setQty(l.key, n)} label={`Quantity of ${l.title}`} />
                      </div>
                      <button onClick={() => remove(l.key)} className="link text-[12px] text-stone" aria-label={`Remove ${l.title}`}>
                        Remove
                      </button>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <div className="shrink-0 border-t border-line bg-paper px-5 pb-6 pt-5 md:px-7">
            <div className="flex items-baseline justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-[0.18em]">Subtotal</span>
              <span className="text-[20px] font-semibold tabular-nums">{subtotal != null ? money(subtotal) : "—"}</span>
            </div>
            <p className="mt-1 text-[12px] text-stone">
              Shipping and taxes are calculated at checkout.{" "}
              <a href={EXTERNAL.returns} target="_blank" rel="noopener noreferrer" className="link">
                90 day guarantee — terms apply.
              </a>
            </p>
            {url ? (
              <a href={url} className="btn-dark mt-4 w-full" data-autofocus>
                Checkout <ArrowIcon />
              </a>
            ) : (
              <>
                <a href={`${SHOP_URL}/collections/all-health-products`} target="_blank" rel="noopener noreferrer" className="btn-dark mt-4 w-full" data-autofocus>
                  Continue on promixnutrition.com <ArrowIcon />
                </a>
                <p className="mt-2 text-[12px] text-stone">Preview catalog: prices and checkout connect once the live store catalog is reachable.</p>
              </>
            )}
          </div>
        </>
      )}
    </Drawer>
  );
}

export function QuickAddDrawer() {
  const { quickAdd, setQuickAdd } = useStore();
  const [image, setImage] = useState<string | undefined>();
  useEffect(() => setImage(quickAdd?.images[0]), [quickAdd]);
  return (
    <Drawer open={!!quickAdd} onClose={() => setQuickAdd(null)} title="Quick add" wide>
      {quickAdd && (
        <div className="flex-1 overflow-y-auto px-5 pb-8 pt-6 md:px-7">
          <div className="flex gap-5">
            <div className="relative h-36 w-28 shrink-0 overflow-hidden rounded-2xl bg-sand-soft">
              <div className="absolute inset-2">
                <div className="relative h-full w-full">
                  <ProductImage src={image} alt={quickAdd.title} title="" sizes="120px" />
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-[22px] font-semibold leading-tight tracking-[-0.02em]">{quickAdd.title}</h3>
              {quickAdd.tagline && <p className="mt-1 text-[14px] text-stone">{quickAdd.tagline}</p>}
              <Link href={`/products/${quickAdd.handle}`} onClick={() => setQuickAdd(null)} className="link mt-3 inline-block text-[13px]">
                Full details
              </Link>
            </div>
          </div>
          <div className="mt-7">
            <Purchase key={quickAdd.handle} product={quickAdd} onVariantImage={setImage} compact />
          </div>
        </div>
      )}
    </Drawer>
  );
}

let catalogPromise: Promise<ProductLite[]> | null = null;
/** Loads the slim catalog once, the first time something needs it. */
function useCatalog(enabled: boolean) {
  const [products, setProducts] = useState<ProductLite[] | null>(null);
  useEffect(() => {
    if (!enabled || products) return;
    catalogPromise ??= fetch("/api/catalog").then((r) => (r.ok ? r.json() : Promise.reject(new Error("catalog")))) as Promise<ProductLite[]>;
    let alive = true;
    catalogPromise.then((p) => alive && setProducts(p)).catch(() => {
      catalogPromise = null;
      if (alive) setProducts([]);
    });
    return () => {
      alive = false;
    };
  }, [enabled, products]);
  return products;
}

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore();
  const loaded = useCatalog(searchOpen);
  const products = useMemo(() => loaded ?? [], [loaded]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => setSearchOpen(false), [pathname, setSearchOpen]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearchOpen]);

  const results = useMemo(() => searchProducts(products, q, cat), [products, q, cat]);
  const suggestions = useMemo(() => products.filter((p) => p.categories.includes("best-sellers")).slice(0, 4), [products]);
  const list = q.trim() || cat !== "all" ? results : suggestions;

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div className="fixed inset-0 z-[90] overflow-y-auto bg-paper" role="dialog" aria-modal="true" aria-label="Search" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onKeyDown={(e) => e.key === "Escape" && setSearchOpen(false)}>
          <div className="wrap pb-20 pt-5">
            <div className="flex justify-end">
              <button onClick={() => setSearchOpen(false)} aria-label="Close search" className="grid h-11 w-11 place-items-center rounded-full hover:bg-sand">
                <CloseIcon />
              </button>
            </div>
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                router.push(`/search?q=${encodeURIComponent(q)}${cat !== "all" ? `&category=${cat}` : ""}`);
                setSearchOpen(false);
              }}
              className="mt-4 flex items-center gap-4 border-b border-ink pb-4"
            >
              <SearchIcon />
              <label htmlFor="overlay-search" className="sr-only">
                Search products
              </label>
              <input id="overlay-search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Promix" autoComplete="off" className="display w-full bg-transparent text-[clamp(28px,6vw,72px)] outline-none placeholder:text-ink/20" />
            </form>
            <div className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
              {CATEGORIES.map((c) => (
                <button key={c.slug} aria-pressed={cat === c.slug} onClick={() => setCat(c.slug)} className="chip shrink-0">
                  {c.slug === "all" ? "All" : c.name}
                </button>
              ))}
            </div>
            <p className="eyebrow mt-10" aria-live="polite">
              {!loaded ? "Loading" : q.trim() || cat !== "all" ? `${results.length} result${results.length === 1 ? "" : "s"}` : "Popular right now"}
            </p>
            {!loaded ? (
              <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4" role="status" aria-label="Loading products">
                {[0, 1, 2, 3].map((i) => (
                  <li key={i}>
                    <div className="skeleton aspect-[4/5] rounded-2xl" />
                    <div className="skeleton mt-3 h-4 w-3/4 rounded-full" />
                  </li>
                ))}
              </ul>
            ) : list.length === 0 ? (
              <p className="mt-6 max-w-md text-stone">
                Nothing matches &ldquo;{q}&rdquo;. Try &ldquo;whey&rdquo;, &ldquo;creatine&rdquo; or &ldquo;debloat&rdquo;, or{" "}
                <Link href="/collections/all" className="link text-ink">
                  browse everything
                </Link>
                .
              </p>
            ) : (
              <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
                {list.slice(0, 8).map((p) => (
                  <li key={p.handle}>
                    <Link href={`/products/${p.handle}`} className="group block">
                      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand-soft">
                        <div className={`absolute inset-0 transition-transform duration-700 group-hover:scale-105 ${p.images[0] ? "p-5" : ""}`}>
                          <div className="relative h-full w-full">
                            <ProductImage src={p.images[0]} alt="" title={p.title} sizes="(min-width:768px) 22vw, 45vw" />
                          </div>
                        </div>
                      </div>
                      <p className="mt-3 text-[14px] font-semibold leading-snug">{p.title}</p>
                      <p className="text-[13px] text-stone tabular-nums">
                        <PriceLine product={p} />
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CompareTray() {
  const { compare, toggleCompare } = useStore();
  const pathname = usePathname();
  const products = useCatalog(compare.length > 0) ?? [];
  const picked = compare.map((h) => products.find((p) => p.handle === h)).filter((p): p is ProductLite => !!p);
  const show = picked.length > 0 && pathname !== "/compare";
  return (
    <AnimatePresence>
      {show && (
        <motion.aside aria-label="Compare products" initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 90, opacity: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="on-dark fixed inset-x-3 bottom-3 z-[60] mx-auto flex max-w-xl items-center gap-3 rounded-full bg-ink py-2 pl-3 pr-2 text-paper shadow-2xl">
          <ul className="flex -space-x-2">
            {picked.map((p) => (
              <li key={p.handle}>
                <button onClick={() => toggleCompare(p.handle)} aria-label={`Remove ${p.title} from comparison`} className="relative block h-10 w-10 overflow-hidden rounded-full border-2 border-ink bg-sand-soft">
                  {p.images[0] ? <Image src={p.images[0]} alt="" fill sizes="40px" className="object-contain p-1" /> : <span className="text-[10px] font-bold text-ink">{p.title[0]}</span>}
                </button>
              </li>
            ))}
          </ul>
          <span className="flex-1 truncate text-[12px] uppercase tracking-[0.14em]">{picked.length} of 3 selected</span>
          <Link href="/compare" className="btn-light h-10 px-5 text-[11px]">
            Compare
          </Link>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
