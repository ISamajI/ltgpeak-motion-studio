import Image from "next/image";
import Link from "next/link";
import { Counter, ParallaxReveal, Reveal, RiseLines } from "./motion";
import { NewsletterForm } from "./newsletter";
import { ArrowIcon } from "./icons";
import { ProductImage } from "./product-image";
import { EXTERNAL, NO_LIST } from "@/lib/site";
import type { Review } from "@/lib/reviews";
import { ReviewCard } from "./reviews";

export function Marquee({ dark }: { dark?: boolean }) {
  const row = (
    <span className="flex shrink-0 items-center">
      {NO_LIST.map((t) => (
        <span key={t} className="flex items-center">
          <span className="px-6 md:px-10">{t}</span>
          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-40" />
        </span>
      ))}
    </span>
  );
  return (
    <div className={`overflow-hidden border-y py-5 ${dark ? "border-paper/15 bg-ink text-paper" : "border-line bg-sand text-ink"}`}>
      <p className="sr-only">{NO_LIST.join(". ")}.</p>
      <div aria-hidden className="marquee display flex w-max text-[clamp(18px,2.4vw,32px)]">
        {row}
        {row}
      </div>
    </div>
  );
}

const TRUST = [
  { k: "customers", big: <><Counter to={275000} suffix="+" /></>, label: "Happy customers" },
  { k: "none", big: "0", label: "Artificial anything. No GMOs, gums, soy or fillers" },
  { k: "tested", big: "Every", label: "Product third-party tested by an independent lab" },
  { k: "since", big: "2011", label: "Founded by a registered dietitian" },
];

