import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Clock, LoaderCircle } from "lucide-react";
import HiveButton from "../../components/HiveButton";
import Tag from "../../components/Tag";
import { useSession } from "../../context/session";
import ErrorState from "../../components/ErrorState";
import SettingsSkeleton from "../../components/SettingsSkeleton";
import useAsyncData from "../../hooks/useAsyncData";
import { fetchAccount, updateProfile } from "../../services/mockApi";
import { playButtonSound } from "../../utils/buttonSound";

// NOTE FOR THE TEAM: the database column `user.sex` only allows Male, Female
// and "Prefer not to say". "Non-binary/Other" would be rejected by the backend.
const SEX_OPTIONS = ["Female", "Male", "Non-binary/Other", "Prefer not to say"];

const labelClass = "font-manrope text-sm font-semibold text-[#423738]";

const editableClass =
  "h-11 w-full rounded-xl border bg-white px-3.5 font-manrope text-sm text-[#1A141A] outline-none transition-colors focus:border-[#F4B315]";

const readOnlyClass =
  "h-11 w-full cursor-not-allowed rounded-xl border border-[#D3AF85]/40 bg-[#423738]/5 px-3.5 font-manrope text-sm text-[#5A5248] outline-none";

function ReadOnlyField({ id, label, value }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        readOnly
        aria-readonly="true"
        placeholder="Not provided"
        className={readOnlyClass}
      />
    </div>
  );
}

function VerificationPanel({ user }) {
  const isKeeper = user.role === "keeper";
  const documentName = isKeeper
    ? "Valid ID Document"
    : "PUP Certificate of Registration (COR)";

  if (user.isVerified) {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-[#4BB543]/40 bg-[#4BB543]/15 p-4 text-[#1F6B1A]">
        <CheckCircle2
          size={20}
          className="mt-0.5 shrink-0"
          aria-hidden="true"
        />
        <div className="font-manrope">
          <p className="text-sm font-bold">{documentName} Verified</p>
          <p className="mt-0.5 text-xs leading-5">
            Your identity is confirmed. All Hive features are unlocked.
          </p>
        </div>
      </div>
    );
  }

  const waiting = Boolean(user.hasUploadedDocument);
  const locked = isKeeper
    ? "Publishing rooms, messaging, reporting listings, and posting reviews"
    : "Messaging, reporting listings, and posting reviews";

  return (
    <div className="flex items-start gap-3 rounded-xl border border-[#F4B315]/60 bg-[#FFF3D0] p-4 text-[#70420F]">
      <Clock size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="font-manrope">
        <p className="text-sm font-bold">
          {waiting ? "Verification pending" : "Verification required"}
        </p>
        <p className="mt-0.5 text-xs leading-5">
          {waiting
            ? `An administrator is reviewing your ${documentName}. `
            : `We do not have your ${documentName} on file yet. Please contact the HIVE team at hive1N.pup@gmail.com. `}
          {locked} unlock once you are approved.
        </p>
      </div>
    </div>
  );
}

