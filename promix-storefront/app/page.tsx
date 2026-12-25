import { Hero, InterestFinder, ProductTabs } from "@/components/home";
import { Categories, Marquee, NewsletterSection, Story, Testing, Trust, Voices, type CategoryTile } from "@/components/sections";
import { RiseLines } from "@/components/motion";
import { CATEGORIES, INTERESTS, productsForInterest, type InterestId } from "@/lib/categories";
import { getCatalog, getCategoryProducts } from "@/lib/shopify";
import { getRecentFiveStarReviews } from "@/lib/reviews";
import { lite } from "@/lib/product";
import type { CategorySlug } from "@/lib/types";

const TILE_ORDER: CategorySlug[] = ["protein", "creatine", "protein-bars", "gut-health", "blood-flow", "vitamins-supplements", "best-sellers"];

export default async function Home() {
  const [catalog, best, reviews] = await Promise.all([getCatalog(), getCategoryProducts("best-sellers"), getRecentFiveStarReviews(6)]);
  const newest = catalog.products.filter((p) => p.isNew);
  const used = new Set<string>();
  const tiles: CategoryTile[] = await Promise.all(
    TILE_ORDER.map(async (slug) => {
      const cat = CATEGORIES.find((c) => c.slug === slug)!;
      const items = await getCategoryProducts(slug);
      const pick = items.find((p) => p.images[0] && !used.has(p.handle)) ?? items.find((p) => p.images[0]);
      if (pick) used.add(pick.handle);
      return { slug, name: cat.name, blurb: cat.blurb, image: pick?.images[0], count: items.length };
    }),
  );
  const storyProduct = catalog.products.find((p) => p.handle === "creatine" && p.images[0]) ?? catalog.products.find((p) => p.images[0]);

  const groups = Object.fromEntries(INTERESTS.map((i) => [i.id, productsForInterest(catalog.products, i.id).slice(0, 4).map(lite)])) as Record<InterestId, ReturnType<typeof lite>[]>;

  return (
    <>
      <Hero />
      <Trust />
      <Categories tiles={tiles} />
      <section className="wrap overflow-hidden pb-20 md:pb-32" aria-label="Best sellers and new arrivals">
        <ProductTabs
          tabs={[
            { id: "best", label: "Best sellers", note: "Everyone's favorites.", href: "/collections/best-sellers", products: best.slice(0, 8).map(lite) },
            { id: "new", label: "New", note: "Just landed.", href: "/collections/all", products: newest.slice(0, 8).map(lite) },
          ]}
        />
      </section>
      <Marquee />
      <Story image={storyProduct?.images[1] ?? storyProduct?.images[0]} imageAlt={storyProduct?.title ?? "Promix product"} />
      <section className="wrap py-20 md:py-32" aria-label="Product finder">
        <RiseLines as="h2" className="display mb-12 text-[clamp(40px,7vw,112px)] md:mb-16" lines={[<>Find your</>, <span key="b" className="serif">Promix.</span>]} />
        <InterestFinder groups={groups} />
      </section>
      <Testing />
      <Voices reviews={reviews} />
      <NewsletterSection />
    </>
  );
}
