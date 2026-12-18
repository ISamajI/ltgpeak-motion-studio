import Link from "next/link";
import { NewsletterForm } from "./newsletter";
import { InstagramIcon } from "./icons";
import { EXTERNAL, FDA_NOTE } from "@/lib/site";

type L = { label: string; href: string; external?: boolean };
const cols: { title: string; links: L[] }[] = [
  {
    title: "Shop",
    links: [
      { label: "Shop all", href: "/collections/all" },
      { label: "Best sellers", href: "/collections/best-sellers" },
      { label: "Protein", href: "/collections/protein" },
      { label: "Creatine", href: "/collections/creatine" },
      { label: "Protein bars", href: "/collections/protein-bars" },
      { label: "Vitamins & supplements", href: "/collections/vitamins-supplements" },
    ],
  },
  {
    title: "Promix",
    links: [
      { label: "About Promix", href: "/about" },
      { label: "Our standards", href: "/standards" },
      { label: "Third-party testing", href: "/testing" },
      { label: "Learn", href: EXTERNAL.learn, external: true },
      { label: "Product finder", href: "/finder" },
      { label: "Protein calculator", href: "/protein-calculator" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Contact", href: EXTERNAL.contact, external: true },
      { label: "FAQ", href: EXTERNAL.faq, external: true },
      { label: "Shipping & returns", href: EXTERNAL.returns, external: true },
      { label: "Track order", href: EXTERNAL.track, external: true },
      { label: "Subscriptions", href: EXTERNAL.subscription, external: true },
      { label: "Account", href: EXTERNAL.account, external: true },
    ],
  },
];

export function Footer() {
  return (
    <footer className="on-dark bg-ink text-paper">
      <div className="wrap grid gap-14 py-16 md:py-24 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="display text-[clamp(34px,4.4vw,64px)]">
            Stay <span className="serif">connected.</span>
          </p>
          <p className="mb-8 mt-4 max-w-sm text-[15px] text-paper/60">New product drops, restocks, and more.</p>
          <NewsletterForm dark compact />
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7 lg:pl-16">
          {cols.map((col) => (
            <div key={col.title}>
              <h2 className="mb-5 text-[11px] font-medium uppercase tracking-[0.22em] text-paper/50">{col.title}</h2>
              <ul className="space-y-3 text-[14px]">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.external ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-paper/85 transition-colors hover:text-paper">
                        {l.label}
                      </a>
                    ) : (
                      <Link href={l.href} className="text-paper/85 transition-colors hover:text-paper">
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="overflow-hidden border-y border-paper/15" aria-hidden>
        <p className="display whitespace-nowrap py-6 text-center text-[clamp(64px,17vw,280px)] leading-[0.8] text-paper/[0.07]">Promix</p>
      </div>
      <div className="wrap flex flex-col gap-6 py-8 text-[12px] text-paper/50">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Promix Nutrition. Gainesville, FL.</p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <li><a href={EXTERNAL.terms} target="_blank" rel="noopener noreferrer" className="hover:text-paper">Terms</a></li>
            <li><a href={EXTERNAL.privacy} target="_blank" rel="noopener noreferrer" className="hover:text-paper">Privacy</a></li>
            <li><a href={EXTERNAL.accessibility} target="_blank" rel="noopener noreferrer" className="hover:text-paper">Accessibility</a></li>
            <li><a href={EXTERNAL.prop65} target="_blank" rel="noopener noreferrer" className="hover:text-paper">Prop 65</a></li>
            <li>
              <a href={EXTERNAL.instagram} target="_blank" rel="noopener noreferrer" aria-label="Promix on Instagram" className="inline-grid h-9 w-9 place-items-center rounded-full border border-paper/25 text-paper hover:bg-paper hover:text-ink">
                <InstagramIcon />
              </a>
            </li>
          </ul>
        </div>
        <p className="max-w-4xl leading-relaxed">{FDA_NOTE} For best results supplements should be taken as directed over time, in conjunction with a healthy diet and regular exercise program. Results may vary.</p>
      </div>
    </footer>
  );
}
