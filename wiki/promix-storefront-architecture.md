# Promix storefront architecture

Headless Next.js frontend in `promix-storefront/` that reads a Shopify store's public catalog and hands checkout back to Shopify.

- Catalog comes from public `products.json`; a verified seed is the fallback. See [[verified-seed-catalog]].
- Cart is client-side; checkout uses a Shopify cart permalink, so no payment is handled here.
- Reviews, newsletter and subscriptions are integration points, not faked.

Related: [[code-driven-motion-design]]
