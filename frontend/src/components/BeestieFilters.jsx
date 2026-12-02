import HiveButton from "./HiveButton";
import { BEESTIE_STATUS_OPTIONS } from "../data/lookups";
import { playButtonSound } from "../utils/buttonSound";

const labelClass = "font-manrope text-sm font-semibold text-[#423738]";

const fieldClass =
  "h-10 w-full rounded-xl border border-[#D3AF85]/50 bg-white px-3 font-manrope text-sm text-[#1A141A] outline-none transition-colors placeholder:text-[#B5A69A] focus:border-[#F4B315]";

// Beestie filter panel
export default function BeestieFilters({
  values,
  onChange,
  onApply,
  onReset,
  error,
}) {
  function handleSubmit(event) {
    event.preventDefault();
    playButtonSound();
    onApply();
  }

  function handleReset() {
    playButtonSound();
    onReset();
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Filter Beesties"
      className="flex flex-col gap-4 rounded-2xl border border-[#D3AF85]/50 bg-[#FFFCF5] p-4 shadow-[0_8px_24px_rgba(66,55,56,0.08)]"
    >
      <h2 className="font-barlow text-xl font-bold text-[#1A141A]">
        Filter Beesties
      </h2>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="beestie-filter-keyword" className={labelClass}>
          Keyword (Condo, College, Habits)
        </label>
        <input
          id="beestie-filter-keyword"
          type="text"
          value={values.keyword}
          onChange={(event) => onChange("keyword", event.target.value)}
          placeholder="e.g., El Pueblo, night owl, CCIS"
          className={fieldClass}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="beestie-filter-status" className={labelClass}>
          Beestie Status
        </label>
        <select
          id="beestie-filter-status"
          value={values.status}
          onChange={(event) => onChange("status", event.target.value)}
          className={fieldClass}
        >
          {BEESTIE_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <fieldset className="min-w-0">
        <legend className={`${labelClass} mb-1.5`}>Budget Range (₱)</legend>

        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            inputMode="numeric"
            min="0"
            placeholder="Min"
            aria-label="Minimum budget in pesos"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "beestie-filter-budget-error" : undefined}
            value={values.budgetMin}
            onChange={(event) => onChange("budgetMin", event.target.value)}
            className={fieldClass}
          />
          <input
            type="number"
            inputMode="numeric"
            min="0"
            placeholder="Max"
            aria-label="Maximum budget in pesos"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "beestie-filter-budget-error" : undefined}
            value={values.budgetMax}
            onChange={(event) => onChange("budgetMax", event.target.value)}
            className={fieldClass}
          />
        </div>

        {error && (
          <p
            id="beestie-filter-budget-error"
            role="alert"
            className="mt-1.5 font-manrope text-xs text-red-600"
          >
            {error}
          </p>
        )}
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="beestie-filter-sex" className={labelClass}>
          Roommate Sex
        </label>
        <select
          id="beestie-filter-sex"
          value={values.sex}
          onChange={(event) => onChange("sex", event.target.value)}
          className={fieldClass}
        >
          <option value="">Any</option>
          <option value="Female">Female</option>
          <option value="Male">Male</option>
          <option value="Non-binary/Other">Non-binary/Other</option>
        </select>
      </div>

      <fieldset className="min-w-0">
        <legend className={`${labelClass} mb-2`}>Show only</legend>

        <div className="flex flex-col gap-2">
          <label className="flex cursor-pointer items-center gap-2 font-manrope text-sm text-[#423738]">
            <input
              type="checkbox"
              checked={values.verifiedOnly}
              onChange={(event) =>
                onChange("verifiedOnly", event.target.checked)
              }
              className="h-4 w-4 shrink-0 cursor-pointer accent-[#E59312]"
            />
            ID / COR Verified Only
          </label>

          <label className="flex cursor-pointer items-center gap-2 font-manrope text-sm text-[#423738]">
            <input
              type="checkbox"
              checked={values.mutualOnly}
              onChange={(event) => onChange("mutualOnly", event.target.checked)}
              className="h-4 w-4 shrink-0 cursor-pointer accent-[#E59312]"
            />
            Mutual Sex Preference Match Only
          </label>
        </div>
      </fieldset>

      <div className="flex gap-2 pt-1">
        <HiveButton type="submit" marginTop={false}>
          Filter
        </HiveButton>

        <button
          type="button"
          onClick={handleReset}
          className="h-12 shrink-0 rounded-xl border border-[#D3AF85] px-5 font-manrope font-bold text-[#423738] transition-colors hover:bg-[#FFF3D0] hover:text-[#8E5915]"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
