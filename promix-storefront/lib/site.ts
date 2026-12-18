export const SHOP_DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_DOMAIN || "promixnutrition.com";
export const SHOP_URL = `https://${SHOP_DOMAIN}`;
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/** Real pages on the existing Promix store that this frontend links out to. */
export const EXTERNAL = {
  account: `${SHOP_URL}/account`,
  learn: `${SHOP_URL}/blogs/learn`,
  contact: `${SHOP_URL}/pages/contact`,
  faq: "https://promix-nutrition.gorgias.help/en-US",
  returns: `${SHOP_URL}/policies/refund-policy`,
  subscription: `${SHOP_URL}/pages/subscription`,
  track: `${SHOP_URL}/pages/tracking-page`,
  lotLookup: `${SHOP_URL}/blogs/authenticate-products`,
  mission: `${SHOP_URL}/pages/our-mission`,
  terms: `${SHOP_URL}/pages/terms-conditions`,
  privacy: `${SHOP_URL}/pages/privacy-policy`,
  accessibility: `${SHOP_URL}/pages/accessibility`,
  prop65: `${SHOP_URL}/pages/prop-65-warning`,
  instagram: "https://www.instagram.com/promix/",
  onePercent: "https://www.onepercentfortheplanet.org/",
  product: (handle: string) => `${SHOP_URL}/products/${handle}`,
};

export const HERO_IMAGE = `${SHOP_URL}/cdn/shop/files/promix-nutrition-debloat-hero.jpg?v=1706633537`;

export const NO_LIST = [
  "No Glyphosate",
  "No Gums",
  "No Gluten",
  "No Soy",
  "No Antibiotics",
  "No Hormones",
  "No GMOs",
  "No Fillers",
  "No Artificial Anything",
];

export const FDA_NOTE =
  "These statements have not been evaluated by the Food and Drug Administration. This product is not intended to diagnose, treat, cure or prevent any disease.";

export function money(n: number | null | undefined) {
  if (n == null) return null;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}
