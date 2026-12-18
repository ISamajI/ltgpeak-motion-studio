import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[80svh] flex-col items-start justify-center gap-6 pt-24">
      <p className="eyebrow">404</p>
      <h1 className="display text-[clamp(48px,9vw,150px)]">
        Nothing <span className="serif">here.</span>
      </h1>
      <p className="max-w-md text-charcoal">That page doesn&rsquo;t exist, or the product has moved.</p>
      <div className="flex gap-3">
        <Link href="/collections/all" className="btn-dark">Shop all</Link>
        <Link href="/" className="btn-line">Home</Link>
      </div>
    </div>
  );
}
