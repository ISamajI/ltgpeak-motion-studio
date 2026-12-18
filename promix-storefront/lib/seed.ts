import type { Product } from "./types";
import { SHOP_URL } from "./site";

/**
 * Verified seed catalog.
 *
 * Everything here was read from the public promixnutrition.com homepage and
 * "Our Standards" page: product names, handles, the short "best for" lines and
 * image URLs. Prices, variant ids, ratings and supplement facts were NOT
 * available without catalog access, so they are deliberately left empty —
 * the UI never shows a number that was not read from the store.
 *
 * When lib/shopify.ts can reach the store, this file is only used to add the
 * taglines to the live products.
 */
const f = (path: string) => `${SHOP_URL}/cdn/shop/${path}`;

type Seed = Omit<Product, "options" | "variants" | "source" | "tags"> & { tags?: string[] };

const seeds: Seed[] = [
  {
    handle: "debloat-prebiotic-probiotic",
    title: "Debloat: Prebiotic + Probiotic Florida Orange",
    tagline: "Bloating, gut health",
    images: [
      f("files/promix-debloat-probiotic-and-prebiotic-single-serve-stick-packet-florida-orange-1.png?v=1762197989"),
      f("files/promix-nutrition-debloat-probiotic-and-prebiotic-single-serve-stick-packet-florida-orange-3.png?v=1717609632"),
    ],
    categories: ["best-sellers", "gut-health", "vitamins-supplements"],
  },
  {
    handle: "creatine",
    title: "Non-GMO Creatine",
    tagline: "Building muscle and improving performance",
    images: [
      f("products/promix-unflavored-creatine.png?v=1762197909"),
      f("products/Creatin_Unflavored_2013_EDITED_N.png?v=1722971546"),
    ],
    categories: ["best-sellers", "creatine"],
  },
  {
    handle: "blood-flow-berry-beets",
    title: "Blood Flow Berry Beets",
    tagline: "Enhance blood flow, lower blood pressure",
    images: [
      f("files/1-promix-blood-flow-berry-beets-stick-packs.png?v=1741021504"),
      f("files/2-promix-blood-flow-berry-beets-stick-packs-swatch.png?v=1741021504"),
    ],
    categories: ["best-sellers", "blood-flow"],
  },
  {
    handle: "watermelon-debloat-prebiotic-probiotic",
    title: "Fresh Watermelon Debloat: Prebiotic + Probiotic",
    tagline: "Bloating, gut health",
    images: [
      f("files/promix-debloat-kelly-fresh-watermelon-stick-pack.png?v=1754932849"),
      f("files/promix-debloat-kelly-fresh-watermelon-pile.png?v=1773419363"),
    ],
    categories: ["best-sellers", "gut-health", "vitamins-supplements"],
  },
  {
    handle: "rich-chocolate-grass-fed-beef-protein-isolate",
    title: "Rich Chocolate Grass-fed Beef Protein Isolate",
    tagline: "Balanced muscle, joint and gut health",
    images: [
      f("files/promix-beef-protein-isolate-chocolate-30svg.png?v=1794332363"),
      f("files/promix-beef-protein-isolate-chocolate-powder.png?v=1794332363"),
    ],
    categories: ["protein"],
    isNew: true,
  },
  {
    handle: "zinc-balance",
    title: "Zinc Balance",
    tagline: "Hormonal, metabolic health",
    images: [f("files/1promix-zinc-balance-vitamins.png?v=1793979349")],
    categories: ["vitamins-supplements"],
    isNew: true,
  },
  {
    handle: "banana-cream-whey-protein-isolate-powder",
    title: "Banana Cream Whey Protein Isolate Powder",
    tagline: "Building muscle and improving recovery",
    images: [f("files/promix-grass-fed-whey-isolate-banana-cream-30svg.png?v=1793224124")],
    categories: ["protein"],
    isNew: true,
  },
  {
    handle: "caramel-protein-puff-bars",
    title: "Caramel Protein Puff Bars",
    tagline: "Curbing cravings and supporting recovery",
    images: [f("files/1promix-whey-protein-puff-bar-caramel.png?v=1792171276")],
    categories: ["protein-bars"],
    isNew: true,
  },
  // Named on the Our Standards page. No imagery was available for these.
  {
    handle: "one-ingredient-whey-protein-powder",
    title: "One Ingredient Whey",
    tagline: "Grass-fed whey and nothing else",
    images: [],
    categories: ["protein"],
  },
  {
    handle: "unflavored-whey-protein-isolate",
    title: "Unflavored Whey Isolate",
    tagline: "Milk of grass-fed cows. No sweetener at all",
    images: [],
    categories: ["protein"],
  },
  {
    handle: "unflavored-vegan-protein-powder",
    title: "Vegan Protein",
    tagline: "Made from Canadian yellow peas",
    images: [],
    categories: ["protein"],
  },
  {
    handle: "grass-fed-beef-protein-isolate",
    title: "Grass-Fed Beef Protein Isolate",
    tagline: "EU-sourced cattle, grass-fed and grass-finished",
    images: [],
    categories: ["protein"],
  },
  {
    handle: "unflavored-collagen-peptides",
    title: "Collagen Peptides",
    tagline: "From grass-fed Brazilian cattle",
    images: [],
    categories: ["protein", "vitamins-supplements"],
  },
];

export const SEED_PRODUCTS: Product[] = seeds.map((s) => ({
  ...s,
  tags: s.tags ?? [],
  options: [],
  variants: [{ id: null, title: "Default", price: null, compareAtPrice: null, available: true, options: [] }],
  source: "seed",
}));

export const SEED_TAGLINES: Record<string, string> = Object.fromEntries(
  seeds.filter((s) => s.tagline).map((s) => [s.handle, s.tagline as string]),
);

export const SEED_BEST_SELLERS = seeds.filter((s) => s.categories.includes("best-sellers")).map((s) => s.handle);
export const SEED_NEW = seeds.filter((s) => s.isNew).map((s) => s.handle);
