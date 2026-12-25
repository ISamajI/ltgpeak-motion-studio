"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import type { Rating, Review } from "@/lib/reviews";

/** Five stars with a fractional fill. Decorative: pair it with a text label. */
export function Stars({ value, size = 14, className = "" }: { value: number; size?: number; className?: string }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  const row = (
    <span className="flex">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 20 20" fill="currentColor" className="shrink-0">
          <path d="M10 1.6l2.5 5.3 5.8.7-4.3 4 1.1 5.8L10 14.5l-5.1 2.900 1.100-5.800-4.300-4 5.800-.700z" />
        </svg>
      ))}
    </span>
  );
  return (
    <span className={`relative inline-block align-middle ${className}`} aria-hidden>
      <span className="opacity-20">{row}</span>
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${pct}%` }}>
        {row}
      </span>
    </span>
  );
}

export function RatingInline({ rating, className = "" }: { rating?: { average: number; count: number }; className?: string }) {
  if (!rating) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <Stars value={rating.average} size={12} />
      <span className="sr-only">Rated {rating.average.toFixed(1)} out of 5 from</span>
      <span className="tabular-nums">
        {rating.average.toFixed(1)} <span className="text-stone">({rating.count.toLocaleString("en-US")})</span>
      </span>
      <span className="sr-only">reviews</span>
    </span>
  );
}

const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export function ReviewCard({ review, showProduct }: { review: Review; showProduct?: React.ReactNode }) {
  return (
    <article className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3">
        <Stars value={review.rating} />
        <span className="sr-only">{review.rating} out of 5 stars</span>
        <time dateTime={review.date} className="text-[12px] text-stone">
          {fmt.format(new Date(review.date))}
        </time>
      </div>
      {review.title && <h3 className="mt-4 text-[17px] font-semibold leading-snug tracking-[-0.01em]">{review.title}</h3>}
      <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-charcoal">{review.body}</p>
      {review.response && (
        <p className="mt-4 border-l-2 border-ink/20 pl-4 text-[14px] leading-relaxed text-stone">
          <span className="font-semibold text-ink">Promix replied: </span>
          {review.response}
        </p>
      )}
      <p className="mt-auto pt-5 text-[12px] text-stone">
        <span className="font-semibold text-ink">{review.author}</span>
        {review.verified && " · Verified buyer"}
        {review.variant && ` · ${review.variant}`}
        {review.rewarded && " · Received a reward for reviewing"}
      </p>
      {showProduct}
    </article>
  );
}

export function RatingSummary({ rating }: { rating: Rating }) {
  const max = Math.max(...rating.distribution, 1);
  return (
    <div>
      <p className="display text-[clamp(64px,8vw,120px)] tabular-nums">{rating.average.toFixed(1)}</p>
      <div className="mt-2 flex items-center gap-3">
        <Stars value={rating.average} size={18} />
        <span className="text-[14px] text-stone">
          {rating.count.toLocaleString("en-US")} review{rating.count === 1 ? "" : "s"}
        </span>
      </div>
      <ul className="mt-8 max-w-xs space-y-2" aria-label="Rating breakdown">
        {[5, 4, 3, 2, 1].map((star) => {
          const n = rating.distribution[star - 1] ?? 0;
          return (
            <li key={star} className="flex items-center gap-3 text-[12px] tabular-nums">
              <span className="w-10 shrink-0">{star} star</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                <motion.span className="block h-full rounded-full bg-ink" initial={{ width: 0 }} whileInView={{ width: `${(n / max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
              </span>
              <span className="w-10 shrink-0 text-right text-stone">{n.toLocaleString("en-US")}</span>
            </li>
          );
        })}
      </ul>
      {rating.recommendedPercent != null && rating.count >= 5 && <p className="mt-6 text-[13px] text-stone">{Math.round(rating.recommendedPercent)}% of reviewers would recommend this product.</p>}
      <p className="mt-2 text-[12px] text-stone">Reviews collected by Junip on promixnutrition.com.</p>
    </div>
  );
}

/** Loads reviews when the section scrolls into view, newest first, with paging. */
export function ReviewList({ handle }: { handle: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");

  const load = async (after?: string | null) => {
    setState("loading");
    try {
      const res = await fetch(`/api/reviews/${handle}${after ? `?after=${encodeURIComponent(after)}` : ""}`);
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { reviews: Review[]; next: string | null };
      setReviews((prev) => [...prev, ...data.reviews.filter((r) => !prev.some((p) => p.id === r.id))]);
      setNext(data.next);
      setState("ready");
    } catch {
      setState("error");
    }
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        void load();
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle]);

  return (
    <div ref={ref} aria-live="polite" aria-busy={state === "loading"}>
      {reviews.length > 0 && (
        <ul className="divide-y divide-line border-y border-line">
          {reviews.map((r) => (
            <motion.li key={r.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="py-8">
              <ReviewCard review={r} />
            </motion.li>
          ))}
        </ul>
      )}
      {state === "loading" && (
        <ul className="space-y-8 py-8" role="status" aria-label="Loading reviews">
          {[0, 1, 2].map((i) => (
            <li key={i}>
              <div className="skeleton h-4 w-24 rounded-full" />
              <div className="skeleton mt-4 h-4 w-2/3 rounded-full" />
              <div className="skeleton mt-2 h-4 w-full rounded-full" />
            </li>
          ))}
        </ul>
      )}
      {state === "error" && (
        <p className="py-6 text-[14px] text-stone">
          Reviews couldn&rsquo;t be loaded right now.{" "}
          <button className="link text-ink" onClick={() => load(reviews.length ? next : null)}>
            Try again
          </button>
        </p>
      )}
      {state === "ready" && reviews.length === 0 && <p className="py-6 text-[15px] text-stone">No written reviews yet for this product.</p>}
      {state === "ready" && next && (
        <button className="btn-line mt-8" onClick={() => load(next)}>
          Load more reviews
        </button>
      )}
    </div>
  );
}
