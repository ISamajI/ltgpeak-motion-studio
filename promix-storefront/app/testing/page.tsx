import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Rows } from "@/components/editorial";
import { Testing } from "@/components/sections";
import { EXTERNAL } from "@/lib/site";

export const metadata: Metadata = { title: "Third-Party Testing", description: "Every Promix product is tested by an independent lab. Look up the lot code printed on your package.", alternates: { canonical: "/testing" } };

export default function TestingPage() {
  return (
    <>
      <PageHero eyebrow="Third-party testing" lines={[<>Independent</>, <span key="b" className="serif">lab results.</span>]} intro="Every Promix product is tested by an independent lab. The limits are published, and the lot on your shelf can be checked." />
      <Rows
        title="Check your lot"
        items={[
          { head: "1. Find the code", body: "Look on the side or bottom of your Promix product for a printed alphanumeric lot code (for example, AC229101)." },
          { head: "2. Enter it", body: <>Enter it in Promix&rsquo;s <a href={EXTERNAL.lotLookup} target="_blank" rel="noopener noreferrer">Independent Lab Test Results lookup</a>. The lookup runs on promixnutrition.com so results always come straight from the source.</> },
          { head: "3. Read the spec", body: "The lookup confirms the product and size, and shows the testing specification." },
          { head: "Trouble with a code?", body: <>Double-check the lot number, or email <a href="mailto:orders@promixnutrition.com">orders@promixnutrition.com</a>.</> },
        ]}
      />
      <div className="wrap pb-16">
        <a href={EXTERNAL.lotLookup} target="_blank" rel="noopener noreferrer" className="btn-dark">
          Open the lot lookup
        </a>
      </div>
      <Testing />
      <Rows
        title="Measured success"
        items={[
          { head: "GMP certified facilities", body: "100% GMP certified facilities and batch testing." },
          { head: "1% for the Planet", body: <>1% of sales are committed to <a href={EXTERNAL.onePercent} target="_blank" rel="noopener noreferrer">1% for the Planet</a>.</> },
          { head: "90 day guarantee", body: <>If you are not satisfied with any purchase from Promix, contact them within 90 days for a full refund. <a href={EXTERNAL.returns} target="_blank" rel="noopener noreferrer">Terms apply. Read policy.</a></> },
          { head: "The full standards", body: <Link href="/standards">Read what is never in a Promix product, and where ingredients come from.</Link> },
        ]}
      />
    </>
  );
}
