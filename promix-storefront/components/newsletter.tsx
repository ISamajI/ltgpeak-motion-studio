"use client";
import { useId, useState } from "react";
import { ArrowIcon, CheckIcon } from "./icons";
import { EXTERNAL } from "@/lib/site";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function NewsletterForm({ dark, compact }: { dark?: boolean; compact?: boolean }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "done" | "offline">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) return setError("Enter a valid email address.");
    if (!consent) return setError("Please confirm you'd like to receive emails.");
    setError(null);
    setState("loading");
    try {
      const res = await fetch("/api/newsletter", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: email.trim(), consent }) });
      const data = (await res.json()) as { ok: boolean; reason?: string };
      if (data.ok) setState("done");
      else if (data.reason === "not_configured") setState("offline");
      else {
        setState("idle");
        setError("Something went wrong. Please try again.");
      }
    } catch {
      setState("idle");
      setError("Something went wrong. Please try again.");
    }
  }

  const line = dark ? "border-paper/40 focus-within:border-paper" : "border-ink/30 focus-within:border-ink";
  const muted = dark ? "text-paper/60" : "text-stone";

  if (state === "done")
    return (
      <p role="status" className="flex items-center gap-2 text-[15px]">
        <CheckIcon /> You&rsquo;re on the list. Check your inbox to confirm.
      </p>
    );
  if (state === "offline")
    return (
      <p role="status" className={`max-w-md text-[14px] leading-relaxed ${muted}`}>
        Your address looks good, but email signup isn&rsquo;t connected in this preview build, so nothing was sent or stored. It goes live once the Klaviyo keys are set.
      </p>
    );

  return (
    <form onSubmit={submit} noValidate className="w-full max-w-xl">
      <div className={`flex items-center border-b pb-2 transition-colors ${line}`}>
        <label htmlFor={`${id}-email`} className="sr-only">
          Email address
        </label>
        <input id={`${id}-email`} type="email" inputMode="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className={`w-full bg-transparent outline-none ${compact ? "h-11 text-[15px]" : "h-14 text-[clamp(18px,2.2vw,26px)]"} ${dark ? "placeholder:text-paper/35" : "placeholder:text-ink/30"}`} />
        <button type="submit" disabled={state === "loading"} aria-label="Sign up" className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors ${dark ? "bg-paper text-ink hover:bg-sand" : "bg-ink text-paper hover:bg-charcoal"}`}>
          {state === "loading" ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <ArrowIcon />}
        </button>
      </div>
      <label className={`mt-4 flex cursor-pointer items-start gap-3 text-[12px] leading-relaxed ${muted}`}>
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-current" />
        <span>
          Yes, email me product updates and new releases from Promix. Unsubscribe at any time. See the{" "}
          <a href={EXTERNAL.privacy} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            Privacy Policy
          </a>
          .
        </span>
      </label>
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-3 text-[13px] font-medium">
          {error}
        </p>
      )}
    </form>
  );
}
