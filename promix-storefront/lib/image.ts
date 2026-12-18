/**
 * next/image loader for Shopify CDN assets. Shopify resizes on the fly with
 * `width` and serves WebP/AVIF by content negotiation, so the browser talks
 * to the CDN directly and no optimizer runs on our server.
 */
export default function shopifyLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (!src.includes("/cdn/shop/") && !src.includes("cdn.shopify.com")) return src;
  const clean = stripSize(src);
  const joiner = clean.includes("?") ? "&" : "?";
  return `${clean}${joiner}width=${width}${quality ? `&quality=${quality}` : ""}`;
}

/** Remove legacy `_480x` style size suffixes so we always request from the master. */
export function stripSize(src: string) {
  return src.replace(/_(\d+x\d*|\d*x\d+)(\.(?:png|jpe?g|webp|gif))/i, "$2");
}

/**
 * Shopify lists assets on cdn.shopify.com; the same files are served from the
 * store's own domain under /cdn/shop/. Using the store domain keeps images on
 * one origin (one connection, and it works behind strict network allowlists).
 */
export function firstParty(src: string, shopUrl: string) {
  return stripSize(src).replace(/^https?:\/\/cdn\.shopify\.com\/s\/files\/\d+\/\d+\/\d+\/(files|products)\//, `${shopUrl}/cdn/shop/$1/`);
}
