import { useState } from "react";
import { CheckCircle2, Flag } from "lucide-react";
import ButtonSpinner from "./ButtonSpinner";
import VerificationLock from "./VerificationLock";
import { useSession } from "../context/session";
import { REPORT_REASONS } from "../data/lookups";
import { submitReport } from "../services/mockApi";
import { can } from "../utils/permissions";
import { playButtonSound } from "../utils/buttonSound";

const MAX_DETAILS_LENGTH = 500;

const labelClass = "font-manrope text-sm font-semibold text-[#423738]";

// "Report this Listing" card.  listing = one item from mockListings.js
export default function ReportListingForm({ listing }) {
  const { user } = useSession();
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // keepers do not report their own listing
  if (user.id === listing.keeper.id) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    playButtonSound();
    setSubmitted(false);
    setSubmitError("");

    if (!reason) {
      setError("Please select a reason for your report.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      // BACKEND PLACEHOLDER: submitReport (services/mockApi.js) sends nothing
      // yet. The real one should THROW an Error when the request fails.
      await submitReport({ listingId: listing.id, reason, details });

      setReason("");
      setDetails("");
      setSubmitted(true);
    } catch {
      setSubmitError("We couldn't send your report. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="report-title"
      className="rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-4 shadow-[0_8px_24px_rgba(66,55,56,0.08)] sm:p-5"
    >
      <h2
        id="report-title"
        className="flex items-center gap-2 font-barlow text-lg font-bold text-red-800"
      >
        <Flag size={18} aria-hidden="true" />
        Report this Listing
      </h2>

      {!can(user, "report") ? (
        <div className="mt-3">
          <VerificationLock feature="Reporting a listing" compact />
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-2">
          <p className="font-manrope text-xs leading-5 text-[#5A5248]">
            Suspect a scam, fake photos, or misleading rent terms? Let our team
            know. You are reporting:{" "}
            <span className="font-bold text-[#423738]">{listing.title}</span>
          </p>

          <div className="mt-3 flex flex-col gap-1.5">
            <label htmlFor="report-reason" className={labelClass}>
              Reason
            </label>
            <select
              id="report-reason"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setError("");
              }}
              disabled={isSubmitting}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "report-reason-error" : undefined}
              className={`h-11 w-full rounded-xl border bg-white px-3 font-manrope text-sm text-[#1A141A] outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                error
                  ? "border-red-500 ring-2 ring-red-500/20"
                  : "border-[#D3AF85]/50 focus:border-[#F4B315]"
              }`}
            >
              <option value="" disabled>
                Select a reason...
              </option>
              {REPORT_REASONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {error && (
              <p
                id="report-reason-error"
                role="alert"
                className="font-manrope text-xs text-red-600"
              >
                {error}
              </p>
            )}
          </div>

          <div className="mt-3 flex flex-col gap-1.5">
            <label htmlFor="report-details" className={labelClass}>
              Additional Details{" "}
              <span className="font-normal text-[#8A7C76]">(optional)</span>
            </label>
            <textarea
              id="report-details"
              rows={3}
              maxLength={MAX_DETAILS_LENGTH}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              disabled={isSubmitting}
              placeholder="Provide extra context..."
              className="w-full resize-y rounded-xl border border-[#D3AF85]/50 bg-white px-3 py-2.5 font-manrope text-sm text-[#1A141A] outline-none transition-colors placeholder:text-[#B5A69A] focus:border-[#F4B315] disabled:cursor-not-allowed disabled:opacity-60"
            />
            <p className="ml-auto font-manrope text-xs text-[#8A7C76]">
              {details.length}/{MAX_DETAILS_LENGTH}
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 font-manrope font-bold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <ButtonSpinner />
                Submitting...
              </>
            ) : (
              "Submit Report"
            )}
          </button>

          {submitError && (
            <p role="alert" className="mt-3 font-manrope text-xs text-red-600">
              {submitError}
            </p>
          )}

          {submitted && (
            <p
              role="status"
              className="mt-3 flex items-start gap-2 rounded-xl border border-[#4BB543]/40 bg-[#4BB543]/10 p-3 font-manrope text-xs leading-5 text-[#1F6B1A]"
            >
              <CheckCircle2
                size={16}
                aria-hidden="true"
                className="mt-0.5 shrink-0"
              />
              <span>
                <span className="font-bold">Placeholder:</span> Thank you. Your
                report was not sent anywhere yet. Once the backend is connected,
                it will go to the HIVE team for review.
              </span>
            </p>
          )}
        </form>
      )}
    </section>
  );
}
