"use client";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useStore } from "./store";
import { Drawer } from "./drawer";
import { ProductImage } from "./product-image";
import { ArrowIcon, BagIcon, MenuIcon, SearchIcon, UserIcon } from "./icons";
import { CATEGORIES } from "@/lib/categories";
import { EXTERNAL } from "@/lib/site";
import type { ProductLite } from "@/lib/product";

const SHOP_CATS = CATEGORIES.filter((c) => c.slug !== "all");

const NAV: { label: string; href: string; mega?: boolean; external?: boolean }[] = [
  { label: "Shop", href: "/collections/all", mega: true },
  { label: "Best Sellers", href: "/collections/best-sellers" },
  { label: "Protein", href: "/collections/protein" },
  { label: "Creatine", href: "/collections/creatine" },
  { label: "Learn", href: EXTERNAL.learn, external: true },
  { label: "About", href: "/about" },
];

export function Header({ featured, seed }: { featured: ProductLite[]; seed: boolean }) {
  const { count, setCartOpen, setSearchOpen } = useStore();
  const pathname = usePathname();
  const home = pathname === "/";
  const [mega, setMega] = useState(false);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 400 && y > prev && !mega);
  });
  useEffect(() => {
    setMega(false);
    setMenu(false);
  }, [pathname]);

  const overHero = home && !scrolled && !mega;
  const tone = overHero ? "text-paper on-dark" : "text-ink";

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        Skip to content
      </a>
      <motion.header animate={{ y: hidden ? "-100%" : 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${tone} ${overHero ? "bg-transparent" : "bg-paper/90 backdrop-blur-md"} ${scrolled && !mega ? "border-b border-line" : "border-b border-transparent"}`} onMouseLeave={() => setMega(false)}>
        {seed && !overHero && (
          <p className="bg-ink px-4 py-1.5 text-center text-[11px] tracking-[0.06em] text-paper">Development preview — verified seed catalog. Live prices and checkout load from the Shopify store when it is reachable.</p>
        )}
        <div className="wrap flex h-16 items-center justify-between md:h-[72px]">
          <div className="flex items-center gap-2 lg:hidden">
            <button onClick={() => setMenu(true)} aria-label="Open menu" aria-expanded={menu} className="-ml-2 grid h-11 w-11 place-items-center">
              <MenuIcon />
            </button>
          </div>
          <Link href="/" aria-label="Promix — home" className="display absolute left-1/2 -translate-x-1/2 text-[24px] tracking-[-0.05em] lg:static lg:translate-x-0">
            Promix
          </Link>
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-8 text-[12px] font-medium uppercase tracking-[0.16em]">
              {NAV.map((item) => (
                <li key={item.label} onMouseEnter={() => setMega(!!item.mega)}>
                  {item.external ? (
                    <a href={item.href} target="_blank" rel="noopener noreferrer" className="group relative py-2">
                      {item.label}
                      <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-current transition-transform duration-300 group-hover:scale-x-100" />
                    </a>
                  ) : (
                    <Link href={item.href} className="group relative py-2" aria-current={pathname === item.href ? "page" : undefined} aria-expanded={item.mega ? mega : undefined} onFocus={() => setMega(!!item.mega)}>
                      {item.label}
                      <span className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-current transition-transform duration-300 group-hover:scale-x-100 ${pathname === item.href ? "scale-x-100" : "scale-x-0"}`} />
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center">
            <button onClick={() => setSearchOpen(true)} aria-label="Search" className="grid h-11 w-11 place-items-center">
              <SearchIcon />
            </button>
            <a href={EXTERNAL.account} aria-label="Account" className="hidden h-11 w-11 place-items-center md:grid">
              <UserIcon />
            </a>
            <button onClick={() => setCartOpen(true)} aria-label={`Open bag, ${count} item${count === 1 ? "" : "s"}`} className="relative -mr-2 grid h-11 w-11 place-items-center">
              <BagIcon />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span key={count} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} className={`absolute right-1 top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[10px] font-bold ${overHero ? "bg-paper text-ink" : "bg-ink text-paper"}`}>
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mega && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="hidden overflow-hidden border-t border-line lg:block">
              <div className="wrap grid grid-cols-12 gap-10 py-10">
                <div className="col-span-4">
                  <p className="eyebrow mb-5">Shop by category</p>
                  <ul className="space-y-1">
                    {SHOP_CATS.map((c) => (
                      <li key={c.slug}>
                        <Link href={`/collections/${c.slug}`} className="display group flex items-center gap-3 text-[30px] text-ink/45 transition-colors hover:text-ink focus-visible:text-ink">
                          {c.name}
                          <ArrowIcon className="-translate-x-2 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="col-span-6">
                  <p className="eyebrow mb-5">Everyone&rsquo;s favorites</p>
                  <ul className="grid grid-cols-4 gap-4">
                    {featured.slice(0, 4).map((p) => (
                      <li key={p.handle}>
                        <Link href={`/products/${p.handle}`} className="group block">
                          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-sand-soft">
                            <div className="absolute inset-0 p-4 transition-transform duration-700 group-hover:scale-105">
                              <div className="relative h-full w-full">
                                <ProductImage src={p.images[0]} alt="" title={p.title} sizes="180px" />
                              </div>
                            </div>
                          </div>
                          <p className="mt-3 text-[13px] font-semibold leading-snug">{p.title}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="col-span-2">
                  <p className="eyebrow mb-5">Tools</p>
                  <ul className="space-y-3 text-[14px] font-medium">
                    <li><Link className="link" href="/finder">Product finder</Link></li>
                    <li><Link className="link" href="/protein-calculator">Protein calculator</Link></li>
                    <li><Link className="link" href="/compare">Compare products</Link></li>
                    <li><Link className="link" href="/standards">Our standards</Link></li>
                    <li><Link className="link" href="/testing">Third-party testing</Link></li>
                  </ul>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <Drawer open={menu} onClose={() => setMenu(false)} title="Menu" side="left">
        <nav aria-label="Mobile" className="flex flex-1 flex-col overflow-y-auto px-5 pb-8 pt-6">
          <ul>
            {SHOP_CATS.map((c, i) => (
              <motion.li key={c.slug} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.04, duration: 0.5 }}>
                <Link href={`/collections/${c.slug}`} className="display flex items-center justify-between border-b border-line py-3.5 text-[26px]" {...(i === 0 ? { "data-autofocus": true } : {})}>
                  {c.name} <ArrowIcon />
                </Link>
              </motion.li>
            ))}
          </ul>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-3 text-[14px] font-medium">
            <li><Link href="/collections/all">Shop all</Link></li>
            <li><Link href="/finder">Product finder</Link></li>
            <li><Link href="/protein-calculator">Protein calculator</Link></li>
            <li><Link href="/compare">Compare</Link></li>
            <li><Link href="/about">About Promix</Link></li>
            <li><Link href="/standards">Our standards</Link></li>
            <li><Link href="/testing">Third-party testing</Link></li>
            <li><a href={EXTERNAL.learn} target="_blank" rel="noopener noreferrer">Learn</a></li>
            <li><a href={EXTERNAL.account}>Account</a></li>
            <li><a href={EXTERNAL.contact} target="_blank" rel="noopener noreferrer">Contact</a></li>
          </ul>
          <p className="mt-auto pt-10 text-[12px] uppercase tracking-[0.18em] text-stone">No Artificial Anything™</p>
        </nav>
      </Drawer>
    </>
  );
}
