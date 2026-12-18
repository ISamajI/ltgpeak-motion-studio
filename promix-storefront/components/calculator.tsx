"use client";
import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { EXTERNAL } from "@/lib/site";

// Daily protein ranges in grams per kilogram of body weight. These are the
// commonly cited sports-nutrition ranges (0.8 g/kg is the adult RDA; 1.4–2.0
// g/kg is the ISSN range for most exercising people). General estimate only.
const GOALS = [
  { id: "general", label: "General health", line: "Mostly everyday movement", min: 0.8, max: 1.2 },
  { id: "active", label: "Regularly active", line: "Training a few times a week", min: 1.2, max: 1.6 },
  { id: "muscle", label: "Build or keep muscle", line: "Consistent resistance training", min: 1.6, max: 2.2 },
] as const;

export function Calculator() {
  const [unit, setUnit] = useState<"lb" | "kg">("lb");
  const [weight, setWeight] = useState(160);
  const [goal, setGoal] = useState<(typeof GOALS)[number]["id"]>("active");
  const [meals, setMeals] = useState(4);
  const g = GOALS.find((x) => x.id === goal)!;
  const kg = unit === "lb" ? weight / 2.2046 : weight;
  const valid = kg >= 30 && kg <= 250;
  const low = Math.round(kg * g.min);
  const high = Math.round(kg * g.max);
  const limits = unit === "lb" ? { min: 70, max: 400 } : { min: 30, max: 180 };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <form className="space-y-10 lg:col-span-6" onSubmit={(e) => e.preventDefault()}>
        <fieldset>
          <legend className="eyebrow mb-4 flex w-full items-center justify-between">
            <span>Body weight</span>
            <span className="inline-flex rounded-full border border-ink/20 p-0.5">
              {(["lb", "kg"] as const).map((u) => (
                <button key={u} type="button" aria-pressed={unit === u} onClick={() => { if (u !== unit) { setWeight(Math.round(u === "kg" ? weight / 2.2046 : weight * 2.2046)); setUnit(u); } }} className="h-7 rounded-full px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink aria-pressed:bg-ink aria-pressed:text-paper">
                  {u}
                </button>
              ))}
            </span>
          </legend>
          <div className="flex items-baseline gap-3">
            <label htmlFor="weight" className="sr-only">Body weight in {unit}</label>
            <input id="weight" type="number" inputMode="numeric" min={limits.min} max={limits.max} value={Number.isNaN(weight) ? "" : weight} onChange={(e) => setWeight(e.target.valueAsNumber)} className="display w-[3.2ch] border-b border-ink/30 bg-transparent text-[clamp(64px,10vw,128px)] outline-none focus:border-ink [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
            <span className="serif text-[32px] text-stone">{unit}</span>
          </div>
          <input type="range" aria-label={`Body weight in ${unit}`} min={limits.min} max={limits.max} value={Number.isNaN(weight) ? limits.min : weight} onChange={(e) => setWeight(e.target.valueAsNumber)} className="mt-6 w-full accent-ink" />
        </fieldset>
        <fieldset>
          <legend className="eyebrow mb-4">Activity</legend>
          <div className="grid gap-2">
            {GOALS.map((x) => (
              <button key={x.id} type="button" aria-pressed={goal === x.id} onClick={() => setGoal(x.id)} className="flex items-center justify-between rounded-2xl border border-ink/15 px-5 py-4 text-left transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper">
                <span>
                  <span className="block text-[15px] font-semibold">{x.label}</span>
                  <span className="block text-[13px] opacity-60">{x.line}</span>
                </span>
                <span className="text-[12px] tabular-nums opacity-60">{x.min}–{x.max} g/kg</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="eyebrow mb-4">Meals per day</legend>
          <div className="flex gap-2">
            {[3, 4, 5].map((n) => (
              <button key={n} type="button" aria-pressed={meals === n} onClick={() => setMeals(n)} className="chip w-14 justify-center">
                {n}
              </button>
            ))}
          </div>
        </fieldset>
      </form>

      <div className="lg:col-span-6">
        <div className="on-dark rounded-3xl bg-ink p-7 text-paper md:p-10 lg:sticky lg:top-28" aria-live="polite">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-paper/50">Estimated daily protein</p>
          {valid ? (
            <>
              <motion.p key={`${low}-${high}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="display mt-4 text-[clamp(56px,9vw,128px)] tabular-nums">
                {low}–{high}
                <span className="serif ml-2 text-[0.35em] text-paper/60">g</span>
              </motion.p>
              <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-paper/15 pt-6 text-[14px]">
                <div>
                  <dt className="text-paper/50">Per meal, across {meals}</dt>
                  <dd className="mt-1 text-[22px] font-semibold tabular-nums">{Math.round(low / meals)}–{Math.round(high / meals)} g</dd>
                </div>
                <div>
                  <dt className="text-paper/50">Range used</dt>
                  <dd className="mt-1 text-[22px] font-semibold tabular-nums">{g.min}–{g.max} g/kg</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="mt-6 text-[17px] text-paper/70">Enter a body weight to see an estimate.</p>
          )}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/collections/protein" className="btn-light">
              Shop protein
            </Link>
            <a href={`${EXTERNAL.learn}`} target="_blank" rel="noopener noreferrer" className="btn-line-light">
              Learn more
            </a>
          </div>
          <p className="mt-6 text-[12px] leading-relaxed text-paper/45">A general estimate from commonly cited ranges for healthy adults, counted from all food. It is not medical or dietary advice and is not a substitute for a registered dietitian or your doctor, especially if you are pregnant, nursing or have a kidney or other medical condition.</p>
        </div>
      </div>
    </div>
  );
}
