// loading placeholders
export default function Skeleton({ className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`block animate-pulse rounded bg-[#D3AF85]/40 ${className}`}
    />
  );
}
