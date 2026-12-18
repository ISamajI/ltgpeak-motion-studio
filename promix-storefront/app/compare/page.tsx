import type { Metadata } from "next";
import { CompareTable } from "@/components/compare-table";
import { getCatalog } from "@/lib/shopify";
import { lite } from "@/lib/product";

export const metadata: Metadata = { title: "Compare Products", description: "Line up Promix products side by side.", alternates: { canonical: "/compare" } };

export default async function ComparePage() {
  const { products } = await getCatalog();
  return (
    <div className="wrap min-h-[80svh] pb-24 pt-28 md:pt-36">
      <p className="eyebrow mb-4">Compare</p>
      <h1 className="display mb-12 text-[clamp(40px,7.4vw,120px)]">
        Side by <span className="serif">side.</span>
      </h1>
      <CompareTable products={products.map(lite)} />
    </div>
  );
}
