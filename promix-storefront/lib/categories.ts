import type { CategorySlug, Product } from "./types";

export interface Category {
  slug: CategorySlug;
  name: string;
  blurb: string;
  /** Handle of the matching collection on the Shopify store, when one exists. */
  shopifyCollection?: string;
  /** Fallback matcher used when the collection cannot be loaded. */
  match?: (p: Pick<Product, "title" | "productType" | "tags">) => boolean;
}

const has = (p: Pick<Product, "title" | "productType" | "tags">, re: RegExp) =>
  re.test(p.title) || re.test(p.productType ?? "") || p.tags.some((t) => re.test(t));

export const CATEGORIES: Category[] = [
  {
    slug: "best-sellers",
    name: "Best Sellers",
    blurb: "Everyone's favorites.",
    shopifyCollection: "best-supplement-sellers",
  },
  {
    slug: "protein",
    name: "Protein",
    blurb: "Grass-fed whey, beef isolate, collagen and plant protein.",
    shopifyCollection: "protein-supplements",
    match: (p) => has(p, /whey|protein|collagen|casein/i) && !has(p, /\bbars?\b|puff/i),
  },
  {
    slug: "creatine",
    name: "Creatine",
    blurb: "One ingredient. Micronized creatine monohydrate.",
    match: (p) => has(p, /creatine/i),
  },
  {
    slug: "protein-bars",
    name: "Protein Bars",
    blurb: "Protein snacks with nothing artificial.",
    shopifyCollection: "protein-snacks",
    match: (p) => has(p, /\bbars?\b|puff/i),
  },
  {
    slug: "vitamins-supplements",
    name: "Vitamins & Supplements",
    blurb: "Daily essentials, held to the same standards.",
    shopifyCollection: "nutritional-supplements",
    match: (p) => has(p, /vitamin|zinc|magnesium|liposomal|electrolyte|omega|debloat|probiotic/i),
  },
  {
    slug: "gut-health",
    name: "Gut Health",
    blurb: "Debloat: prebiotic + probiotic.",
    match: (p) => has(p, /debloat|probiotic|prebiotic|gut/i),
  },
  {
    slug: "blood-flow",
    name: "Blood Flow",
    blurb: "Berry Beets and the Blood Flow line.",
    shopifyCollection: "heart-health",
    match: (p) => has(p, /blood flow|beets?/i),
  },
  {
    slug: "all",
    name: "Shop All",
    blurb: "The full Promix range.",
    shopifyCollection: "all-health-products",
    match: () => true,
  },
];

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);

/** Interest groups used by the product finder. Editorial grouping, not advice. */
export const INTERESTS = [
  { id: "protein", label: "Protein", line: "Powders built around a named protein source.", test: /whey|protein isolate|vegan protein|beef protein|casein/i },
  { id: "recovery", label: "Recovery", line: "What Promix positions for after training.", test: /recovery|collagen|electrolyte|glutamine|bcaa/i },
  { id: "everyday", label: "Everyday nutrition", line: "Daily staples you take without thinking.", test: /debloat|zinc|vitamin|collagen|liposomal|magnesium|fish oil|greens|d3/i },
  { id: "convenience", label: "Convenience", line: "Bars and single-serve stick packs.", test: /bars?\b|puff|stick|debloat|beets|electrolyte/i },
  { id: "performance", label: "Performance", line: "For the work itself.", test: /creatine|performance|blood flow|beets|pre-?workout|muscle support|energy/i },
] as const;

export type InterestId = (typeof INTERESTS)[number]["id"];

export function productsForInterest(products: Product[], id: InterestId) {
  const interest = INTERESTS.find((i) => i.id === id)!;
  return products.filter((p) => interest.test.test(`${p.title} ${p.tagline ?? ""} ${p.productType ?? ""} ${p.tags.join(" ")}`));
}
