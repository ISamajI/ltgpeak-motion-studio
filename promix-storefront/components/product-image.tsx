import Image from "next/image";

/**
 * Product photo on the brand's cream ground. When the catalog has no image for
 * a product, a typographic tile is shown instead of a stand-in photo.
 */
export function ProductImage({ src, alt, title, sizes, priority, className = "" }: { src?: string; alt: string; title: string; sizes: string; priority?: boolean; className?: string }) {
  if (!src) {
    return (
      <div className={`flex h-full w-full items-end bg-sand-soft p-5 ${className}`} role="img" aria-label={alt}>
        <span className="display text-[clamp(20px,2.2vw,30px)] text-ink/70">{title}</span>
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-contain ${className}`} />;
}
