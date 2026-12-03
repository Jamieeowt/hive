import { useState } from "react";
import AvatarPicker from "./AvatarPicker";
import HiveButton from "./HiveButton";
import ButtonSpinner from "./ButtonSpinner";
import { DEFAULT_AVATAR_ID } from "../data/avatars";
import { ROOMMATE_SEX_OPTIONS } from "../data/lookups";
import { parseBudget } from "../utils/listingFilters";
import { useSession } from "../context/session";
import { playButtonSound } from "../utils/buttonSound";

const MAX_BIO_LENGTH = 300;

const labelClass = "font-manrope text-sm font-semibold text-[#423738]";

const fieldClass = (hasError) =>
  `h-11 w-full rounded-xl border bg-white px-3 font-manrope text-sm text-[#1A141A] outline-none transition-colors placeholder:text-[#B5A69A] ${
    hasError
      ? "border-red-500 ring-2 ring-red-500/20"
      : "border-[#D3AF85]/50 focus:border-[#F4B315]"
  }`;

function ErrorText({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="font-manrope text-xs text-red-600">
      {children}
    </p>
  );
}

// The "Set Up Your Public Beestie Profile" form (also used to edit).
export default function BeestieProfileForm({
  initialProfile = null,
  onSave,
  onCancel,
}) {
  const { user } = useSession();
  const isEditing = Boolean(initialProfile);

  const [avatarId, setAvatarId] = useState(
    initialProfile?.avatarId ?? DEFAULT_AVATAR_ID,
  );
  const [rentMin, setRentMin] = useState(
    initialProfile ? String(initialProfile.rentMin) : "",
  );
  const [rentMax, setRentMax] = useState(
    initialProfile ? String(initialProfile.rentMax) : "",
  );
  const [preferredSex, setPreferredSex] = useState(
    initialProfile?.preferredSex ?? "Any",
  );
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [isPublic, setIsPublic] = useState(initialProfile?.isPublic ?? true);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const introText =
    user.role === "keeper"
      ? "As a Sharer Keeper, set up your roommate profile so Seekers can match with you for your shared unit."
      : "Set up your roommate profile so Sharers and fellow Seekers can match with you.";

  function clearError(field) {
    setErrors((previous) => ({ ...previous, [field]: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    playButtonSound();
    setSubmitError("");

    const min = parseBudget(rentMin);
    const max = parseBudget(rentMax);
    const nextErrors = {};

    if (min === null) {
      nextErrors.rentMin = "Please enter your minimum rent share.";
    } else if (min < 0) {
      nextErrors.rentMin = "Rent cannot be a negative number.";
    }

    if (max === null) {
      nextErrors.rentMax = "Please enter your maximum rent share.";
    } else if (max < 0) {
      nextErrors.rentMax = "Rent cannot be a negative number.";
    }

    if (!nextErrors.rentMin && !nextErrors.rentMax && min > max) {
      nextErrors.rentMax = "Maximum cannot be lower than the minimum.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // BACKEND PLACEHOLDER: send this profile to the API.
    setIsSubmitting(true);

    try {
      // onSave (see FindABeestie.jsx) sends the profile to the API. If it
      // throws, we show the error below and keep the form open.
      await onSave({
        avatarId,
        rentMin: min,
        rentMax: max,
        preferredSex,
        bio: bio.trim(),
        isPublic,
      });
    } catch {
      setSubmitError("We couldn't save your profile. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="beestie-form-title"
      className="mx-auto w-full max-w-2xl rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-4 shadow-[0_8px_24px_rgba(66,55,56,0.08)] sm:p-6"
    >
      <h2
        id="beestie-form-title"
        className="font-barlow text-xl font-bold text-[#1A141A] sm:text-2xl"
      >
        {isEditing
          ? "Edit Your Beestie Profile"
          : "Set Up Your Public Beestie Profile"}
      </h2>
      <p className="mt-1 font-manrope text-sm leading-6 text-[#5A5248]">
        {introText}
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-5 flex flex-col gap-5"
      >
        <AvatarPicker value={avatarId} onChange={setAvatarId} />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="beestie-rent-min" className={labelClass}>
              Target Rent Share Min (₱ / mo) <span aria-hidden="true">*</span>
            </label>
            <input
              id="beestie-rent-min"
              type="number"
              inputMode="numeric"
              min="0"
              value={rentMin}
              onChange={(event) => {
                setRentMin(event.target.value);
                clearError("rentMin");
                clearError("rentMax");
              }}
              placeholder="e.g., 2500"
              aria-invalid={Boolean(errors.rentMin)}
              aria-describedby={
                errors.rentMin ? "beestie-rent-min-error" : undefined
              }
              className={fieldClass(errors.rentMin)}
            />
            <ErrorText id="beestie-rent-min-error">{errors.rentMin}</ErrorText>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="beestie-rent-max" className={labelClass}>
              Target Rent Share Max (₱ / mo) <span aria-hidden="true">*</span>
            </label>
            <input
              id="beestie-rent-max"
              type="number"
              inputMode="numeric"
              min="0"
              value={rentMax}
              onChange={(event) => {
                setRentMax(event.target.value);
                clearError("rentMax");
              }}
              placeholder="e.g., 4500"
              aria-invalid={Boolean(errors.rentMax)}
              aria-describedby={
                errors.rentMax ? "beestie-rent-max-error" : undefined
              }
              className={fieldClass(errors.rentMax)}
            />
            <ErrorText id="beestie-rent-max-error">{errors.rentMax}</ErrorText>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="beestie-preferred-sex" className={labelClass}>
            Preferred Roommate Sex <span aria-hidden="true">*</span>
          </label>
          <select
            id="beestie-preferred-sex"
            value={preferredSex}
            onChange={(event) => setPreferredSex(event.target.value)}
            className={fieldClass(false)}
          >
            {ROOMMATE_SEX_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="beestie-bio" className={labelClass}>
            About Me (Description){" "}
            <span className="font-normal text-[#8A7C76]">(Optional)</span>
          </label>
          <textarea
            id="beestie-bio"
            rows={4}
            maxLength={MAX_BIO_LENGTH}
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            placeholder="Introduce yourself! Mention your college/year, condo or street location, study habits, sleep schedule, and house rules..."
            className={`${fieldClass(false)} h-auto resize-y py-2.5`}
          />
          <p className="ml-auto font-manrope text-xs text-[#8A7C76]">
            {bio.length}/{MAX_BIO_LENGTH}
          </p>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 font-manrope text-sm text-[#423738]">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(event) => setIsPublic(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#E59312]"
          />
          List my profile publicly in the Active Beesties Hub
        </label>

        {submitError && (
          <p role="alert" className="font-manrope text-sm text-red-600">
            {submitError}
          </p>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <HiveButton type="submit" marginTop={false} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <ButtonSpinner />
                Saving...
              </>
            ) : (
              <>
                {isEditing
                  ? "Save Changes"
                  : "Complete Setup & Enter Beestie Hub"}
                {!isEditing && <span className="text-xl">→</span>}
              </>
            )}
          </HiveButton>

          {onCancel && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                playButtonSound();
                onCancel();
              }}
              className="h-12 shrink-0 rounded-xl border border-[#D3AF85] px-5 font-manrope font-bold text-[#423738] transition-colors hover:bg-[#FFF3D0] hover:text-[#8E5915] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
