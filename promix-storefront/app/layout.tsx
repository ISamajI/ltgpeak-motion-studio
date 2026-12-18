import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter-tight";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import { StoreProvider } from "@/components/store";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CartDrawer, CompareTray, QuickAddDrawer, SearchOverlay } from "@/components/overlays";
import { getCatalog, getCategoryProducts } from "@/lib/shopify";
import { lite } from "@/lib/product";
import { EXTERNAL, HERO_IMAGE, SHOP_URL, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Promix Nutrition — No Artificial Anything™", template: "%s | Promix Nutrition" },
  description: "Grass-fed protein, creatine, protein bars and daily supplements. No artificial anything, no GMOs, no gums, no fillers. Every product third-party tested.",
  openGraph: { type: "website", siteName: "Promix Nutrition", images: [{ url: `${HERO_IMAGE}&width=1200`, width: 1200, height: 630, alt: "Promix Nutrition" }] },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#fdf6eb", width: "device-width", initialScale: 1 };

const organization = {
  "@context": "https://schema.org",
  "@type": ["Organization", "OnlineStore"],
  name: "Promix Nutrition",
  url: SHOP_URL,
  foundingDate: "2011",
  founder: { "@type": "Person", name: "Albert Matheny", jobTitle: "Founder and CEO" },
  sameAs: [EXTERNAL.instagram],
  address: { "@type": "PostalAddress", streetAddress: "2613 NW 24th Terrace", addressLocality: "Gainesville", addressRegion: "FL", postalCode: "32605", addressCountry: "US" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [catalog, best] = await Promise.all([getCatalog(), getCategoryProducts("best-sellers")]);
  const all = catalog.products.map(lite);
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <Header featured={best.slice(0, 4).map(lite)} seed={catalog.source === "seed"} />
          <main id="main">{children}</main>
          <Footer />
          <CartDrawer />
          <QuickAddDrawer />
          <SearchOverlay products={all} />
          <CompareTray products={all} />
        </StoreProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      </body>
    </html>
  );
}
