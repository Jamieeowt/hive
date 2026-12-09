import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout";
import AuthInput from "../../components/AuthInput";
import HiveButton from "../../components/HiveButton";
import ForgotPasswordModal from "../../components/ForgotPasswordModal";
import TermsModal from "../../components/TermsModal";
import { playButtonSound } from "../../utils/buttonSound";
import { useSession } from "../../context/session";
import TurnstileWidget from "../../components/TurnstileWidget";
import { LoaderCircle } from "lucide-react";

const API_BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

function isAdminUser(account) {
  if (!account) return false;
  return (
    String(account.role || "").toLowerCase() === "admin" ||
    Number(account.userCode ?? account.user_code) === 3
  );
}

async function postRecoveryEndpoint(path, payload) {
  const response = await fetch(`${API_BASE}/${path.replace(/^\/+/, "")}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Request failed. Please try again.");
  }
  return data;
}

export default function Login() {
  const { login } = useSession();
  const navigate = useNavigate();

  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetToken, setResetToken] = useState("");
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
    const rememberMe = Boolean(formData.get("rememberMe"));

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
      const loggedInUser = await login({
        username,
        password,
        rememberMe,
        turnstileToken,
      });

      navigate(isAdminUser(loggedInUser) ? "/admin" : "/hives", {
        replace: true,
      });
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
              onClick={() => {
                setResetToken("");
                setShowForgotPassword(true);
              }}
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
              "Log in"
            )}
          </HiveButton>
        </form>
      </AuthLayout>

      <ForgotPasswordModal
        isOpen={showForgotPassword}
        onClose={() => {
          setResetToken("");
          setShowForgotPassword(false);
        }}
        onRequestOTP={async (email) => {
          setResetToken("");
          return postRecoveryEndpoint("forgot_password.php", { email });
        }}
        onVerifyOTP={async (email, otp) => {
          const data = await postRecoveryEndpoint("verify_reset_otp.php", {
            email,
            otp,
          });
          if (data.resetToken) {
            setResetToken(data.resetToken);
          }
          return data;
        }}
        onResetPassword={async (email, otp, newPassword) => {
          await postRecoveryEndpoint("reset_password.php", {
            email,
            otp,
            resetToken,
            newPassword,
          });
          setResetToken("");
        }}
      />

      {showTerms && <TermsModal onClose={() => setShowTerms(false)} />}
    </>
  );
}
