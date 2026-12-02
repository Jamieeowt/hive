import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import HiveFilters from "../../components/HiveFilters";
import HiveCard from "../../components/HiveCard";
import EmptyState from "../../components/EmptyState";
import { MOCK_LISTINGS } from "../../data/mockListings";
import { getRatingSummary } from "../../data/mockReviews";
import {
  DEFAULT_FILTERS,
  filterListings,
  validateBudget,
  countActiveFilters,
} from "../../utils/listingFilters";
import { playButtonSound } from "../../utils/buttonSound";

// BACKEND PLACEHOLDER: listings (with their rating) will come from the API.
const LISTINGS = MOCK_LISTINGS.map((listing) => ({
  ...listing,
  rating: getRatingSummary(listing.id),
}));

// "Laptop or bigger" screen (same breakpoint as Tailwind's "lg").
const LAPTOP_QUERY = "(min-width: 1024px)";

function isLaptopOrBigger() {
  return window.matchMedia(LAPTOP_QUERY).matches;
}

export default function HivesHub() {
  // "draft" = what the person is typing; "applied" = what is actually used
  // after pressing Apply.
  const [draft, setDraft] = useState(DEFAULT_FILTERS);
  const [applied, setApplied] = useState(DEFAULT_FILTERS);
  const [filterError, setFilterError] = useState("");

  // The filter panel starts OPEN on laptops/desktops and CLOSED on phones and
  // tablets. To start closed everywhere, change this to: useState(false)
  const [filtersOpen, setFiltersOpen] = useState(isLaptopOrBigger);

  const results = filterListings(LISTINGS, applied);
  const activeCount = countActiveFilters(applied);

  function updateDraft(field, value) {
    setDraft((previous) => ({ ...previous, [field]: value }));
    if (field === "budgetMin" || field === "budgetMax") setFilterError("");
  }

  function toggleDraft(field, value) {
    setDraft((previous) => ({
      ...previous,
      [field]: previous[field].includes(value)
        ? previous[field].filter((item) => item !== value)
        : [...previous[field], value],
    }));
  }

  function handleApply() {
    const message = validateBudget(draft);
    setFilterError(message);
    if (message) return;

    setApplied(draft);

    // On phones/tablets the panel sits above the results, so fold it away.
    if (!isLaptopOrBigger()) setFiltersOpen(false);
  }

  function handleReset() {
    setDraft(DEFAULT_FILTERS);
    setApplied(DEFAULT_FILTERS);
    setFilterError("");
  }

  return (
    <>
      <PageHeader
        title="Hives Hub"
        subtitle="Find dormitories near PUP Main."
      />

      {/* Filter button (left, under the title) + result count */}
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
          aria-controls="hive-filters"
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 font-manrope text-sm font-bold transition-colors hover:bg-[#FFF3D0] ${
            filtersOpen
              ? "border-[#E59312] bg-[#FFF3D0] text-[#8E5915]"
              : "border-[#D3AF85]/60 bg-[#FFFCF5] text-[#423738]"
          }`}
        >
          <SlidersHorizontal size={18} aria-hidden="true" />
          Filters{activeCount > 0 ? ` (${activeCount})` : ""}
        </button>

        <p
          role="status"
          className="font-manrope text-sm font-semibold text-[#423738]"
        >
          Showing {results.length} available{" "}
          {results.length === 1 ? "listing" : "listings"}
        </p>
      </div>

      <div
        className={
          filtersOpen
            ? "lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start lg:gap-6"
            : ""
        }
      >
        <aside
          id="hive-filters"
          aria-label="Listing filters"
          hidden={!filtersOpen}
          className="mb-4 lg:mb-0"
        >
          <HiveFilters
            values={draft}
            onChange={updateDraft}
            onToggle={toggleDraft}
            onApply={handleApply}
            onReset={handleReset}
            error={filterError}
          />
        </aside>

        <section aria-label="Available listings" className="min-w-0">
          {results.length > 0 ? (
            <ul
              className={`grid gap-4 sm:grid-cols-2 ${
                filtersOpen ? "xl:grid-cols-3" : "lg:grid-cols-3"
              }`}
            >
              {results.map((listing) => (
                <li key={listing.id} className="flex min-w-0">
                  <HiveCard listing={listing} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={Search}
              title="No hives match your filters"
              action={
                <button
                  type="button"
                  onClick={() => {
                    playButtonSound();
                    handleReset();
                  }}
                  className="rounded-xl border border-[#D3AF85] px-5 py-2.5 font-manrope text-sm font-bold text-[#423738] transition-colors hover:bg-[#FFF3D0] hover:text-[#8E5915]"
                >
                  Reset filters
                </button>
              }
            >
              Try a wider budget, a different location, or fewer inclusions.
            </EmptyState>
          )}
        </section>
      </div>
    </>
  );
}
