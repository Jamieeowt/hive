import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout";
import AuthInput from "../../components/AuthInput";
import HiveButton from "../../components/HiveButton";
import ForgotPasswordModal from "../../components/ForgotPasswordModal";
import TermsModal from "../../components/TermsModal";
import { playButtonSound } from "../../utils/buttonSound";
import { loginRequest } from "../../services/mockApi";
import TurnstileWidget from "../../components/TurnstileWidget";
import { LoaderCircle, UserRound } from "lucide-react";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useSession } from "../../context/session";

export default function Login() {
    const navigate = useNavigate();
  const { setMockUserKey } = useSession();
  const [showGuestConfirm, setShowGuestConfirm] = useState(false);

  function handleGuestAccess() {
    playButtonSound();
    setMockUserKey("guest");
    setShowGuestConfirm(false);
    navigate("/hives");
  }

  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileError, setTurnstileError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    if (isLoading) return;
    playButtonSound();

    const formData = new FormData(event.currentTarget);

    const username = String(formData.get("username") || "").trim();
    const password = String(formData.get("password") || "");

    const newErrors = {};

    if (!username) {
      newErrors.username = "Please enter your username or email.";
    }

    if (!password.trim()) {
      newErrors.password = "Please enter your password.";
    }

    setErrors(newErrors);
    setLoginError("");

    if (Object.keys(newErrors).length > 0) return;

    if (!turnstileToken) {
      setLoginError("Please complete the security verification.");
      return;
    }

    setIsLoading(true);

    try {
      // BACKEND PLACEHOLDER: loginRequest (services/mockApi.js) checks nothing
      // yet. The real one should THROW an Error (with a message such as
      // "Incorrect username or password.") when login fails.
      await loginRequest({ username, password, turnstileToken });

      // BACKEND PLACEHOLDER: on success, save the logged-in user and go to
      // "/hives" here.
    } catch (error) {
      setLoginError(
        error.message ||
          "We couldn't log you in. Please check your connection and try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <AuthLayout
        title="Log in to Hive"
        subtitle={
          <span className="text-[#5A5248]">
            Welcome back! Let's find your next hive.
          </span>
        }
        footer={
          <>
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="font-bold text-[#8E5915] underline hover:text-[#E59312]"
            >
              Create account here
            </Link>
          </>
        }
        siteFooter={
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <span className="font-semibold">© HIVE (2026)</span>

            <span aria-hidden="true">•</span>

            <a
              href="mailto:hive1N.pup@gmail.com"
              className="font-semibold transition-colors hover:text-[#E59312] hover:underline"
            >
              hive1N.pup@gmail.com
            </a>

            <span aria-hidden="true">•</span>

            <button
              type="button"
              onClick={() => setShowTerms(true)}
              className="font-semibold transition-colors hover:text-[#E59312] hover:underline"
            >
              Terms & Conditions and Data Privacy Policy
            </button>
          </div>
        }
      >
        <form onSubmit={handleLogin} noValidate className="flex flex-col gap-4">
          <AuthInput
            label="Username or Email"
            name="username"
            placeholder="e.g. hive_user@gmail.com"
            autoComplete="username"
            error={errors.username}
          />

          <AuthInput
            label="Password"
            name="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            error={errors.password}
          />

          <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
            <label className="flex cursor-pointer items-center gap-2 text-[#423738]">
              <input
                type="checkbox"
                name="rememberMe"
                className="h-4 w-4 cursor-pointer accent-[#E59312]"
              />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              onClick={() => setShowForgotPassword(true)}
              className="font-semibold text-[#8E5915] underline transition-colors hover:text-[#E59312]"
            >
              Forgot password?
            </button>
          </div>

          <TurnstileWidget
            onTokenChange={setTurnstileToken}
            onError={setTurnstileError}
          />

          {turnstileError && (
            <p
              role="alert"
              className="-mt-2 text-left text-xs font-medium text-red-600"
            >
              {turnstileError}
            </p>
          )}

          {loginError && (
            <p role="alert" className="-mt-1.5 text-sm font-medium text-red-600">
              {loginError}
            </p>
          )}

          <HiveButton
            type="submit"
            raised
            disabled={isLoading}
            className="rounded-full!"
          >
            {isLoading ? (
              <>
                <LoaderCircle className="h-5 w-5 animate-spin" />
                Logging in...
              </>
            ) : (
              "Log in →"
            )}
                   </HiveButton>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-[#D3AF85]/50" />

            <span className="text-xs font-semibold text-[#5A5248]">
              OR
            </span>

            <div className="h-px flex-1 bg-[#D3AF85]/50" />
          </div>

          <button
            type="button"
            onClick={() => {
              playButtonSound();
              setShowGuestConfirm(true);
            }}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#B8750D] bg-[#FFFCF5] px-4 py-3 font-manrope text-sm font-bold text-[#8E5915] transition-colors hover:bg-[#FFF3D0]"
          >
            <UserRound size={18} aria-hidden="true" />
            Continue as Guest
          </button>
        </form>

      </AuthLayout>

      <ForgotPasswordModal
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
      />

      {showTerms && <TermsModal onClose={() => setShowTerms(false)} />}
              <ConfirmDialog
        open={showGuestConfirm}
        title="Are you sure you want to access Hive as a guest user?"
        subtitle="Your actions are limited until you create an account."
        icon={<UserRound size={22} />}
        iconTone="primary"
        items={[]}
        editLabel="Cancel"
        confirmLabel="Continue as Guest"
        confirmVariant="primary"
        onEdit={() => setShowGuestConfirm(false)}
        onConfirm={handleGuestAccess}
      />
    </>
  );
}
