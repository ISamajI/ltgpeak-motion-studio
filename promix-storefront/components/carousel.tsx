"use client";
import { useRef, type ReactNode } from "react";
import { ArrowIcon } from "./icons";

/** Native scroll-snap rail: swipe on touch, arrows on desktop, keyboard scrollable. */
export function Rail({ children, label }: { children: ReactNode; label: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const move = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="relative">
      <ul ref={ref} aria-label={label} tabIndex={0} className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 md:-mx-10 md:scroll-px-10 md:gap-6 md:px-10">
        {children}
      </ul>
      <div className="mt-8 hidden justify-end gap-2 md:flex">
        <button onClick={() => move(-1)} aria-label="Previous products" className="grid h-12 w-12 place-items-center rounded-full border border-ink/20 transition-colors hover:bg-ink hover:text-paper">
          <ArrowIcon className="rotate-180" />
        </button>
        <button onClick={() => move(1)} aria-label="Next products" className="grid h-12 w-12 place-items-center rounded-full border border-ink/20 transition-colors hover:bg-ink hover:text-paper">
          <ArrowIcon />
        </button>
      </div>
    </div>
  );
}
