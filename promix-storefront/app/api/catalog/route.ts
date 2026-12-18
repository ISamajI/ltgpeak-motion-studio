import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/shopify";
import { slim } from "@/lib/product";

export const revalidate = 900;

/** Slim catalog for client-side search and compare. Fetched on demand, not shipped with every page. */
export async function GET() {
  const { products } = await getCatalog();
  return NextResponse.json(products.map(slim), { headers: { "cache-control": "public, s-maxage=900, stale-while-revalidate=3600" } });
}
