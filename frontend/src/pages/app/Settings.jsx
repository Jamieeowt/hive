import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  LoaderCircle,
  Upload,
  XCircle,
} from "lucide-react";
import HiveButton from "../../components/HiveButton";
import Tag from "../../components/Tag";
import { useSession } from "../../context/session";
import ErrorState from "../../components/ErrorState";
import SettingsSkeleton from "../../components/SettingsSkeleton";
import useAsyncData from "../../hooks/useAsyncData";
import {
  fetchAccount,
  reuploadVerificationDocument,
  updateProfile,
} from "../../services/api";
import { playButtonSound } from "../../utils/buttonSound";
import LogoutConfirmModal from "../../components/LogoutConfirmModal";

// NOTE FOR THE TEAM: the database column `user.sex` only allows Male, Female
// and "Prefer not to say". "Non-binary/Other" maps to "Prefer not to say" on save.
const SEX_OPTIONS = ["Female", "Male", "Non-binary/Other"];

const KEEPER_ID_TYPES = [
  { value: "PUP Student ID", label: "PUP Student ID" },
  { value: "National ID", label: "Philippine National ID" },
  { value: "Driver License", label: "Driver's License" },
  { value: "Passport", label: "Passport" },
];

const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "pdf"];
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "application/pdf"];
const MAX_DOC_BYTES = 5 * 1024 * 1024;

const labelClass = "font-manrope text-xs font-semibold text-[#423738] sm:text-sm";

const editableClass =
  "h-10.5 w-full rounded-xl border bg-white px-3.5 font-manrope text-sm text-[#1A141A] outline-none transition-colors focus:border-[#F4B315]";

const readOnlyClass =
  "h-10 w-full cursor-not-allowed rounded-xl border border-[#D3AF85]/40 bg-[#423738]/5 px-3.5 font-manrope text-sm text-[#5A5248] outline-none";

function getVerificationState(user) {
  const rawStatus =
    user.isIdVerified !== undefined
      ? Number(user.isIdVerified)
      : user.isVerified
        ? 1
        : 0;
  const hasDoc = Boolean(user.hasUploadedDocument || user.idDocumentUrl);

  if (rawStatus === 1 || user.isVerified) return "verified";
  if (rawStatus === 0 && hasDoc) return "pending";
  return "rejected";
}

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