export function Trust() {
  return (
    <section aria-label="Promix at a glance" className="border-b border-line">
      <ul className="wrap grid grid-cols-2 lg:grid-cols-4">
        {TRUST.map((t, i) => (
          <li key={t.k} className={`border-line py-9 md:py-14 ${i % 2 ? "border-l pl-5 md:pl-10" : "pr-5"} ${i > 1 ? "border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:pl-10" : ""}`}>
            <Reveal delay={i * 0.08}>
              <p className="display text-[clamp(38px,5.4vw,88px)]">{t.big}</p>
              <p className="mt-3 max-w-[22ch] text-[13px] leading-snug text-stone md:text-[14px]">{t.label}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

export interface CategoryTile {
  slug: string;
  name: string;
  blurb: string;
  image?: string;
  count: number;
}

export function Categories({ tiles }: { tiles: CategoryTile[] }) {
  return (
    <section className="wrap py-20 md:py-32" aria-labelledby="cat-h">
      <div className="mb-10 flex items-end justify-between gap-6 md:mb-14">
        <RiseLines as="h2" className="display text-[clamp(40px,7vw,112px)]" lines={[<>Shop by</>, <span key="b" className="serif" id="cat-h">category.</span>]} />
        <Link href="/collections/all" className="link hidden items-center gap-2 text-[13px] font-medium uppercase tracking-[0.14em] md:inline-flex">
          Shop all <ArrowIcon />
        </Link>
      </div>
      <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-12 md:gap-5 md:overflow-visible md:px-0">
        {tiles.map((t, i) => {
          const span = i === 0 ? "md:col-span-6 md:row-span-2" : i < 3 ? "md:col-span-3" : i < 5 ? "md:col-span-3" : "md:col-span-6";
          return (
            <li key={t.slug} className={`w-[72vw] shrink-0 snap-start md:w-auto ${span}`}>
              <Reveal delay={(i % 4) * 0.06} className="h-full">
                <Link href={`/collections/${t.slug}`} className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl bg-sand-soft p-6 transition-colors duration-500 hover:bg-sand md:p-8 ${i === 0 ? "aspect-[4/5] md:aspect-auto md:min-h-[640px]" : i >= 5 ? "aspect-[4/5] md:aspect-auto md:min-h-[300px]" : "aspect-[4/5] md:aspect-auto md:min-h-[310px]"}`}>
                  <div className="relative z-10 flex items-start justify-between">
                    <div>
                      <h3 className={`display ${i === 0 ? "text-[clamp(34px,4.6vw,72px)]" : "text-[clamp(24px,2.2vw,34px)]"}`}>{t.name}</h3>
                      <p className="mt-2 max-w-[26ch] text-[13px] leading-snug text-stone">{t.blurb}</p>
                    </div>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/20 transition-all duration-500 group-hover:rotate-[-45deg] group-hover:bg-ink group-hover:text-paper">
                      <ArrowIcon />
                    </span>
                  </div>
                  {t.image && (
                    <div className={`pointer-events-none absolute transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:scale-110 group-hover:-rotate-3 ${i === 0 ? "inset-x-[12%] bottom-[4%] top-[30%]" : i >= 5 ? "bottom-[6%] right-[4%] top-[18%] w-[42%]" : "inset-x-[18%] bottom-[5%] top-[42%]"}`}>
                      <Image src={t.image} alt="" fill sizes={i === 0 ? "(min-width:768px) 45vw, 70vw" : "(min-width:768px) 22vw, 60vw"} className="object-contain object-bottom" />
                    </div>
                  )}
                  <p className="relative z-10 text-[11px] font-medium uppercase tracking-[0.2em] text-ink/60">{t.count > 0 ? `${t.count} product${t.count === 1 ? "" : "s"}` : "Shop"}</p>
                </Link>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const PRINCIPLES = [
  { n: "01", title: "Ingredient transparency", body: "Every product page shows the full Supplement Facts and ingredients. Whey proteins also show their full amino acid profile." },
  { n: "02", title: "Purposeful formulations", body: "No gums. No fillers. When a product is sweetened, the label names the sweetener, such as organic coconut sugar, monk fruit or maple sugar." },
  { n: "03", title: "Named sources", body: "Whey from the milk of grass-fed cows. Plant protein from Canadian yellow peas. Collagen from grass-fed Brazilian cattle." },
  { n: "04", title: "Simplicity", body: "One Ingredient Whey is grass-fed whey and nothing else. Creatine is one ingredient: micronized creatine monohydrate." },
  { n: "05", title: "Performance", body: "Designed to the standards of the founder's athletes, based on the latest research, with traceable testing on every batch." },
];

export function Story({ image, imageAlt }: { image?: string; imageAlt: string }) {
  return (
    <section className="bg-sand-soft" aria-labelledby="story-h">
      <div className="wrap grid gap-12 py-20 md:py-32 lg:grid-cols-2 lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:h-[calc(100svh-9rem)]">
          <ParallaxReveal className="relative aspect-[4/5] h-full w-full rounded-3xl bg-sand lg:aspect-auto" strength={24}>
            <div className="absolute inset-[10%]">
              <div className="relative h-full w-full">
                <ProductImage src={image} alt={imageAlt} title="Promix" sizes="(min-width:1024px) 45vw, 90vw" />
              </div>
            </div>
          </ParallaxReveal>
        </div>
        <div className="lg:py-10">
          <p className="eyebrow mb-6">The Promix standards</p>
          <RiseLines as="h2" className="display text-[clamp(40px,5.6vw,92px)]" lines={[<>Made to the</>, <>same rules.</>, <span key="c" className="serif" id="story-h">Every time.</span>]} />
          <Reveal className="mt-8 max-w-xl text-[17px] leading-relaxed text-charcoal">
            <p>Every Promix product is made to the same rules: No Artificial Anything, no GMOs, no gluten, no soy, no gums and no fillers.</p>
          </Reveal>
          <ol className="mt-12 border-t border-ink/15">
            {PRINCIPLES.map((p, i) => (
              <li key={p.n} className="border-b border-ink/15">
                <Reveal delay={i * 0.04} className="grid grid-cols-[3rem_1fr] gap-x-4 py-7 md:grid-cols-[4rem_1fr]">
                  <span className="serif pt-1 text-[20px] text-stone">{p.n}</span>
                  <div>
                    <h3 className="display text-[22px] md:text-[28px]">{p.title}</h3>
                    <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-charcoal">{p.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
          <Reveal className="mt-10">
            <Link href="/standards" className="btn-dark">
              Read our standards
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const TESTS = [
  { value: "< 5 ppm", label: "Gluten limit we test to", note: "FDA's gluten-free standard is under 20 ppm." },
  { value: "< 2.5 ppm", label: "Soy limit we test to", note: "Tested on every product." },
  { value: "100%", label: "GMP certified facilities", note: "With batch testing." },
];

export function Testing() {
  return (
    <section className="on-dark bg-ink text-paper" aria-labelledby="test-h">
      <div className="wrap py-20 md:py-32">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.22em] text-paper/50">Third-party testing</p>
            <RiseLines as="h2" className="display text-[clamp(40px,7vw,116px)]" lines={[<>Don&rsquo;t trust us.</>, <span key="b" className="serif" id="test-h">Check your lot.</span>]} />
          </div>
          <Reveal className="flex flex-col justify-end gap-6 lg:col-span-5">
            <p className="text-[17px] leading-relaxed text-paper/75">Every Promix product is tested by an independent lab. Each product page has a testing tab: what we test for, the limit and the method. Find the lot code on your package and look it up yourself.</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/testing" className="btn-light">
                Explore testing
              </Link>
              <a href={EXTERNAL.lotLookup} target="_blank" rel="noopener noreferrer" className="btn-line-light">
                Look up a lot code
              </a>
            </div>
          </Reveal>
        </div>
        <ul className="mt-16 grid border-t border-paper/15 md:mt-24 md:grid-cols-3">
          {TESTS.map((t, i) => (
            <li key={t.label} className={`border-b border-paper/15 py-8 md:border-b-0 md:py-10 ${i ? "md:border-l md:pl-10" : ""}`}>
              <Reveal delay={i * 0.08}>
                <p className="display text-[clamp(40px,5vw,80px)]">{t.value}</p>
                <p className="mt-3 text-[14px] font-medium">{t.label}</p>
                <p className="mt-1 text-[13px] text-paper/50">{t.note}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Voices({ reviews }: { reviews: Review[] }) {
  const quote = (
    <figure>
      <blockquote className="serif text-[clamp(26px,3.4vw,50px)] leading-[1.12] text-ink">
        &ldquo;I founded Promix in 2011 because I couldn&rsquo;t find products that matched my standards for ingredient quality, science-backed performance and safety for my athletes. Every Promix product is designed to the exact standards of our athletes, based on the latest research, with traceable testing on every batch.&rdquo;
      </blockquote>
      <figcaption className="mt-8 text-[13px] uppercase tracking-[0.16em] text-stone">Albert Matheny, MS, RD, CSCS — Founder and CEO</figcaption>
    </figure>
  );
  return (
    <section className="wrap py-20 md:py-32" aria-labelledby="voices-h">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-4">
          <p className="eyebrow mb-6">{reviews.length ? "Recent 5-star reviews" : "In their words"}</p>
          <h2 id="voices-h" className="display text-[clamp(38px,4.6vw,72px)]">
            <Counter to={275000} suffix="+" />
            <br />
            <span className="serif">happy customers.</span>
          </h2>
          <p className="mt-6 max-w-xs text-[14px] leading-relaxed text-stone">Backed by a 90 day guarantee. Not satisfied with a purchase? Contact Promix within 90 days for a full refund.*</p>
          <a href={EXTERNAL.returns} target="_blank" rel="noopener noreferrer" className="link mt-3 inline-block text-[12px] text-stone">
            *Terms apply. Read policy.
          </a>
          {reviews.length > 0 && <p className="mt-8 max-w-xs text-[12px] leading-relaxed text-stone">The latest 5-star reviews from verified buyers, one per product, unedited. Every review, at every rating, is on each product page.</p>}
        </div>
        <div className="min-w-0 lg:col-span-8">
          {reviews.length ? (
            <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0">
              {reviews.map((r, i) => (
                <li key={r.id} className="w-[82vw] shrink-0 snap-start md:w-auto">
                  <Reveal delay={(i % 2) * 0.08} className="h-full">
                    <div className="h-full rounded-3xl bg-sand-soft p-7 md:p-8">
                      <ReviewCard
                        review={r}
                        showProduct={
                          r.productHandle ? (
                            <Link href={`/products/${r.productHandle}#reviews`} className="link mt-3 inline-block text-[13px] font-medium">
                              {r.productTitle}
                            </Link>
                          ) : null
                        }
                      />
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          ) : (
            <Reveal>{quote}</Reveal>
          )}
        </div>
      </div>
    </section>
  );
}

export function NewsletterSection() {
  return (
    <section className="bg-sand" aria-labelledby="news-h">
      <div className="wrap grid gap-12 py-20 md:py-32 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <RiseLines as="h2" className="display text-[clamp(40px,6.6vw,108px)]" lines={[<>Good things</>, <>start with what</>, <span key="c" className="serif" id="news-h">you put in.</span>]} />
        </div>
        <Reveal className="flex flex-col justify-end lg:col-span-5">
          <p className="mb-8 max-w-sm text-[17px] leading-relaxed text-charcoal">Get product updates, new releases, and the latest from Promix.</p>
          <NewsletterForm />
        </Reveal>
      </div>
    </section>
  );
}
