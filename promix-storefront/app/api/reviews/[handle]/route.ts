import { NextResponse } from "next/server";
import { getProductReviews } from "@/lib/reviews";

/** Paged product reviews for the client-side review list. Cached at the edge. */
export async function GET(req: Request, { params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  if (!/^[a-z0-9-]{1,120}$/.test(handle)) return NextResponse.json({ reviews: [], next: null }, { status: 400 });
  const after = new URL(req.url).searchParams.get("after");
  const data = await getProductReviews(handle, after && after.length < 400 ? after : null);
  return NextResponse.json(data, { headers: { "cache-control": "public, s-maxage=1800, stale-while-revalidate=86400" } });
}
