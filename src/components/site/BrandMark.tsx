/** Takt mark: three beats, the first one accented ("one-two-three"). */
export default function BrandMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="9" className="fill-accent-soft" />
      <circle cx="9.5" cy="16" r="3.6" className="fill-accent-dark" />
      <circle cx="17.5" cy="16" r="2.2" className="fill-accent-deep" />
      <circle cx="24" cy="16" r="2.2" className="fill-accent-deep" />
    </svg>
  );
}
