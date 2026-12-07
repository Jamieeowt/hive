import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, SlidersHorizontal, Lock } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import HiveFilters from "../../components/HiveFilters";
import HiveCard from "../../components/HiveCard";
import HiveCardSkeleton from "../../components/HiveCardSkeleton";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import useAsyncData from "../../hooks/useAsyncData";
import { useSession } from "../../context/session";
import { fetchListings } from "../../services/mockApi";
import {
  DEFAULT_FILTERS,
  filterListings,
  validateBudget,
  countActiveFilters,
} from "../../utils/listingFilters";
import { playButtonSound } from "../../utils/buttonSound";

// Matches hives_hub.php guest preview scope rule
const GUEST_PREVIEW_LIMIT = 25;

// "Laptop or bigger" screen (same breakpoint as Tailwind's "lg").
const LAPTOP_QUERY = "(min-width: 1024px)";

function isLaptopOrBigger() {
  return window.matchMedia(LAPTOP_QUERY).matches;
}

export default function HivesHub() {
  const { user } = useSession();
  const isGuest = !user || user.role === "guest";

  // BACKEND PLACEHOLDER: fetchListings (services/mockApi.js) will become a
  // real request. Loading and error screens below work with it automatically.
  const {
    data: listings,
    error,
    isLoading,
    retry,
  } = useAsyncData(fetchListings);

  // "draft" = what the person is typing; "applied" = what is actually used
  // after pressing Apply.
  const [draft, setDraft] = useState(DEFAULT_FILTERS);
  const [applied, setApplied] = useState(DEFAULT_FILTERS);
  const [filterError, setFilterError] = useState("");

  // The filter panel starts OPEN on laptops/desktops and CLOSED on phones and
  // tablets. To start closed everywhere, change this to: useState(false)
  const [filtersOpen, setFiltersOpen] = useState(isLaptopOrBigger);

  const filteredResults = listings ? filterListings(listings, applied) : [];
  const isCappedForGuest = isGuest && filteredResults.length > GUEST_PREVIEW_LIMIT;
  const results = isGuest
    ? filteredResults.slice(0, GUEST_PREVIEW_LIMIT)
    : filteredResults;

  const activeCount = countActiveFilters(applied);
  const hasData = !isLoading && !error;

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

  const countLabel = hasData
    ? isGuest
      ? `Showing ${results.length} of ${filteredResults.length} available ${
          filteredResults.length === 1 ? "listing" : "listings"
        } (Guest Preview)`
      : `Showing ${results.length} available ${
          results.length === 1 ? "listing" : "listings"
        }`
    : "";

  return (
    <div className="flex flex-col lg:min-h-0 lg:flex-1 lg:flex-row lg:overflow-hidden">
      {/* Mobile / tablet header & filter toggle */}
      <div className="shrink-0 lg:hidden">
        <PageHeader
          variant="band"
          title="Hives Hub"
          subtitle="Find dormitories near PUP Main."
        />

        <div className="px-4 pt-4 sm:px-6">
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={() => {
                playButtonSound();
                setFiltersOpen((open) => !open);
              }}
              aria-expanded={filtersOpen}
              aria-controls="hive-filters-mobile"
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
              {isLoading ? "Loading available listings..." : countLabel}
            </p>
          </div>

          {filtersOpen && (
            <div id="hive-filters-mobile" className="mb-5">
              <HiveFilters
                values={draft}
                onChange={updateDraft}
                onToggle={toggleDraft}
                onApply={handleApply}
                onReset={handleReset}
                error={filterError}
              />
            </div>
          )}
        </div>
      </div>

      {/* Left Docked Filter Sidebar (Desktop) */}
      <aside
        id="hive-filters"
        aria-label="Listing filters"
        className="hidden lg:flex lg:h-full lg:w-72 lg:min-h-0 lg:shrink-0 lg:flex-col lg:overflow-hidden lg:border-r lg:border-[#D3AF85]/70 lg:bg-[#FFFCF5] xl:w-76"
      >
        <div className="sticky top-0 z-10 shrink-0 border-b border-[#D3AF85]">
          <div className="bg-[#382314] px-5 py-4">
            <h1 className="font-barlow text-2xl font-extrabold leading-tight text-[#FFF9E8]">
              Hives Hub
            </h1>
            <p className="mt-0.5 font-manrope text-xs text-[#EAD7B7]">
              Find dormitories near PUP Main.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 border-t border-[#B8750D] bg-[#FFF3D0] px-5 py-2.5 text-center">
            <h2 className="font-barlow text-lg font-bold text-[#70420F]">
              Filter Hives
            </h2>
            {activeCount > 0 && (
              <span className="rounded-full bg-[#E59312] px-2.5 py-0.5 font-manrope text-[11px] font-bold text-[#1A141A]">
                {activeCount} active
              </span>
            )}
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <HiveFilters
            values={draft}
            onChange={updateDraft}
            onToggle={toggleDraft}
            onApply={handleApply}
            onReset={handleReset}
            error={filterError}
            embedded
          />
        </div>
      </aside>

      {/* Center/Right Full-Area Dorm Grid */}
      <section
        aria-label="Available listings"
        aria-busy={isLoading}
        className="min-w-0 flex-1 px-4 pb-20 sm:px-6 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:px-6 lg:py-5 lg:pb-24 [scrollbar-gutter:stable]"
      >
        {isGuest && (
          <div
            role="region"
            aria-label="Guest access notice"
            className="mb-4 flex flex-col gap-3 rounded-2xl border border-[#D3AF85] bg-[#FFFCF5] p-4 shadow-[0_4px_14px_rgba(142,89,21,0.08)] sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFF3D0] text-[#8E5915]">
                <Lock size={16} aria-hidden="true" />
              </span>
              <div>
                <p className="font-barlow text-base font-bold text-[#1A141A]">
                  You&apos;re browsing as a Guest
                </p>
                <p className="font-manrope text-xs leading-relaxed text-[#423738]">
                  Guests can browse and filter up to {GUEST_PREVIEW_LIMIT} available
                  listings. Log in or create an account to view room details
                  and access other HIVE features.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Link
                to="/"
                onClick={playButtonSound}
                className="rounded-xl border border-[#D3AF85] bg-[#FFF9E8] px-3.5 py-2 font-manrope text-xs font-bold text-[#423738] transition-colors hover:bg-[#FFF3D0] hover:text-[#8E5915]"
              >
                Log In
              </Link>
              <Link
                to="/signup"
                onClick={playButtonSound}
                className="rounded-xl border border-[#B8750D] bg-linear-to-b from-[#FFF0A6] via-[#F4B315] to-[#E59312] px-3.5 py-2 font-manrope text-xs font-bold text-[#1A141A] transition-all hover:brightness-105"
              >
                Sign Up
              </Link>
            </div>
          </div>
        )}

        <p
          role="status"
          className="mb-4 hidden font-manrope text-sm font-semibold text-[#423738] lg:block"
        >
          {isLoading ? "Loading available listings..." : countLabel}
        </p>

        {isLoading ? (
          <ul
            aria-hidden="true"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <li key={item} className="flex min-w-0">
                <HiveCardSkeleton />
              </li>
            ))}
          </ul>
        ) : error ? (
          <ErrorState
            title="We couldn't load the property listings"
            message="Please check your internet connection and try again."
            onRetry={retry}
          />
        ) : results.length > 0 ? (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((listing) => (
                <li key={listing.id} className="flex min-w-0">
                  <HiveCard listing={listing} isGuest={isGuest} />
                </li>
              ))}
            </ul>

            {isCappedForGuest && (
              <div className="mt-6 rounded-2xl border border-[#D3AF85] bg-[#FFF9E8] p-4 text-center">
                <p className="font-manrope text-sm font-semibold text-[#423738]">
                  Showing the first {GUEST_PREVIEW_LIMIT} of{" "}
                  {filteredResults.length} matching listings in Guest Preview.
                </p>
                <div className="mt-2.5 flex justify-center gap-2.5">
                  <Link
                    to="/"
                    onClick={playButtonSound}
                    className="rounded-xl border border-[#D3AF85] bg-[#FFFCF5] px-4 py-2 font-manrope text-xs font-bold text-[#423738] hover:bg-[#FFF3D0]"
                  >
                    Log In to See All
                  </Link>
                  <Link
                    to="/signup"
                    onClick={playButtonSound}
                    className="rounded-xl border border-[#B8750D] bg-linear-to-b from-[#FFF0A6] via-[#F4B315] to-[#E59312] px-4 py-2 font-manrope text-xs font-bold text-[#1A141A] hover:brightness-105"
                  >
                    Create Account
                  </Link>
                </div>
              </div>
            )}
          </>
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
  );
}