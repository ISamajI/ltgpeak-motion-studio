"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { ProductCard } from "./product-card";
import { ArrowIcon } from "./icons";
import { INTERESTS, productsForInterest, type InterestId } from "@/lib/categories";
import type { ProductLite } from "@/lib/product";

const SWEET = [
  { id: "any", label: "No preference", line: "Show me everything that fits." },
  { id: "flavored", label: "Flavored", line: "Chocolate, banana cream, berry, watermelon…" },
  { id: "plain", label: "Unflavored", line: "Nothing added. Mix it into anything." },
] as const;
type Sweet = (typeof SWEET)[number]["id"];
const PLAIN = /unflavored|one ingredient|^non-gmo creatine$|^creatine$|collagen peptides$|^vegan protein$/i;

export function FinderQuiz({ products, initial }: { products: ProductLite[]; initial?: InterestId }) {
  const [step, setStep] = useState(initial ? 1 : 0);
  const [interest, setInterest] = useState<InterestId | null>(initial ?? null);
  const [sweet, setSweet] = useState<Sweet | null>(null);

  const results = useMemo(() => {
    if (!interest) return [];
    const pool = productsForInterest(products as never, interest) as unknown as ProductLite[];
    const filtered = sweet === "plain" ? pool.filter((p) => PLAIN.test(p.title)) : sweet === "flavored" ? pool.filter((p) => !PLAIN.test(p.title)) : pool;
    return { exact: filtered, fallback: filtered.length ? [] : pool };
  }, [products, interest, sweet]) as { exact: ProductLite[]; fallback: ProductLite[] } | never[];

  const r = Array.isArray(results) ? { exact: [], fallback: [] } : results;
  const steps = ["Interest", "Flavor", "Your picks"];

  return (
    <div>
      <ol className="mb-10 flex gap-2" aria-label="Progress">
        {steps.map((s, i) => (
          <li key={s} className="flex-1" aria-current={i === step ? "step" : undefined}>
            <div className="h-[3px] overflow-hidden rounded-full bg-ink/10">
              <motion.div className="h-full bg-ink" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} />
            </div>
            <p className={`mt-2 text-[11px] uppercase tracking-[0.18em] ${i <= step ? "text-ink" : "text-stone"}`}>
              {String(i + 1).padStart(2, "0")} {s}
            </p>
          </li>
        ))}
      </ol>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
          {step === 0 && (
            <fieldset>
              <legend className="display mb-8 text-[clamp(32px,5vw,72px)]">
                What are you <span className="serif">here for?</span>
              </legend>
              <div className="grid gap-3 md:grid-cols-5">
                {INTERESTS.map((i) => (
                  <button key={i.id} onClick={() => { setInterest(i.id); setStep(1); }} className="group flex min-h-[120px] flex-col justify-between rounded-3xl bg-sand-soft p-6 text-left transition-colors duration-300 hover:bg-ink hover:text-paper md:min-h-[240px]">
                    <span className="display text-[24px]">{i.label}</span>
                    <span className="text-[13px] leading-snug opacity-70">{i.line}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          {step === 1 && (
            <fieldset>
              <legend className="display mb-8 text-[clamp(32px,5vw,72px)]">
                Flavored, or <span className="serif">nothing added?</span>
              </legend>
              <div className="grid gap-3 md:grid-cols-3">
                {SWEET.map((s) => (
                  <button key={s.id} onClick={() => { setSweet(s.id); setStep(2); }} className="flex min-h-[120px] flex-col justify-between rounded-3xl bg-sand-soft p-6 text-left transition-colors duration-300 hover:bg-ink hover:text-paper md:min-h-[200px]">
                    <span className="display text-[24px]">{s.label}</span>
                    <span className="text-[13px] leading-snug opacity-70">{s.line}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          {step === 2 && (
            <div aria-live="polite">
              <h2 className="display mb-3 text-[clamp(32px,5vw,72px)]">
                Start <span className="serif">here.</span>
              </h2>
              <p className="mb-10 max-w-xl text-[15px] text-stone">
                {r.exact.length ? `${r.exact.length} product${r.exact.length === 1 ? "" : "s"} matched what you chose.` : "Nothing matched both answers in the loaded catalog, so here is everything for that interest."} This is a browsing guide, not medical or dietary advice.
              </p>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
                {(r.exact.length ? r.exact : r.fallback).slice(0, 8).map((p) => (
                  <li key={p.handle}>
                    <ProductCard product={p} />
                  </li>
                ))}
              </ul>
              {!r.exact.length && !r.fallback.length && (
                <Link href="/collections/all" className="btn-dark">
                  Browse everything <ArrowIcon />
                </Link>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {step > 0 && (
        <div className="mt-12 flex gap-3">
          <button className="btn-line" onClick={() => setStep(step - 1)}>
            Back
          </button>
          {step === 2 && (
            <button className="btn-line" onClick={() => { setInterest(null); setSweet(null); setStep(0); }}>
              Start over
            </button>
          )}
        </div>
      )}
    </div>
  );
}
