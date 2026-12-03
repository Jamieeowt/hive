import Skeleton from "./Skeleton";

// loading placeholder for one MyListingCard
export default function MyListingCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid gap-4 rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-3.5 shadow-[0_8px_24px_rgba(66,55,56,0.08)] sm:grid-cols-[12rem_minmax(0,1fr)] sm:p-4 lg:grid-cols-[13rem_minmax(0,1fr)_15rem]"
    >
      <Skeleton className="aspect-16/10 w-full rounded-xl sm:self-start" />

      <div className="flex min-w-0 flex-col gap-2.5">
        <div className="flex gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-3 w-56" />
      </div>

      <div className="grid content-start gap-2 border-t border-[#D3AF85]/40 pt-4 sm:col-span-2 sm:grid-cols-2 lg:col-span-1 lg:grid-cols-1 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-11 w-full rounded-xl sm:col-span-2 lg:col-span-1" />
      </div>
    </div>
  );
}
