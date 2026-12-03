import { useState } from "react";
import { CheckCircle2, Pencil, SlidersHorizontal, Users } from "lucide-react";
import BeestieCard from "../../components/BeestieCard";
import BeestieFilters from "../../components/BeestieFilters";
import BeestiePageSkeleton from "../../components/BeestiePageSkeleton";
import BeestieProfileForm from "../../components/BeestieProfileForm";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import MyBeestieCard from "../../components/MyBeestieCard";
import PageHeader from "../../components/PageHeader";
import { useBeestieProfile } from "../../context/beestieProfile";
import { useSession } from "../../context/session";
import useAsyncData from "../../hooks/useAsyncData";
import { fetchBeesties, saveBeestieProfile } from "../../services/mockApi";
import {
  DEFAULT_BEESTIE_FILTERS,
  countActiveBeestieFilters,
  filterBeesties,
} from "../../utils/beestieFilters";
import { validateBudget } from "../../utils/listingFilters";
import { playButtonSound } from "../../utils/buttonSound";

// "Laptop or bigger" screen (same breakpoint as Tailwind's "lg").
const LAPTOP_QUERY = "(min-width: 1024px)";

function isLaptopOrBigger() {
  return window.matchMedia(LAPTOP_QUERY).matches;
}

// The Active Roommate Hub: your profile, the filters, and the Beestie cards.
function BeestieHub({ beesties, profile, notice, onEdit }) {
  const { user } = useSession();

  // "draft" = what is being typed; "applied" = what is actually used.
  const [draft, setDraft] = useState(DEFAULT_BEESTIE_FILTERS);
  const [applied, setApplied] = useState(DEFAULT_BEESTIE_FILTERS);
  const [filterError, setFilterError] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(isLaptopOrBigger);

  // Never show yourself in the list.
  const others = beesties.filter((beestie) => beestie.userId !== user.id);
  const results = filterBeesties(others, applied, profile, user.sex);
  const activeCount = countActiveBeestieFilters(applied);

  function updateDraft(field, value) {
    setDraft((previous) => ({ ...previous, [field]: value }));
    if (field === "budgetMin" || field === "budgetMax") setFilterError("");
  }

  function handleApply() {
    const message = validateBudget(draft);
    setFilterError(message);
    if (message) return;

    setApplied(draft);
    if (!isLaptopOrBigger()) setFiltersOpen(false);
  }

  function handleReset() {
    setDraft(DEFAULT_BEESTIE_FILTERS);
    setApplied(DEFAULT_BEESTIE_FILTERS);
    setFilterError("");
  }

  return (
    <>
      <PageHeader
        title="Find a Beestie!"
        subtitle="Active Roommate Hub: discover roommates who match your preferences."
        actions={
          <button
            type="button"
            onClick={() => {
              playButtonSound();
              onEdit();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D3AF85]/60 bg-[#FFFCF5] px-4 py-2.5 font-manrope text-sm font-bold text-[#423738] transition-colors hover:bg-[#FFF3D0] hover:text-[#8E5915]"
          >
            <Pencil size={16} aria-hidden="true" />
            Edit My Beestie Profile
          </button>
        }
      />

      {notice && (
        <p
          role="status"
          className="mb-4 flex items-start gap-2 rounded-xl border border-[#4BB543]/40 bg-[#4BB543]/10 p-3 font-manrope text-xs leading-5 text-[#1F6B1A]"
        >
          <CheckCircle2
            size={16}
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          />
          <span>
            {notice} <span className="font-bold">Placeholder:</span> your
            profile is stored in this browser only until the backend is
            connected.
          </span>
        </p>
      )}

      <MyBeestieCard profile={profile} user={user} />

      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
          aria-controls="beestie-filters"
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
          Showing {results.length} active{" "}
          {results.length === 1 ? "roommate" : "roommates"}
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
          id="beestie-filters"
          aria-label="Beestie filters"
          hidden={!filtersOpen}
          className="mb-4 lg:mb-0"
        >
          <BeestieFilters
            values={draft}
            onChange={updateDraft}
            onApply={handleApply}
            onReset={handleReset}
            error={filterError}
          />
        </aside>

        <section aria-label="Active roommates" className="min-w-0">
          {results.length > 0 ? (
            <ul
              className={`grid gap-4 sm:grid-cols-2 ${
                filtersOpen ? "" : "xl:grid-cols-3"
              }`}
            >
              {results.map((beestie) => (
                <li key={beestie.id} className="flex min-w-0">
                  <BeestieCard beestie={beestie} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={Users}
              title="No Beesties match your filters"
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
              Try a wider budget, a different keyword, or turn off a filter.
            </EmptyState>
          )}
        </section>
      </div>
    </>
  );
}

export default function FindABeestie() {
  const { user } = useSession();
  const { profile, saveProfile } = useBeestieProfile();
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");

  // BACKEND PLACEHOLDER: fetchBeesties (services/mockApi.js) will become a
  // real request. NOTE FOR THE BACKEND TEAM: the person's own profile still
  // comes from context/BeestieProfileProvider.jsx (browser storage for now).
  const {
    data: beesties,
    error,
    isLoading,
    retry,
  } = useAsyncData(fetchBeesties);

  // If this throws, the form shows its own error message and stays open.
  async function handleSave(data) {
    const isFirstSetup = !profile;

    // BACKEND PLACEHOLDER: saveBeestieProfile does not save anything yet.
    await saveBeestieProfile(data);

    saveProfile(data);
    setEditing(false);
    setNotice(
      isFirstSetup
        ? "Your Beestie profile is set up. Welcome to the Beestie Hub!"
        : "Your changes were saved.",
    );
  }

  // 1. Waiting for the data
  if (isLoading) return <BeestiePageSkeleton />;

  // 2. The request failed (slow or no internet, server error)
  if (error) {
    return (
      <>
        <PageHeader
          title="Find a Beestie!"
          subtitle="Discover roommates who match your preferences."
        />
        <ErrorState
          title="We couldn't load the Beesties Finder"
          message="Please check your internet connection and try again."
          onRetry={retry}
        />
      </>
    );
  }

  // 3. No profile yet (or editing): show the setup form.
  if (!profile || editing) {
    return (
      <>
        <PageHeader
          title="Find a Beestie!"
          subtitle="Discover roommates who match your preferences."
        />
        <BeestieProfileForm
          key={`${user.id}-${editing ? "edit" : "new"}`}
          initialProfile={profile}
          onSave={handleSave}
          onCancel={profile ? () => setEditing(false) : undefined}
        />
      </>
    );
  }

  return (
    <BeestieHub
      key={user.id}
      beesties={beesties}
      profile={profile}
      notice={notice}
      onEdit={() => {
        setNotice("");
        setEditing(true);
      }}
    />
  );
}
