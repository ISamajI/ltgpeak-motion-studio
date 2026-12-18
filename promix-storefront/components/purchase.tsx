"use client";
import { useMemo, useState } from "react";
import { useStore } from "./store";
import { MinusIcon, PlusIcon } from "./icons";
import { findVariant, firstAvailable, type ProductLite } from "@/lib/product";
import { EXTERNAL, money } from "@/lib/site";

export function Quantity({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="inline-flex h-12 items-center rounded-full border border-ink/20" role="group" aria-label={label}>
      <button type="button" className="grid h-12 w-11 place-items-center rounded-full hover:bg-sand disabled:opacity-30" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <MinusIcon />
      </button>
      <span className="w-7 text-center text-[14px] font-medium tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className="grid h-12 w-11 place-items-center rounded-full hover:bg-sand disabled:opacity-30" onClick={() => onChange(value + 1)} disabled={value >= 99} aria-label="Increase quantity">
        <PlusIcon />
      </button>
    </div>
  );
}

/** Variant selection + quantity + add to bag. Shared by the quick-add drawer and the product page. */
export function Purchase({ product, onVariantImage, compact }: { product: ProductLite; onVariantImage?: (src: string) => void; compact?: boolean }) {
  const { add } = useStore();
  const initial = useMemo(() => firstAvailable(product as never), [product]);
  const [selected, setSelected] = useState<string[]>(initial.options);
  const [qty, setQty] = useState(1);
  const variant = product.options.length ? findVariant(product as never, selected) : initial;
  const soldOut = variant ? !variant.available : true;

  const choose = (i: number, value: string) => {
    const next = [...selected];
    next[i] = value;
    setSelected(next);
    const v = findVariant(product as never, next);
    if (v?.image) onVariantImage?.(v.image);
  };

  const isAvailable = (i: number, value: string) => {
    const probe = [...selected];
    probe[i] = value;
    return product.variants.some((v) => v.available && v.options.every((o, j) => (j === i ? o === value : probe[j] == null || o === probe[j])));
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-baseline gap-3">
        {variant?.price != null ? (
          <>
            <span className="text-[26px] font-semibold tracking-[-0.02em] tabular-nums">{money(variant.price)}</span>
            {variant.compareAtPrice != null && variant.compareAtPrice > variant.price && <s className="text-[15px] text-stone tabular-nums">{money(variant.compareAtPrice)}</s>}
          </>
        ) : (
          <span className="text-[14px] text-stone">
            Live pricing isn&rsquo;t loaded in this preview.{" "}
            <a className="link text-ink" href={EXTERNAL.product(product.handle)} target="_blank" rel="noopener noreferrer">
              See price on promixnutrition.com
            </a>
          </span>
        )}
      </div>

      {product.options.map((option, i) => (
        <fieldset key={option.name}>
          <legend className="mb-3 flex w-full items-baseline justify-between text-[11px] font-semibold uppercase tracking-[0.18em]">
            <span>{option.name}</span>
            <span className="font-normal normal-case tracking-normal text-stone">{selected[i]}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => {
              const ok = isAvailable(i, value);
              return (
                <button key={value} type="button" aria-pressed={selected[i] === value} onClick={() => choose(i, value)} className={`chip ${ok ? "" : "text-stone line-through decoration-stone/50"}`}>
                  {value}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div className="flex gap-3">
        <Quantity value={qty} onChange={setQty} label="Quantity" />
        <button
          type="button"
          className="btn-dark flex-1"
          disabled={soldOut}
          onClick={() =>
            variant &&
            add(
              { handle: product.handle, title: product.title, variantId: variant.id, variantTitle: variant.title === "Default" ? "" : variant.title, price: variant.price, image: variant.image ?? product.images[0] },
              qty,
            )
          }
        >
          {soldOut ? "Sold out" : variant?.price != null ? `Add to bag · ${money(variant.price * qty)}` : "Add to bag"}
        </button>
      </div>

      {!compact && (
        <p className="text-[13px] leading-relaxed text-stone">
          Checkout happens on Promix&rsquo;s secure Shopify checkout. Subscriptions are managed on{" "}
          <a className="link" href={EXTERNAL.subscription} target="_blank" rel="noopener noreferrer">
            promixnutrition.com
          </a>
          .
        </p>
      )}
    </div>
  );
}
