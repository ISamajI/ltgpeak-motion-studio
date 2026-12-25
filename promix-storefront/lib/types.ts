export type CategorySlug =
  | "best-sellers"
  | "protein"
  | "creatine"
  | "protein-bars"
  | "vitamins-supplements"
  | "gut-health"
  | "blood-flow"
  | "all";

export interface Variant {
  /** Shopify variant id. Null in the seed catalog, where it is not known. */
  id: number | null;
  title: string;
  /** Price in USD. Null when the live catalog has not been loaded. */
  price: number | null;
  compareAtPrice: number | null;
  available: boolean;
  options: string[];
  image?: string;
}

export interface ProductOption {
  name: string;
  values: string[];
}

export interface Product {
  handle: string;
  title: string;
  /** Short "best for" line shown by Promix under the product name. */
  tagline?: string;
  descriptionHtml?: string;
  images: string[];
  options: ProductOption[];
  variants: Variant[];
  productType?: string;
  tags: string[];
  categories: CategorySlug[];
  /** "live" = synced from the Shopify catalog, "seed" = verified fixture. */
  source: "live" | "seed";
  isNew?: boolean;
  /** Average rating and review count from the store's reviews provider. */
  rating?: { average: number; count: number };
}

export interface Catalog {
  products: Product[];
  source: "live" | "seed";
  collections: Partial<Record<CategorySlug, string[]>>;
}

export interface CartLine {
  key: string;
  handle: string;
  title: string;
  variantId: number | null;
  variantTitle: string;
  price: number | null;
  image?: string;
  quantity: number;
}
