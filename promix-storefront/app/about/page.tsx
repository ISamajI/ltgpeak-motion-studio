import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Rows } from "@/components/editorial";
import { Marquee, Trust } from "@/components/sections";
import { Reveal } from "@/components/motion";
import { EXTERNAL } from "@/lib/site";

export const metadata: Metadata = { title: "About Promix", description: "Founded in 2011 by registered dietitian Albert Matheny. No Artificial Anything, third-party tested.", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About Promix" lines={[<>No artificial</>, <span key="b" className="serif">anything.™</span>]} intro="Promix was founded in 2011 by Albert Matheny, MS, RD, CSCS, a registered dietitian who couldn't find products that matched his standards for his athletes." />
      <Trust />
      <section className="bg-sand-soft">
        <div className="wrap py-20 md:py-32">
          <Reveal>
            <figure className="max-w-5xl">
              <blockquote className="serif text-[clamp(28px,4.2vw,64px)] leading-[1.08]">
                &ldquo;I founded Promix in 2011 because I couldn&rsquo;t find products that matched my standards for ingredient quality, science-backed performance and safety for my athletes.&rdquo;
              </blockquote>
              <figcaption className="mt-8 text-[13px] uppercase tracking-[0.16em] text-stone">Albert Matheny, MS, RD, CSCS — Founder and CEO</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>
      <Rows
        title="What that means"
        items={[
          { head: "Designed for athletes", body: "Every Promix product is designed to the exact standards of the founder's athletes, based on the latest research, with traceable testing on every batch." },
          { head: "Made to one set of rules", body: <>No Artificial Anything, no GMOs, no gluten, no soy, no gums and no fillers. <Link href="/standards">Read the standards.</Link></> },
          { head: "Tested, and checkable", body: <>Every product is third-party tested, and you can look up your own lot. <Link href="/testing">See how testing works.</Link></> },
          { head: "1% for the Planet", body: <>1% of sales are committed to <a href={EXTERNAL.onePercent} target="_blank" rel="noopener noreferrer">1% for the Planet</a>.</> },
          { head: "The mission", body: <a href={EXTERNAL.mission} target="_blank" rel="noopener noreferrer">Read Our Mission on promixnutrition.com.</a> },
        ]}
      />
      <Marquee dark />
      <div className="wrap flex flex-col gap-3 py-16 sm:flex-row">
        <Link href="/collections/best-sellers" className="btn-dark">Shop best sellers</Link>
        <Link href="/finder" className="btn-line">Find your Promix</Link>
      </div>
    </>
  );
}
