import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Rows } from "@/components/editorial";
import { Marquee } from "@/components/sections";
import { EXTERNAL } from "@/lib/site";

export const metadata: Metadata = { title: "Our Standards", description: "No Artificial Anything, no GMOs, no gluten and no soy, and every product third-party tested. The standards behind every Promix product.", alternates: { canonical: "/standards" } };

const faqs = [
  ["Is Promix third-party tested?", "Yes. Every Promix product is third-party tested. Each product page lists what is tested for, the limit and the method, and you can check your lot code."],
  ["Does Promix use artificial sweeteners?", "No. No Promix product contains artificial sweeteners. When a product is sweetened, the label names the sweetener, such as organic coconut sugar, monk fruit or maple sugar. Unflavored Whey Isolate, One Ingredient Whey and Creatine have no sweetener at all."],
  ["Is Promix gluten-free?", "Yes. No Promix product contains gluten, and it is tested for to a limit of under 5 ppm. FDA's standard for gluten-free is under 20 ppm."],
  ["Is Promix non-GMO?", "Yes. No GMO ingredients or processing aids are used to make any Promix product."],
  ["Is Promix whey grass-fed?", "Yes. Promix whey protein powders are made from the milk of grass-fed cows, and One Ingredient Whey is grass-fed whey and nothing else."],
];

export default function StandardsPage() {
  const P = ({ h, children }: { h: string; children: React.ReactNode }) => <Link href={`/products/${h}`}>{children}</Link>;
  return (
    <>
      <PageHero eyebrow="Our standards" lines={[<>The Promix</>, <span key="b" className="serif">standards.</span>]} intro="Every Promix product is made to the same rules: No Artificial Anything, no GMOs, no gluten, no soy, no gums and no fillers. Every product is third-party tested, and every product page shows what is tested for." />
      <Marquee />
      <Rows
        title="What's never in a Promix product"
        items={[
          { head: "No Artificial Anything", body: "No artificial sweeteners. When a product is sweetened, the label names the sweetener, such as organic coconut sugar, monk fruit or maple sugar." },
          { head: "No GMOs", body: "No GMO ingredients or processing aids go into any Promix product." },
          { head: "No gluten", body: "Tested for gluten to a limit of under 5 ppm. FDA's standard for gluten-free is under 20 ppm." },
          { head: "No soy", body: "Tested for soy to a limit of under 2.5 ppm." },
          { head: "No gums. No fillers.", body: <>Want no sweetener at all? <P h="unflavored-whey-protein-isolate">Unflavored Whey Isolate</P>, <P h="one-ingredient-whey-protein-powder">One Ingredient Whey</P> and <P h="creatine">Creatine</P> have none.</> },
        ]}
      />
      <Rows
        title="Where it comes from"
        items={[
          { head: "Whey protein", body: <>Made from the milk of grass-fed cows. <P h="one-ingredient-whey-protein-powder">One Ingredient Whey</P> is grass-fed whey and nothing else.</> },
          { head: "Plant protein", body: <>Canadian yellow peas. <P h="unflavored-vegan-protein-powder">Vegan Protein</P></> },
          { head: "Beef protein", body: <>EU-sourced cattle, grass-fed and grass-finished. <P h="grass-fed-beef-protein-isolate">Grass-Fed Beef Protein Isolate</P></> },
          { head: "Collagen", body: <>Grass-fed Brazilian cattle. <P h="unflavored-collagen-peptides">Collagen Peptides</P></> },
          { head: "Creatine", body: <>One ingredient, micronized creatine monohydrate. <P h="creatine">Creatine</P></> },
        ]}
      />
      <Rows
        title="How it's tested"
        items={[
          { head: "Third-party tested", body: "Every Promix product is tested by an independent lab." },
          { head: "Published limits", body: "Each product page has a testing tab: what is tested for, the limit and the method." },
          { head: "Your lot, checked", body: <>Find the lot code on your package and enter it at <a href={EXTERNAL.lotLookup} target="_blank" rel="noopener noreferrer">Independent Lab Test Results</a>. It confirms the product and size, and shows the testing specification.</> },
          { head: "What's on the label", body: "Every product page shows the full Supplement Facts and ingredients. Whey proteins also show their full amino acid profile." },
        ]}
      />
      <Rows title="Questions" items={faqs.map(([head, body]) => ({ head, body }))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }) }} />
    </>
  );
}
