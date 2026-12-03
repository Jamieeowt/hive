import { useEffect, useRef } from "react";
import { LoaderCircle } from "lucide-react";
import HiveButton from "./HiveButton";
import { playButtonSound } from "../utils/buttonSound";

// "Are you sure you want to log out?" pop-up modal
export default function LogoutConfirmModal({
  isOpen,
  isLoggingOut = false,
  error = "",
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);

  useEffect(() => {
    if (isOpen) cancelRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape" && !isLoggingOut) {
        onCancel();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const buttons = dialogRef.current.querySelectorAll(
          "button:not([disabled])",
        );
        if (buttons.length === 0) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoggingOut, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-[#1A141A]/60 px-5 py-8"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isLoggingOut) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-title"
        className="w-full max-w-sm rounded-2xl border border-[#D3AF85]/50 bg-[#FFF9E8] p-6 text-center shadow-2xl sm:p-8"
      >
        <h2
          id="logout-title"
          className="font-barlow text-xl font-bold text-[#1A141A] sm:text-2xl"
        >
          Are you sure you want to log out?
        </h2>

        {error && (
          <p role="alert" className="mt-3 font-manrope text-xs text-red-600">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2">
          <HiveButton
            variant="danger"
            marginTop={false}
            disabled={isLoggingOut}
            onClick={onConfirm}
          >
            {isLoggingOut ? (
              <>
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                  aria-hidden="true"
                />
                Logging out...
              </>
            ) : (
              "Log Out"
            )}
          </HiveButton>

          <button
            ref={cancelRef}
            type="button"
            disabled={isLoggingOut}
            onClick={() => {
              playButtonSound();
              onCancel();
            }}
            className="h-12 w-full rounded-xl border border-[#D3AF85] px-5 font-manrope font-bold text-[#423738] transition-colors hover:bg-[#FFF3D0] hover:text-[#8E5915] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
