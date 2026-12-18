import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CollectionGrid } from "@/components/collection-grid";
import { CATEGORIES, categoryBySlug } from "@/lib/categories";
import { getCategoryProducts } from "@/lib/shopify";
import { lite } from "@/lib/product";

export const revalidate = 900;
export const generateStaticParams = () => CATEGORIES.map((c) => ({ slug: c.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cat = categoryBySlug(slug);
  if (!cat) return {};
  return { title: cat.name, description: `${cat.name} from Promix Nutrition. ${cat.blurb} No Artificial Anything, third-party tested.`, alternates: { canonical: `/collections/${cat.slug}` } };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const cat = categoryBySlug(slug);
  if (!cat) notFound();
  const products = await getCategoryProducts(cat.slug);
  return (
    <div className="wrap pb-24 pt-28 md:pb-32 md:pt-36">
      <p className="eyebrow mb-4">Collection</p>
      <h1 className="display text-[clamp(48px,9vw,150px)]">{cat.name}</h1>
      <p className="serif mt-4 text-[22px] text-stone md:text-[28px]">{cat.blurb}</p>
      <nav aria-label="Categories" className="no-scrollbar -mx-5 mb-8 mt-10 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
        {CATEGORIES.map((c) => (
          <Link key={c.slug} href={`/collections/${c.slug}`} aria-current={c.slug === cat.slug ? "page" : undefined} className={`chip shrink-0 ${c.slug === cat.slug ? "border-ink bg-ink text-paper" : ""}`}>
            {c.name}
          </Link>
        ))}
      </nav>
      {products.length ? (
        <CollectionGrid products={products.map(lite)} />
      ) : (
        <p className="py-16 text-stone">
          No products are loaded for this category yet.{" "}
          <Link href="/collections/all" className="link text-ink">
            Shop all
          </Link>
          .
        </p>
      )}
    </div>
  );
}
