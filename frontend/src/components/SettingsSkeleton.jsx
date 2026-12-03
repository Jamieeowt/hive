import Skeleton from "./Skeleton";

// loading placeholder for the Settings card
export default function SettingsSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="mx-auto w-full max-w-xl rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-5 shadow-[0_8px_24px_rgba(66,55,56,0.08)] sm:p-7"
    >
      <span className="sr-only">Loading your account settings...</span>

      <div aria-hidden="true">
        <Skeleton className="h-8 w-52" />

        <div className="mt-3 flex gap-2">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>

        <Skeleton className="mt-4 h-20 w-full rounded-xl" />

        <div className="mt-5 flex flex-col gap-4">
          {[1, 2, 3, 4, 5, 6].map((field) => (
            <div key={field} className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
          ))}

          <Skeleton className="h-12 w-full rounded-xl" />
        </div>

        <hr className="my-5 border-[#D3AF85]/40" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
    </div>
  );
}
