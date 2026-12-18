import type { Metadata } from "next";
import { Calculator } from "@/components/calculator";

export const metadata: Metadata = { title: "Protein Calculator", description: "Estimate how much protein you need per day from your body weight and activity.", alternates: { canonical: "/protein-calculator" } };

export default function Page() {
  return (
    <div className="wrap pb-24 pt-28 md:pb-32 md:pt-36">
      <p className="eyebrow mb-4">Protein calculator</p>
      <h1 className="display mb-12 text-[clamp(40px,7.4vw,120px)] md:mb-16">
        How much protein <span className="serif">do you need?</span>
      </h1>
      <Calculator />
    </div>
  );
}
