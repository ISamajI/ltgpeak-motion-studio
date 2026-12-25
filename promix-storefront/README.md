# Promix storefront (concept rebuild)

A headless storefront for Promix Nutrition: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Motion.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

Verified against the live store: the build pulls the real catalog (about 100 supplements and snacks after apparel, merch, samples and hidden items are filtered out), with real prices, variants and photos.

Behind an HTTP proxy, Node's fetch needs `NODE_USE_ENV_PROXY=1` to reach the store at build time.

## How commerce works

| Concern | Where | Notes |
| --- | --- | --- |
| Catalog | `lib/shopify.ts` | Reads the store's public `products.json` and collection endpoints, revalidated every 15 min. No credentials. |
| Fallback | `lib/seed.ts` | Used only when the store is unreachable. Contains names, handles, "best for" lines and image URLs read from the public site. **No prices, variant ids, ratings or label data** — the UI shows "price on product page" rather than a made-up number, and a banner says the build is a preview. |
| Cart | `components/store.tsx` | Client-side, persisted in `localStorage`, synced across tabs. |
| Checkout | `lib/product.ts` → `checkoutUrl` | Shopify cart permalink to the real store checkout. This app never takes payment. With seed data (no variant ids) the button links to the store instead. |
| Reviews | `lib/reviews.ts` | Junip, the provider the store already uses, read with the store's public widget key (`JUNIP_STORE_KEY` overrides it). Ratings show on cards, product pages and in Product JSON-LD. Product pages list every review newest-first, loaded on scroll through `/api/reviews/[handle]`. The homepage shows the latest 5-star verified-buyer reviews and says so. Rewarded reviews are labelled. If Junip is unreachable the UI falls back to the founder's statement. |
| Newsletter | `app/api/newsletter/route.ts` | Posts to Klaviyo when `KLAVIYO_PRIVATE_KEY` + `KLAVIYO_LIST_ID` are set; otherwise the form says it is not connected. |
| Subscriptions | — | Needs the Storefront API (selling plans). Not built; the product page links to the store's subscription page. |

Copy `.env.example` to `.env.local` to configure.

## Content sources

Brand claims (No Artificial Anything, test limits, sourcing, founder quote, 275,000+ customers, GMP, 1% for the Planet, 90 day guarantee) are taken from promixnutrition.com's homepage, Our Standards page and lab-results page. Supplement Facts, ingredients and directions are not reproduced; product pages link to the official label.

The protein calculator uses commonly cited g/kg ranges and is labelled a general estimate. It is not Promix's own calculator.

## Structure

- `app/` — routes: home, `/products/[handle]`, `/collections/[slug]`, `/search`, `/finder`, `/protein-calculator`, `/compare`, `/standards`, `/testing`, `/about`, sitemap, robots.
- `components/` — header + mega menu, drawers (cart, quick add, mobile menu), search overlay, product card/gallery/purchase panel, home sections, motion primitives.
- `lib/` — types, Shopify layer, categories + finder logic, search, image loader (Shopify CDN resizing).

## Before production

Not licensed or approved by Promix as-is. Fonts are Inter Tight + Instrument Serif stand-ins (the live site uses Mr Eaves XL Sans, an Adobe font). The hero uses the store's existing hero photo.
