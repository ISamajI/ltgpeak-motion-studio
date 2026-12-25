"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Purchase } from "./purchase";
import { useStore } from "./store";
import { ProductImage } from "./product-image";
import { PlusIcon } from "./icons";
import { firstAvailable, type ProductLite } from "@/lib/product";
import { money } from "@/lib/site";
import { RatingInline } from "./reviews";

function Gallery({ images, title, active, setActive }: { images: string[]; title: string; active: number; setActive: (i: number) => void }) {
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const rail = useRef<HTMLDivElement>(null);

  // Keep the mobile rail in step with the selected image (e.g. after picking a flavor).
  useEffect(() => {
    const el = rail.current;
    if (el && Math.round(el.scrollLeft / el.clientWidth) !== active) el.scrollTo({ left: active * el.clientWidth, behavior: "smooth" });
  }, [active]);

  if (!images.length)
    return (
      <div className="aspect-square overflow-hidden rounded-3xl">
        <ProductImage alt={title} title={title} sizes="50vw" />
      </div>
    );

  return (
    <div>
      {/* Mobile: swipeable rail */}
      <div className="lg:hidden">
        <div ref={rail} onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="no-scrollbar -mx-5 flex snap-x snap-mandatory overflow-x-auto" aria-label={`${title} images`} tabIndex={0}>
          {images.map((src, i) => (
            <div key={src} className="relative aspect-square w-full shrink-0 snap-center bg-sand-soft">
              <Image src={src} alt={i === 0 ? title : `${title} — image ${i + 1}`} fill sizes="100vw" priority={i === 0} className="object-contain p-8" />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <div className="mt-4 flex justify-center gap-1.5" aria-hidden>
            {images.map((_, i) => (
              <span key={i} className={`h-1 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-ink" : "w-1.5 bg-ink/25"}`} />
            ))}
          </div>
        )}
      </div>

      {/* Desktop: stage + thumbnails, hover to zoom */}
      <div className="hidden gap-4 lg:flex">
        {images.length > 1 && (
          <ul className="no-scrollbar flex max-h-[min(78vh,760px)] w-20 shrink-0 flex-col gap-3 overflow-y-auto p-1">
            {images.map((src, i) => (
              <li key={src}>
                <button onClick={() => setActive(i)} aria-label={`Show image ${i + 1} of ${images.length}`} aria-current={i === active} className={`relative block aspect-square w-full overflow-hidden rounded-xl bg-sand-soft ring-1 transition-shadow ${i === active ? "ring-ink" : "ring-transparent hover:ring-ink/30"}`}>
                  <Image src={src} alt="" fill sizes="80px" className="object-contain p-1.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          aria-label={zoom ? "Zoom out" : "Zoom in"}
          aria-pressed={zoom}
          onClick={() => setZoom((z) => !z)}
          onMouseLeave={() => setZoom(false)}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
          }}
          className={`relative aspect-square max-h-[min(78vh,760px)] flex-1 overflow-hidden rounded-3xl bg-sand-soft ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={images[active]} initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-0">
              <Image src={images[active]} alt={title} fill priority sizes="(min-width:1024px) 50vw, 100vw" style={{ transformOrigin: origin }} className={`object-contain p-12 transition-transform duration-300 ${zoom ? "scale-[2.2]" : ""}`} />
            </motion.div>
          </AnimatePresence>
          <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-paper/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em]">
            <PlusIcon /> {zoom ? "Click to reset" : "Click to zoom"}
          </span>
        </button>
      </div>
    </div>
  );
}

export function ProductView({ product, images, children }: { product: ProductLite; images: string[]; children: ReactNode }) {
  const [active, setActive] = useState(0);
  const [stuck, setStuck] = useState(false);
  const buy = useRef<HTMLDivElement>(null);
  const { setQuickAdd, compare, toggleCompare, compareFull } = useStore();
  const inCompare = compare.includes(product.handle);

  useEffect(() => {
    const el = buy.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const showVariantImage = (src: string) => {
    const i = images.indexOf(src);
    if (i >= 0) setActive(i);
  };
  const v = firstAvailable(product as never);

  return (
    <>
      <div className="wrap grid gap-8 pt-24 md:pt-28 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <div className="lg:sticky lg:top-24">
            <Gallery images={images} title={product.title} active={active} setActive={setActive} />
          </div>
        </div>
        <div className="lg:col-span-5">
          <nav aria-label="Breadcrumb" className="mb-5 text-[12px] text-stone">
            <ol className="flex flex-wrap gap-1.5">
              <li><Link href="/" className="hover:text-ink">Home</Link> /</li>
              <li><Link href="/collections/all" className="hover:text-ink">Shop</Link> /</li>
              <li aria-current="page" className="text-ink">{product.title}</li>
            </ol>
          </nav>
          {product.isNew && <p className="eyebrow mb-3">New arrival</p>}
          <h1 className="display text-[clamp(34px,4.2vw,64px)]">{product.title}</h1>
          {product.rating && (
            <a href="#reviews" className="mt-4 inline-block text-[14px] underline-offset-4 hover:underline">
              <RatingInline rating={product.rating} />
            </a>
          )}
          {product.tagline && (
            <p className="mt-4 text-[17px] text-charcoal">
              <span className="serif mr-2 text-[20px] text-stone">Best for</span>
              {product.tagline}
            </p>
          )}
          <div ref={buy} className="mt-8 border-t border-line pt-8">
            <Purchase product={product} onVariantImage={showVariantImage} />
          </div>
          <button type="button" onClick={() => toggleCompare(product.handle)} aria-pressed={inCompare} disabled={!inCompare && compareFull} className="link mt-5 text-[13px] disabled:opacity-40">
            {inCompare ? "Added to comparison — remove" : "Add to comparison"}
          </button>
          <div className="mt-10">{children}</div>
        </div>
      </div>

      {/* Mobile sticky purchase bar */}
      <AnimatePresence>
        {stuck && (
          <motion.div initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
            <div className="flex items-center gap-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold">{product.title}</p>
                <p className="text-[12px] text-stone tabular-nums">{v.price != null ? money(v.price) : "Price on product page"}</p>
              </div>
              <button className="btn-dark h-11 px-6" onClick={() => setQuickAdd(product)}>
                Add to bag
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function Accordion({ items }: { items: { title: string; content: ReactNode; open?: boolean }[] }) {
  return (
    <div className="border-t border-line">
      {items.map((item) => (
        <details key={item.title} open={item.open} className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-[12px] font-semibold uppercase tracking-[0.18em] [&::-webkit-details-marker]:hidden">
            {item.title}
            <span className="transition-transform duration-300 group-open:rotate-45">
              <PlusIcon />
            </span>
          </summary>
          <div className="prose-pm pb-6">{item.content}</div>
        </details>
      ))}
    </div>
  );
}
