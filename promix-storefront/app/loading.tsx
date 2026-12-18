export default function Loading() {
  return (
    <div className="wrap pb-24 pt-28 md:pt-36" role="status" aria-label="Loading">
      <div className="skeleton h-4 w-24 rounded-full" />
      <div className="skeleton mt-6 h-[clamp(48px,9vw,140px)] w-2/3 rounded-2xl" />
      <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <li key={i}>
            <div className="skeleton aspect-[4/5] rounded-2xl" />
            <div className="skeleton mt-4 h-4 w-3/4 rounded-full" />
            <div className="skeleton mt-2 h-3 w-1/3 rounded-full" />
          </li>
        ))}
      </ul>
    </div>
  );
}
