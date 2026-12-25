"use client";
import Link from "next/link";
import { useStore } from "./store";
import { ProductImage } from "./product-image";
import { PlusIcon, CheckIcon } from "./icons";
import { priceRange, type ProductLite } from "@/lib/product";
import { money } from "@/lib/site";
import { RatingInline } from "./reviews";

export function PriceLine({ product }: { product: ProductLite }) {
  const range = priceRange(product as never);
  if (!range) return <span className="text-stone">Price on product page</span>;
  return <span>{range.min === range.max ? money(range.min) : `From ${money(range.min)}`}</span>;
}

export function ProductCard({ product, priority, sizes = "(min-width:1024px) 25vw, (min-width:640px) 40vw, 78vw" }: { product: ProductLite; priority?: boolean; sizes?: string }) {
  const { setQuickAdd, compare, toggleCompare, compareFull } = useStore();
  const [main, alt] = product.images;
  const inCompare = compare.includes(product.handle);
  const flavors = product.options.find((o) => /flavou?r/i.test(o.name))?.values ?? [];
  const href = `/products/${product.handle}`;

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand-soft">
        <Link href={href} aria-label={product.title} className="absolute inset-0 block" tabIndex={-1}>
          <div className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04] ${main ? "p-7" : ""} ${alt ? "group-hover:opacity-0" : ""}`}>
            <div className="relative h-full w-full">
              <ProductImage src={main} alt={product.title} title={product.title} sizes={sizes} priority={priority} />
            </div>
          </div>
          {alt && (
            <div className="absolute inset-0 scale-[1.04] p-7 opacity-0 transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)] group-hover:scale-100 group-hover:opacity-100">
              <div className="relative h-full w-full">
                <ProductImage src={alt} alt="" title={product.title} sizes={sizes} />
              </div>
            </div>
          )}
        </Link>
        {product.isNew && <span className="absolute left-3 top-3 rounded-full bg-paper px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]">New</span>}
        <button
          type="button"
          onClick={() => toggleCompare(product.handle)}
          aria-pressed={inCompare}
          disabled={!inCompare && compareFull}
          className="absolute right-3 top-3 inline-flex h-8 items-center gap-1 rounded-full bg-paper/90 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] opacity-100 backdrop-blur transition-opacity hover:bg-paper focus-visible:opacity-100 aria-pressed:bg-ink aria-pressed:text-paper disabled:opacity-40 md:opacity-0 md:group-hover:opacity-100 md:aria-pressed:opacity-100"
        >
          {inCompare ? <CheckIcon /> : <PlusIcon />} Compare
        </button>
        <div className="absolute inset-x-3 bottom-3 flex gap-2 transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)] md:translate-y-3 md:opacity-0 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 md:group-hover:translate-y-0 md:group-hover:opacity-100">
          <button type="button" onClick={() => setQuickAdd(product)} className="btn-dark h-11 flex-1 px-4 text-[11px]">
            Quick add
          </button>
          <Link href={href} className="btn h-11 bg-paper px-4 text-[11px] hover:bg-sand">
            View
          </Link>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1 pt-4">
        <h3 className="text-[15px] font-semibold leading-snug tracking-[-0.01em]">
          <Link href={href} className="hover:underline hover:underline-offset-4">
            {product.title}
          </Link>
        </h3>
        {product.tagline && <p className="text-[13px] leading-snug text-stone">{product.tagline}</p>}
        {flavors.length > 1 && <p className="text-[12px] text-stone">{flavors.length} flavors</p>}
        <RatingInline rating={product.rating} className="pt-1 text-[12px]" />
        <p className="mt-auto pt-2 text-[14px] font-medium tabular-nums">
          <PriceLine product={product} />
        </p>
      </div>
    </article>
  );
}
