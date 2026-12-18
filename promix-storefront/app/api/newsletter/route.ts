import { NextResponse } from "next/server";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Newsletter signup. Subscribes to a Klaviyo list when KLAVIYO_PRIVATE_KEY and
 * KLAVIYO_LIST_ID are set. Without them it reports `not_configured` so the UI
 * can say so instead of pretending the signup worked.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { email?: string; consent?: boolean } | null;
  const email = body?.email?.trim() ?? "";
  if (!EMAIL.test(email) || email.length > 254) return NextResponse.json({ ok: false, reason: "invalid_email" }, { status: 400 });
  if (body?.consent !== true) return NextResponse.json({ ok: false, reason: "consent_required" }, { status: 400 });

  const key = process.env.KLAVIYO_PRIVATE_KEY;
  const list = process.env.KLAVIYO_LIST_ID;
  if (!key || !list) return NextResponse.json({ ok: false, reason: "not_configured" });

  const res = await fetch("https://a.klaviyo.com/api/profile-subscription-bulk-create-jobs/", {
    method: "POST",
    headers: { Authorization: `Klaviyo-API-Key ${key}`, revision: "2024-10-15", "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      data: {
        type: "profile-subscription-bulk-create-job",
        attributes: {
          custom_source: "Storefront newsletter",
          profiles: { data: [{ type: "profile", attributes: { email, subscriptions: { email: { marketing: { consent: "SUBSCRIBED" } } } } }] },
        },
        relationships: { list: { data: { type: "list", id: list } } },
      },
    }),
  }).catch(() => null);
  if (!res || !res.ok) return NextResponse.json({ ok: false, reason: "provider_error" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
