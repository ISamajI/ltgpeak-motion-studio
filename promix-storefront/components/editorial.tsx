import type { ReactNode } from "react";
import { Reveal, RiseLines } from "./motion";

export function PageHero({ eyebrow, lines, intro }: { eyebrow: string; lines: ReactNode[]; intro?: string }) {
  return (
    <header className="wrap pb-14 pt-28 md:pb-20 md:pt-40">
      <p className="eyebrow mb-5">{eyebrow}</p>
      <RiseLines as="h1" className="display text-[clamp(44px,9vw,152px)]" lines={lines} />
      {intro && (
        <Reveal delay={0.3}>
          <p className="mt-8 max-w-2xl text-[18px] leading-relaxed text-charcoal md:text-[21px]">{intro}</p>
        </Reveal>
      )}
    </header>
  );
}

export function Rows({ title, items }: { title: string; items: { head: string; body: ReactNode }[] }) {
  return (
    <section className="wrap grid gap-8 border-t border-line py-14 md:py-20 lg:grid-cols-12">
      <Reveal className="lg:col-span-4">
        <h2 className="display text-[clamp(28px,3.2vw,48px)]">{title}</h2>
      </Reveal>
      <ul className="lg:col-span-8">
        {items.map((it, i) => (
          <li key={it.head} className="border-b border-line first:border-t">
            <Reveal delay={i * 0.04} className="grid gap-2 py-6 md:grid-cols-[1fr_1.6fr] md:gap-8">
              <h3 className="text-[17px] font-semibold tracking-[-0.01em]">{it.head}</h3>
              <div className="text-[15px] leading-relaxed text-charcoal [&_a]:underline [&_a]:underline-offset-4">{it.body}</div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