function VerificationPanel({ user, onUploaded }) {
  const isKeeper = user.role === "keeper";
  const documentName = isKeeper
    ? "Valid ID Document"
    : "PUP Certificate of Registration (COR)";
  const state = getVerificationState(user);

  const fileInputRef = useRef(null);
  const [idType, setIdType] = useState(user.idType || "");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");

  if (state === "verified") {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-[#4BB543]/40 bg-[#4BB543]/15 p-3.5 text-[#1F6B1A]">
        <CheckCircle2
          size={19}
          className="mt-0.5 shrink-0"
          aria-hidden="true"
        />
        <div className="font-manrope">
          <p className="text-sm font-bold">{documentName} Verified</p>
          <p className="mt-0.5 text-xs leading-4.5">
            Your identity is confirmed. All Hive features are unlocked.
          </p>
        </div>
      </div>
    );
  }

  if (state === "pending") {
    const locked = isKeeper
      ? "Publishing rooms, messaging, reporting listings, and posting reviews"
      : "Messaging, reporting listings, and posting reviews";

    return (
      <div className="flex items-start gap-3 rounded-xl border border-[#F4B315]/60 bg-[#FFF3D0] p-3.5 text-[#70420F]">
        <Clock size={19} className="mt-0.5 shrink-0" aria-hidden="true" />
        <div className="font-manrope">
          <p className="text-sm font-bold">{documentName} Under Review</p>
          <p className="mt-0.5 text-xs leading-4.5">
            Your submitted document is waiting for administrator approval.{" "}
            {user.idDocumentUrl && (
              <a
                href={user.idDocumentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[#B45309] underline hover:text-[#8E5915]"
              >
                View file
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            )}
          </p>
          <p className="mt-1 text-[11px] leading-4 text-[#70420F]/90">
            {locked} unlock once you are approved.
          </p>
          {uploadSuccess && (
            <p
              role="status"
              className="mt-2 rounded-lg bg-[#4BB543]/15 px-2.5 py-1.5 text-xs font-semibold text-[#1F6B1A]"
            >
              {uploadSuccess}
            </p>
          )}
        </div>
      </div>
    );
  }

  function handleFileChange(event) {
    setUploadError("");
    setUploadSuccess("");
    const file = event.target.files?.[0] || null;
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (
      !ALLOWED_EXTENSIONS.includes(ext) ||
      (file.type && !ALLOWED_MIME_TYPES.includes(file.type))
    ) {
      setSelectedFile(null);
      event.target.value = "";
      setUploadError("Invalid file format. Please upload a valid JPG, PNG, or PDF.");
      return;
    }

    if (file.size > MAX_DOC_BYTES) {
      setSelectedFile(null);
      event.target.value = "";
      setUploadError("Uploaded document exceeds the 5MB limit.");
      return;
    }

    setSelectedFile(file);
  }

  async function handleReupload(event) {
    event.preventDefault();
    playButtonSound();
    setUploadError("");
    setUploadSuccess("");

    if (isKeeper && !idType.trim()) {
      setUploadError("Please select a valid ID type.");
      return;
    }

    if (!selectedFile) {
      setUploadError(
        isKeeper
          ? "Please select a valid ID document to upload."
          : "Please select a valid PUP Certificate of Registration (COR) file to upload.",
      );
      return;
    }

    setUploading(true);
    try {
      const res = await reuploadVerificationDocument({
        idType: isKeeper ? idType.trim() : "",
        file: selectedFile,
      });

      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setUploadSuccess(
        res.message ||
          "Document re-uploaded! Your verification is now Pending Admin Review.",
      );
      if (res.user) {
        onUploaded(res.user);
      }
    } catch (err) {
      setUploadError(
        err.message || "Failed to upload document. Please try again.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="rounded-xl border border-red-200 bg-red-50/90 p-3.5 text-red-900">
      <div className="flex items-start gap-2.5">
        <XCircle
          size={19}
          className="mt-0.5 shrink-0 text-red-700"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1 font-manrope">
          <p className="text-sm font-bold text-red-900">
            {documentName} Rejected
          </p>
          <p className="mt-0.5 text-xs leading-4.5 text-red-800">
            Your previous submission could not be verified. Please upload again below.
          </p>

          <form onSubmit={handleReupload} className="mt-3 flex flex-col gap-2.5">
            {isKeeper && (
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="settings-reupload-id-type"
                  className="text-xs font-bold text-[#423738]"
                >
                  Valid ID Type *
                </label>
                <select
                  id="settings-reupload-id-type"
                  value={idType}
                  onChange={(e) => {
                    setIdType(e.target.value);
                    setUploadError("");
                  }}
                  className="h-9.5 w-full rounded-xl border border-[#D3AF85]/70 bg-white px-3 text-xs text-[#1A141A] outline-none focus:border-[#F4B315]"
                >
                  <option value="">-- Select ID Type --</option>
                  {KEEPER_ID_TYPES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label
                htmlFor="settings-reupload-file"
                className="text-xs font-bold text-[#423738]"
              >
                Re-Upload {documentName} *
              </label>
              <input
                ref={fileInputRef}
                id="settings-reupload-file"
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={handleFileChange}
                className="w-full rounded-xl border border-[#D3AF85]/70 bg-white px-2.5 py-1.5 text-xs text-[#1A141A] file:mr-2.5 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#FFF3D0] file:px-2.5 file:py-1 file:font-semibold file:text-[#70420F] hover:file:bg-[#F4B315]/40"
              />
              <p className="text-[11px] text-[#5A5248]">
                Accepted: JPG, PNG, or PDF (max 5MB).
              </p>
            </div>

            {uploadError && (
              <p role="alert" className="text-xs font-semibold text-red-700">
                {uploadError}
              </p>
            )}

            <HiveButton
              type="submit"
              fullWidth
              marginTop={false}
              disabled={uploading}
              className="mt-1 h-9.5! rounded-full! text-xs!"
            >
              {uploading ? (
                <>
                  <LoaderCircle
                    size={15}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={15} aria-hidden="true" />
                  Submit New Document
                </>
              )}
            </HiveButton>
          </form>
        </div>
      </div>
    </div>
  );
}

function SettingsForm({ user: initialUser }) {
  const { setUser, logout } = useSession();
  const navigate = useNavigate();

  const [accountUser, setAccountUser] = useState(initialUser);

  // "saved" is the last saved copy, used to know if anything changed.
  const [saved, setSaved] = useState({
    firstName: initialUser.firstName,
    lastName: initialUser.lastName,
    sex: initialUser.sex,
  });
  const [firstName, setFirstName] = useState(initialUser.firstName);
  const [lastName, setLastName] = useState(initialUser.lastName);
  const [sex, setSex] = useState(initialUser.sex);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // "idle" | "saving" | "saved"
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const isKeeper = accountUser.role === "keeper";
  const docShort = isKeeper ? "ID" : "COR";
  const verifState = getVerificationState(accountUser);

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

  function handleVerificationUploaded(updatedUser) {
    setAccountUser(updatedUser);
    setUser(updatedUser);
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
      const res = await updateProfile(next);
      if (res.user) {
        setAccountUser(res.user);
        setUser(res.user);
        setSaved({
          firstName: res.user.firstName,
          lastName: res.user.lastName,
          sex: res.user.sex,
        });
        setFirstName(res.user.firstName);
        setLastName(res.user.lastName);
        setSex(res.user.sex);
      } else {
        setSaved(next);
        setFirstName(next.firstName);
        setLastName(next.lastName);
      }
      setStatus("saved");
    } catch (error) {
      setStatus("idle");
      setErrors({
        form:
          error.message || "We could not save your changes. Please try again.",
      });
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
    <div className="flex w-full flex-col gap-6 rounded-2xl border border-[#3A2510]/14 bg-[#FFFDF7] p-5 shadow-[0_10px_28px_rgba(66,55,56,0.08)] sm:p-7 lg:grid lg:grid-cols-[0.9fr_1.2fr] lg:items-stretch lg:gap-8 lg:px-9 lg:py-7">
      {/* Left Column: Account Identity, Role, Verification & Read-Only Fields */}
      <div className="flex min-w-0 flex-col justify-between gap-4">
        <div>
          <h1 className="font-barlow text-2xl font-extrabold text-[#1A141A] sm:text-3xl">
            Account Settings
          </h1>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className="font-manrope text-sm text-[#423738]">Role:</span>
            <Tag tone="honey">{isKeeper ? "Keeper" : "Seeker"}</Tag>
            {verifState === "verified" ? (
              <Tag tone="green">{docShort} Verified</Tag>
            ) : verifState === "pending" ? (
              <Tag tone="honey">{docShort} Pending Review</Tag>
            ) : (
              <Tag tone="red">{docShort} Rejected</Tag>
            )}
          </div>

          <div className="mt-3.5">
            <VerificationPanel
              user={accountUser}
              onUploaded={handleVerificationUploaded}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#D3AF85]/35 pt-4">
          <ReadOnlyField
            id="settings-username"
            label="Username"
            value={accountUser.username}
          />
          <ReadOnlyField
            id="settings-email"
            label="Email"
            value={accountUser.email}
          />
          <ReadOnlyField
            id="settings-contact"
            label="Contact Number"
            value={accountUser.contactNo}
          />

          <p className="pt-0.5 font-manrope text-xs leading-4.5 text-[#5A5248]">
            Username, email, and contact number cannot be changed here.
          </p>
        </div>
      </div>

      {/* Right Column: Editable Personal Details & Side-by-Side Action Buttons */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex min-w-0 flex-col justify-between gap-5 border-t border-[#D3AF85]/35 pt-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0"
      >
        <div className="flex flex-col gap-4">
          <div className="border-b border-[#D3AF85]/35 pb-2">
            <h2 className="font-barlow text-xl font-bold text-[#8E5915]">
              Personal Details
            </h2>
            <p className="mt-0.5 font-manrope text-xs text-[#5A5248]">
              Update your profile display details below.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
          </div>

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
        </div>

        {/* Horizontal Side-by-Side Action Buttons */}
        <div className="flex flex-col gap-3 border-t border-[#D3AF85]/35 pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3.5">
          <HiveButton
            type="submit"
            fullWidth={false}
            marginTop={false}
            disabled={!dirty || status === "saving"}
            className="h-11! w-full rounded-full! px-7 sm:w-auto sm:min-w-[160px]"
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

          <HiveButton
            variant="danger"
            fullWidth={false}
            marginTop={false}
            onClick={() => {
              playButtonSound();
              setShowLogoutConfirm(true);
            }}
            className="h-11! w-full rounded-full! px-7 sm:w-auto sm:min-w-[140px]"
          >
            Log Out
          </HiveButton>
        </div>
      </form>

      <LogoutConfirmModal
        isOpen={showLogoutConfirm}
        isLoggingOut={isLoggingOut}
        error={logoutError}
        onConfirm={handleLogout}
        onCancel={() => {
          setShowLogoutConfirm(false);
          setLogoutError("");
        }}
      />
    </div>
  );
}

export default function Settings() {
  const { user } = useSession();

  const {
    data: account,
    error,
    isLoading,
    retry,
  } = useAsyncData(fetchAccount, user.id);

  let inner;
  if (isLoading) {
    inner = <SettingsSkeleton />;
  } else if (error || !account) {
    inner = (
      <ErrorState
        title="We couldn't load your settings"
        message="Please check your internet connection and try again."
        onRetry={retry}
      />
    );
  } else {
    inner = <SettingsForm key={account.id} user={account} />;
  }

  return (
    <div className="flex w-full flex-col items-center justify-center px-4 py-6 pb-24 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:p-6">
      <div className="w-[92%] max-w-[1060px]">{inner}</div>
    </div>
  );
}