function SettingsForm({ user }) {
  const { logout } = useSession();
  const navigate = useNavigate();

  // "saved" is the last saved copy, used to know if anything changed.
  const [saved, setSaved] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    sex: user.sex,
  });
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [sex, setSex] = useState(user.sex);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // "idle" | "saving" | "saved"
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const isKeeper = user.role === "keeper";
  const dirty =
    firstName.trim() !== saved.firstName ||
    lastName.trim() !== saved.lastName ||
    sex !== saved.sex;

  function edit(setter) {
    return (event) => {
      setter(event.target.value);
      setStatus("idle");
      setErrors({});
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    playButtonSound();

    const next = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      sex,
    };

    const newErrors = {};
    if (!next.firstName) newErrors.firstName = "Please enter your first name.";
    if (!next.lastName) newErrors.lastName = "Please enter your last name.";
    if (!SEX_OPTIONS.includes(next.sex))
      newErrors.sex = "Please choose your sex.";

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setStatus("saving");

    try {
      // BACKEND PLACEHOLDER: this does not save anything yet, so the change
      // is lost when you leave this page.
      await updateProfile(next);
      setSaved(next);
      setFirstName(next.firstName);
      setLastName(next.lastName);
      setStatus("saved");
    } catch {
      setStatus("idle");
      setErrors({ form: "We could not save your changes. Please try again." });
    }
  }

  async function handleLogout() {
    if (isLoggingOut) return;
    playButtonSound();
    setIsLoggingOut(true);
    setLogoutError("");

    try {
      await logout();
      navigate("/");
    } catch {
      setIsLoggingOut(false);
      setLogoutError("We couldn't log you out. Please try again.");
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-5 shadow-[0_8px_24px_rgba(66,55,56,0.08)] sm:p-7">
      <h1 className="font-barlow text-2xl font-extrabold text-[#1A141A] sm:text-3xl">
        Account Settings
      </h1>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="font-manrope text-sm text-[#423738]">Role:</span>
        <Tag tone="honey">{isKeeper ? "Keeper" : "Seeker"}</Tag>
        {user.isVerified ? (
          <Tag tone="green">{isKeeper ? "ID Verified" : "COR Verified"}</Tag>
        ) : (
          <Tag tone="gray">Not verified yet</Tag>
        )}
      </div>

      <div className="mt-4">
        <VerificationPanel user={user} />
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-5 flex flex-col gap-4"
      >
        <ReadOnlyField
          id="settings-username"
          label="Username"
          value={user.username}
        />
        <ReadOnlyField id="settings-email" label="Email" value={user.email} />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="settings-first-name" className={labelClass}>
            First Name
          </label>
          <input
            id="settings-first-name"
            type="text"
            autoComplete="given-name"
            maxLength={50}
            value={firstName}
            onChange={edit(setFirstName)}
            aria-invalid={Boolean(errors.firstName)}
            aria-describedby={
              errors.firstName ? "settings-first-name-error" : undefined
            }
            className={`${editableClass} ${
              errors.firstName
                ? "border-red-500 ring-2 ring-red-500/20"
                : "border-[#D3AF85]/50"
            }`}
          />
          {errors.firstName && (
            <p
              id="settings-first-name-error"
              role="alert"
              className="font-manrope text-xs text-red-600"
            >
              {errors.firstName}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="settings-last-name" className={labelClass}>
            Last Name
          </label>
          <input
            id="settings-last-name"
            type="text"
            autoComplete="family-name"
            maxLength={50}
            value={lastName}
            onChange={edit(setLastName)}
            aria-invalid={Boolean(errors.lastName)}
            aria-describedby={
              errors.lastName ? "settings-last-name-error" : undefined
            }
            className={`${editableClass} ${
              errors.lastName
                ? "border-red-500 ring-2 ring-red-500/20"
                : "border-[#D3AF85]/50"
            }`}
          />
          {errors.lastName && (
            <p
              id="settings-last-name-error"
              role="alert"
              className="font-manrope text-xs text-red-600"
            >
              {errors.lastName}
            </p>
          )}
        </div>

        <ReadOnlyField
          id="settings-contact"
          label="Contact Number"
          value={user.contactNo}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="settings-sex" className={labelClass}>
            Sex
          </label>
          <select
            id="settings-sex"
            value={sex}
            onChange={edit(setSex)}
            aria-invalid={Boolean(errors.sex)}
            aria-describedby={errors.sex ? "settings-sex-error" : undefined}
            className={`${editableClass} ${
              errors.sex
                ? "border-red-500 ring-2 ring-red-500/20"
                : "border-[#D3AF85]/50"
            }`}
          >
            {SEX_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.sex && (
            <p
              id="settings-sex-error"
              role="alert"
              className="font-manrope text-xs text-red-600"
            >
              {errors.sex}
            </p>
          )}
        </div>

        <p className="font-manrope text-xs leading-5 text-[#5A5248]">
          Username, email, and contact number cannot be changed here.
        </p>

        {errors.form && (
          <p role="alert" className="font-manrope text-xs text-red-600">
            {errors.form}
          </p>
        )}

        {status === "saved" && (
          <p
            role="status"
            className="flex items-center gap-2 rounded-xl bg-[#4BB543]/15 px-3 py-2 font-manrope text-sm font-semibold text-[#1F6B1A]"
          >
            <CheckCircle2 size={18} aria-hidden="true" />
            Changes saved.
          </p>
        )}

        <HiveButton
          type="submit"
          marginTop={false}
          disabled={!dirty || status === "saving"}
        >
          {status === "saving" ? (
            <>
              <LoaderCircle
                size={18}
                className="animate-spin"
                aria-hidden="true"
              />
              Saving...
            </>
          ) : (
            "Save Changes"
          )}
        </HiveButton>
      </form>

      <hr className="my-5 border-[#D3AF85]/40" />

      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-red-600 font-manrope font-bold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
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
      </button>

      {logoutError && (
        <p role="alert" className="mt-2 font-manrope text-xs text-red-600">
          {logoutError}
        </p>
      )}
    </div>
  );
}

export default function Settings() {
  const { user } = useSession();

  // BACKEND PLACEHOLDER: fetchAccount (services/mockApi.js) will become a
  // real request for the account details.
  const {
    data: account,
    error,
    isLoading,
    retry,
  } = useAsyncData(fetchAccount, user.id);

  if (isLoading) return <SettingsSkeleton />;

  if (error || !account) {
    return (
      <ErrorState
        title="We couldn't load your settings"
        message="Please check your internet connection and try again."
        onRetry={retry}
      />
    );
  }

  // key={account.id}: the form starts fresh if the (dev) user changes.
  return <SettingsForm key={account.id} user={account} />;
}
