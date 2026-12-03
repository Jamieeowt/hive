import Skeleton from "./Skeleton";

function CardShell({ children, className = "" }) {
  return (
    <div
      className={`rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-4 shadow-[0_8px_24px_rgba(66,55,56,0.08)] sm:p-5 ${className}`}
    >
      {children}
    </div>
  );
}

// loading placeholder for Room Details page
export default function RoomDetailsSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading listing details...</span>

      <div aria-hidden="true">
        <Skeleton className="mb-4 h-5 w-40" />

        {/* Top card: photo, tags, title, location */}
        <CardShell className="mb-6 p-3! sm:p-4!">
          <Skeleton className="aspect-16/10 w-full rounded-xl sm:aspect-2/1" />
          <div className="mt-4 flex flex-col gap-3 px-1 pb-1">
            <div className="flex gap-1.5">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-28 rounded-full" />
            </div>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </CardShell>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <div className="flex min-w-0 flex-col gap-6">
            {/* About this Hive */}
            <CardShell>
              <Skeleton className="h-6 w-40" />
              <Skeleton className="mt-3 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-5/6" />
              <div className="mt-5 flex flex-col gap-3">
                {[1, 2, 3, 4, 5].map((row) => (
                  <Skeleton key={row} className="h-4 w-full" />
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {[1, 2, 3, 4].map((chip) => (
                  <Skeleton key={chip} className="h-7 w-24 rounded-full" />
                ))}
              </div>
            </CardShell>

            {/* reviews */}
            <CardShell>
              <Skeleton className="h-6 w-36" />
              <Skeleton className="mt-4 h-32 w-full rounded-xl" />
              <Skeleton className="mt-4 h-20 w-full rounded-xl" />
            </CardShell>
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            {/* price and Keeper */}
            <CardShell>
              <Skeleton className="h-9 w-40" />
              <Skeleton className="mt-2 h-3 w-32" />
              <Skeleton className="mt-6 h-5 w-32" />
              <Skeleton className="mt-2 h-4 w-40" />
              <Skeleton className="mt-5 h-12 w-full rounded-xl" />
            </CardShell>

            {/* report */}
            <CardShell>
              <Skeleton className="h-5 w-36" />
              <Skeleton className="mt-3 h-11 w-full rounded-xl" />
            </CardShell>
          </div>
        </div>
      </div>
    </div>
  );
}
