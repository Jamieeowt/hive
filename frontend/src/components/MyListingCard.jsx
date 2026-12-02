import { useState } from "react";
import { Link } from "react-router-dom";
import { LoaderCircle, MapPin } from "lucide-react";
import ListingImage from "./ListingImage";
import Tag from "./Tag";
import { formatPesoWhole } from "../utils/formatters";
import { playButtonSound } from "../utils/buttonSound";

// Colour of the status tag.
const STATUS_TONES = {
  Available: "green",
  Occupied: "honey",
  Removed: "gray",
  "Taken Down": "red",
};

// A Keeper can only pick these three (same as the backend allows).
// "Taken Down" is set by an Admin, so it is not in this list.
const STATUS_CHOICES = [
  { value: "Available", label: "Available" },
  { value: "Occupied", label: "Occupied" },
  { value: "Removed", label: "Archived (Removed)" },
];

const outlineButtonClass =
  "flex h-11 w-full items-center justify-center rounded-xl border border-[#D3AF85] px-4 text-center font-manrope text-sm font-bold text-[#423738] transition-colors hover:bg-[#FFF3D0] hover:text-[#8E5915] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E5915] focus-visible:ring-offset-2";

const selectClass =
  "h-11 w-full rounded-xl border border-[#D3AF85]/50 bg-white px-3 font-manrope text-sm text-[#1A141A] outline-none transition-colors focus:border-[#F4B315]";

// One listing in My Listings.
//   listing        - one item from mockListings.js
//   status         - the current status (the page keeps track of changes)
//   onUpdateStatus - async (listingId, newStatus)
export default function MyListingCard({ listing, status, onUpdateStatus }) {
  const { property } = listing;
  const [selected, setSelected] = useState(status);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const titleId = `my-listing-title-${listing.id}`;
  const selectId = `my-listing-status-${listing.id}`;
  const isLocked = status === "Taken Down";

  async function handleUpdate(event) {
    event.preventDefault();
    playButtonSound();
    setIsSaving(true);
    setNotice("");
    setError("");

    try {
      await onUpdateStatus(listing.id, selected);
      setNotice(
        "Placeholder: the status changed on this screen only. Nothing was saved yet.",
      );
    } catch {
      setError("We could not update the status. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <article
      aria-labelledby={titleId}
      className="grid gap-4 rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-3.5 shadow-[0_8px_24px_rgba(66,55,56,0.08)] sm:grid-cols-[12rem_minmax(0,1fr)] sm:p-4 lg:grid-cols-[13rem_minmax(0,1fr)_15rem]"
    >
      {/* Picture */}
      <div className="overflow-hidden rounded-xl border border-[#D3AF85]/40 sm:self-start">
        <ListingImage
          src={listing.photos[0]}
          alt={`Photo of ${listing.title}`}
          className="aspect-16/10"
        />
      </div>

      {/* Details */}
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <Tag tone={STATUS_TONES[status] ?? "gray"}>{status}</Tag>
          <span className="font-manrope text-xs text-[#5A5248]">
            {property.housingType} • {listing.purpose} • {listing.furnish}
          </span>
        </div>

        <h2
          id={titleId}
          className="wrap-break-word font-barlow text-xl font-bold leading-snug text-[#1A141A]"
        >
          {listing.title}
        </h2>

        <p className="flex items-start gap-1.5 font-manrope text-sm leading-5 text-[#5A5248]">
          <MapPin size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            <span className="font-bold text-[#423738]">{property.name}</span> —{" "}
            {property.address}
          </span>
        </p>

        <p className="font-barlow text-xl font-extrabold text-[#C46F00]">
          {formatPesoWhole(listing.monthlyRent)}{" "}
          <span className="font-manrope text-xs font-medium text-[#5A5248]">
            / month
          </span>
          {listing.assocDues > 0 && (
            <span className="ml-1 font-manrope text-xs font-medium text-[#5A5248]">
              (+ {formatPesoWhole(listing.assocDues)} dues)
            </span>
          )}
        </p>

        <p className="font-manrope text-xs text-[#5A5248]">
          Max Tenants:{" "}
          <span className="font-bold text-[#1A141A]">{listing.noTenant}</span> •
          Rating:{" "}
          {/* BACKEND PLACEHOLDER: show the real verified-review rating here. */}
          <span className="font-bold text-[#1A141A]">
            No verified reviews yet
          </span>
        </p>
      </div>

      {/* Actions */}
      <div className="grid min-w-0 content-start gap-2 border-t border-[#D3AF85]/40 pt-4 sm:col-span-2 sm:grid-cols-2 lg:col-span-1 lg:grid-cols-1 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
        <Link
          to={`/hives/${listing.id}`}
          onClick={playButtonSound}
          className={outlineButtonClass}
        >
          View Public Page
          <span className="sr-only"> of {listing.title}</span>
        </Link>

        {isLocked ? (
          <p className="rounded-xl border border-dashed border-[#D3AF85] bg-[#FFF9E8] p-3 text-center font-manrope text-xs leading-5 text-[#8E5915] sm:col-span-2 lg:col-span-1">
            Locked by Admin moderation. This listing can&apos;t be edited.
          </p>
        ) : (
          <>
            <Link
              to={`/my-listings/${listing.id}/edit`}
              onClick={playButtonSound}
              className={outlineButtonClass}
            >
              Edit Details &amp; Photos
              <span className="sr-only"> of {listing.title}</span>
            </Link>

            <form
              onSubmit={handleUpdate}
              className="flex flex-col gap-2 sm:col-span-2 lg:col-span-1"
            >
              <label htmlFor={selectId} className="sr-only">
                Listing status for {listing.title}
              </label>
              <select
                id={selectId}
                value={selected}
                onChange={(event) => setSelected(event.target.value)}
                className={selectClass}
              >
                {STATUS_CHOICES.map((choice) => (
                  <option key={choice.value} value={choice.value}>
                    {choice.label}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                disabled={isSaving || selected === status}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1A141A] px-4 font-manrope text-sm font-bold text-[#FFFCF5] transition-colors hover:bg-[#423738] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E5915] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <>
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    Updating...
                  </>
                ) : (
                  "Update Status"
                )}
              </button>

              {notice && (
                <p
                  role="status"
                  className="rounded-xl border border-[#D3AF85]/50 bg-[#FFF9E8] p-2.5 font-manrope text-xs leading-5 text-[#8E5915]"
                >
                  {notice}
                </p>
              )}

              {error && (
                <p role="alert" className="font-manrope text-xs text-red-600">
                  {error}
                </p>
              )}
            </form>
          </>
        )}
      </div>
    </article>
  );
}
