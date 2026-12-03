import Skeleton from "./Skeleton";
import BeestieCardSkeleton from "./BeestieCardSkeleton";

// loading placeholder for the whole Find a Beestie! page
export default function BeestiePageSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading Beesties...</span>

      <div aria-hidden="true">
        {/* page title */}
        <div className="mb-6 space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>

        {/* your profile card */}
        <div className="mb-4 flex items-start gap-3 rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-3.5 shadow-[0_8px_24px_rgba(66,55,56,0.08)] sm:max-w-xl">
          <Skeleton className="h-14 w-14 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>

        {/* filter button + count */}
        <div className="mb-4 flex items-center gap-4">
          <Skeleton className="h-11 w-28 rounded-xl" />
          <Skeleton className="h-4 w-40" />
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <li key={item} className="flex min-w-0">
              <BeestieCardSkeleton />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
