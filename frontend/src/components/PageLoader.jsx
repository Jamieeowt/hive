import { LoaderCircle } from "lucide-react";

// full-area loader
export default function PageLoader({ label = "Loading..." }) {
  return (
    <div
      role="status"
      className="flex min-h-[50svh] flex-col items-center justify-center gap-3 text-center"
    >
      <LoaderCircle
        size={36}
        className="animate-spin text-[#E59312]"
        aria-hidden="true"
      />
      <p className="font-manrope text-sm font-semibold text-[#423738]">
        {label}
      </p>
    </div>
  );
}
