"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { ProductCard } from "./product-card";
import { Rail } from "./carousel";
import { ArrowIcon } from "./icons";
import { INTERESTS, productsForInterest, type InterestId } from "@/lib/categories";
import type { ProductLite } from "@/lib/product";
import { HERO_IMAGE } from "@/lib/site";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const rise = (delay: number) => ({ initial: reduce ? false : { y: "105%" }, animate: { y: 0 }, transition: { duration: 1.1, ease: EASE, delay } }) as const;

  return (
    <section ref={ref} className="on-dark relative flex h-[100svh] min-h-[620px] items-end overflow-hidden bg-ink text-paper">
      <motion.div style={{ y }} className="absolute inset-0">
        <Image src={HERO_IMAGE} alt="Promix Debloat stick packs" fill priority sizes="100vw" className="kenburns object-cover object-[70%_center] md:object-center" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-ink/35" aria-hidden />
      <motion.div style={{ opacity: fade }} className="wrap relative pb-10 md:pb-16">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 1 }} className="mb-5 text-[11px] font-medium uppercase tracking-[0.28em] text-paper/80">
          No Artificial Anything™
        </motion.p>
        <h1 className="display text-[clamp(46px,10.4vw,176px)]">
          <span className="block overflow-hidden pb-[0.06em]">
            <motion.span className="block" {...rise(0.25)}>
              Nothing extra.
            </motion.span>
          </span>
          <span className="block overflow-hidden pb-[0.06em]">
            <motion.span className="block" {...rise(0.37)}>
              Everything <span className="serif">essential.</span>
            </motion.span>
          </span>
        </h1>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.9, ease: EASE }} className="mt-8 flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-[16px] leading-relaxed text-paper/85 md:text-[18px]">Thoughtfully formulated nutrition. Purposeful ingredients. Nothing artificial.</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/collections/best-sellers" className="btn-light">
              Shop best sellers
            </Link>
            <Link href="/about" className="btn-line-light">
              Explore Promix
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

export function ProductTabs({ tabs }: { tabs: { id: string; label: string; note: string; href: string; products: ProductLite[] }[] }) {
  const live = tabs.filter((t) => t.products.length);
  const [active, setActive] = useState(live[0]?.id);
  const tab = live.find((t) => t.id === active) ?? live[0];
  if (!tab) return null;
  return (
    <div>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div role="tablist" aria-label="Featured products" className="flex gap-6 md:gap-10">
          {live.map((t) => (
            <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={t.id === tab.id} aria-controls={`panel-${t.id}`} onClick={() => setActive(t.id)} className={`display relative pb-2 text-[clamp(30px,5.6vw,84px)] transition-colors duration-500 ${t.id === tab.id ? "text-ink" : "text-ink/20 hover:text-ink/50"}`}>
              {t.label}
              {t.id === tab.id && <motion.span layoutId="tab-line" className="absolute inset-x-0 bottom-0 h-[3px] bg-ink" />}
            </button>
          ))}
        </div>
        <Link href={tab.href} className="link inline-flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.14em]">
          Shop all <ArrowIcon />
        </Link>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab.id} role="tabpanel" id={`panel-${tab.id}`} aria-labelledby={`tab-${tab.id}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: EASE }}>
          <p className="serif mb-8 text-[22px] text-stone">{tab.note}</p>
          <Rail label={tab.label}>
            {tab.products.map((p, i) => (
              <li key={p.handle} className="w-[76vw] shrink-0 snap-start sm:w-[44vw] lg:w-[calc((100%-72px)/4)]">
                <ProductCard product={p} priority={i < 2} />
              </li>
            ))}
          </Rail>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function InterestFinder({ products }: { products: ProductLite[] }) {
  const [id, setId] = useState<InterestId>("protein");
  const interest = INTERESTS.find((i) => i.id === id)!;
  const matches = productsForInterest(products as never, id).slice(0, 4) as unknown as ProductLite[];
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-4">
        <p className="eyebrow mb-5">What are you here for?</p>
        <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-0">
          {INTERESTS.map((i) => (
            <li key={i.id}>
              <button aria-pressed={i.id === id} onClick={() => setId(i.id)} className={`display rounded-full border px-4 py-2 text-[15px] transition-colors lg:rounded-none lg:border-0 lg:border-b lg:border-line lg:px-0 lg:py-4 lg:text-left lg:text-[34px] ${i.id === id ? "border-ink bg-ink text-paper lg:bg-transparent lg:text-ink" : "border-ink/20 lg:text-ink/25 lg:hover:text-ink/60"} lg:w-full`}>
                {i.label}
              </button>
            </li>
          ))}
        </ul>
        <Link href={`/finder?interest=${id}`} className="btn-dark mt-8">
          Take the full finder
        </Link>
      </div>
      <div className="lg:col-span-8" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div key={id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}>
            <p className="serif mb-6 text-[24px] text-stone">{interest.line}</p>
            {matches.length ? (
              <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-5">
                {matches.map((p) => (
                  <li key={p.handle}>
                    <ProductCard product={p} sizes="(min-width:1024px) 16vw, 45vw" />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-stone">
                Nothing in the loaded catalog matches yet.{" "}
                <Link className="link text-ink" href="/collections/all">
                  Browse everything
                </Link>
                .
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
