import type { Metadata } from "next";
import { FinderQuiz } from "@/components/finder-quiz";
import { INTERESTS, type InterestId } from "@/lib/categories";
import { getCatalog } from "@/lib/shopify";
import { lite } from "@/lib/product";

export const metadata: Metadata = { title: "Product Finder", description: "Two questions to find where to start with Promix.", alternates: { canonical: "/finder" } };

export default async function FinderPage({ searchParams }: { searchParams: Promise<{ interest?: string }> }) {
  const { interest } = await searchParams;
  const { products } = await getCatalog();
  const initial = INTERESTS.find((i) => i.id === interest)?.id as InterestId | undefined;
  return (
    <div className="wrap min-h-[90svh] pb-24 pt-28 md:pt-36">
      <p className="eyebrow mb-4">Product finder</p>
      <h1 className="sr-only">Promix product finder</h1>
      <FinderQuiz products={products.map(lite)} initial={initial} />
    </div>
  );
}
