import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  images: {
    // Images are served straight from Shopify's CDN, which resizes and
    // negotiates WebP/AVIF itself. See lib/image.ts.
    loader: "custom",
    loaderFile: "./lib/image.ts",
  },
};

export default config;
