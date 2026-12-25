import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Accordion, ProductView } from "@/components/product-view";
import { ProductCard } from "@/components/product-card";
import { Rail } from "@/components/carousel";
import { Reveal } from "@/components/motion";
import { getCatalog, getProduct } from "@/lib/shopify";
import { getRatings } from "@/lib/reviews";
import { RatingSummary, ReviewList } from "@/components/reviews";
import { lite, priceRange } from "@/lib/product";
import { EXTERNAL, FDA_NOTE, SITE_URL } from "@/lib/site";

export const revalidate = 900;

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map((p) => ({ handle: p.handle }));
}

type Props = { params: Promise<{ handle: string }> };

const plain = (html?: string) => html?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const p = await getProduct(handle);
  if (!p) return {};
  const description = (plain(p.descriptionHtml) ?? (p.tagline ? `${p.title}. Best for: ${p.tagline.toLowerCase()}. No Artificial Anything, third-party tested.` : `${p.title} from Promix Nutrition.`)).slice(0, 160);
  return {
    title: p.title,
    description,
    alternates: { canonical: `/products/${p.handle}` },
    openGraph: { title: p.title, description, type: "website", images: p.images[0] ? [{ url: `${p.images[0]}${p.images[0].includes("?") ? "&" : "?"}width=1200`, alt: p.title }] : undefined },
  };
}

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const [product, catalog, ratings] = await Promise.all([getProduct(handle), getCatalog(), getRatings()]);
  if (!product) notFound();
  const rating = ratings[product.handle];

  const related = catalog.products
    .filter((p) => p.handle !== product.handle)
    .map((p) => ({ p, score: p.categories.filter((c) => product.categories.includes(c)).length + (p.images.length ? 0.5 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((r) => r.p);

  const range = priceRange(product);
  const official = EXTERNAL.product(product.handle);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    image: product.images.slice(0, 4),
    description: plain(product.descriptionHtml) ?? product.tagline,
    brand: { "@type": "Brand", name: "Promix Nutrition" },
    url: `${SITE_URL}/products/${product.handle}`,
    ...(rating && { aggregateRating: { "@type": "AggregateRating", ratingValue: Number(rating.average.toFixed(2)), reviewCount: rating.count, bestRating: 5, worstRating: 1 } }),
    ...(range && {
      offers: {
        "@type": "AggregateOffer",
        priceCurrency: "USD",
        lowPrice: range.min,
        highPrice: range.max,
        offerCount: product.variants.length,
        availability: product.variants.some((v) => v.available) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      },
    }),
  };

  const labelNote = (
    <p>
      Promix publishes the full Supplement Facts panel and ingredient list for this product on its product page. To be sure you are reading the current label, view it at the source:{" "}
      <a href={official} target="_blank" rel="noopener noreferrer">
        {product.title} on promixnutrition.com
      </a>
      .
    </p>
  );

  return (
    <>
      <ProductView product={lite(product)} images={product.images}>
        <Accordion
          items={[
            {
              title: "Description",
              open: true,
              content: product.descriptionHtml ? (
                <div dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
              ) : (
                <p>
                  {product.tagline ? `${product.tagline}. ` : ""}The full product description loads from the Promix catalog when the store is reachable.{" "}
                  <a href={official} target="_blank" rel="noopener noreferrer">
                    Read it on promixnutrition.com
                  </a>
                  .
                </p>
              ),
            },
            { title: "Ingredients & supplement facts", content: labelNote },
            {
              title: "Directions & usage",
              content: (
                <p>
                  Follow the directions printed on your package. They are also listed on the{" "}
                  <a href={official} target="_blank" rel="noopener noreferrer">
                    official product page
                  </a>
                  . {FDA_NOTE}
                </p>
              ),
            },
            {
              title: "Testing & standards",
              content: (
                <>
                  <p>Every Promix product is tested by an independent lab. The product page has a testing tab: what is tested for, the limit and the method.</p>
                  <ul>
                    <li>No Artificial Anything. No GMOs. No gums. No fillers.</li>
                    <li>Gluten tested to under 5 ppm. Soy tested to under 2.5 ppm.</li>
                    <li>
                      <a href={EXTERNAL.lotLookup} target="_blank" rel="noopener noreferrer">
                        Look up your lot code
                      </a>
                    </li>
                  </ul>
                </>
              ),
            },
            {
              title: "Shipping & returns",
              content: (
                <p>
                  Shipping and taxes are calculated at checkout. Promix offers a 90 day guarantee:{" "}
                  <a href={EXTERNAL.returns} target="_blank" rel="noopener noreferrer">
                    terms apply, read the policy
                  </a>
                  .
                </p>
              ),
            },
          ]}
        />
      </ProductView>

      <section id="reviews" className="wrap mt-24 scroll-mt-24 border-t border-line py-16 md:mt-32 md:py-24" aria-labelledby="reviews-h">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="reviews-h" className="display mb-8 text-[clamp(32px,4vw,60px)]">
              Customer <span className="serif">reviews.</span>
            </h2>
            {rating && <RatingSummary rating={rating} />}
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            {rating ? (
              <ReviewList handle={product.handle} />
            ) : (
              <p className="max-w-lg text-[16px] leading-relaxed text-charcoal">
                No reviews are available for this product yet.{" "}
                <a className="link" href={official} target="_blank" rel="noopener noreferrer">
                  See it on promixnutrition.com
                </a>
                .
              </p>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="wrap overflow-hidden pb-24 md:pb-32" aria-labelledby="related-h">
          <Reveal>
            <h2 id="related-h" className="display mb-10 text-[clamp(32px,4vw,60px)]">
              Pairs well <span className="serif">with.</span>
            </h2>
          </Reveal>
          <Rail label="Related products">
            {related.map((p) => (
              <li key={p.handle} className="w-[70vw] shrink-0 snap-start sm:w-[40vw] lg:w-[calc((100%-72px)/4)]">
                <ProductCard product={lite(p)} />
              </li>
            ))}
          </Rail>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
