import { TriangleAlert } from "lucide-react";
import EmptyState from "./EmptyState";
import { playButtonSound } from "../utils/buttonSound";

// "Something went wrong" box with a Try again button
export default function ErrorState({
  title = "Something went wrong",
  message = "We couldn't load this right now. Please check your internet connection and try again.",
  onRetry,
  extra,
}) {
  return (
    <div role="alert">
      <EmptyState
        icon={TriangleAlert}
        title={title}
        action={
          <div className="flex flex-col items-center justify-center gap-2 sm:flex-row">
            {onRetry && (
              <button
                type="button"
                onClick={() => {
                  playButtonSound();
                  onRetry();
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[#D3AF85] px-5 py-2.5 font-manrope text-sm font-bold text-[#423738] transition-colors hover:bg-[#FFF3D0] hover:text-[#8E5915]"
              >
                Try again
              </button>
            )}
            {extra}
          </div>
        }
      >
        {message}
      </EmptyState>
    </div>
  );
}
