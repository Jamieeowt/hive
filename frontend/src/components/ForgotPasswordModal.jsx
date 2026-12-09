import { useState, useRef, useEffect, useCallback } from "react";
import {
  X,
  LoaderCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";
import AuthInput from "./AuthInput";
import HiveButton from "./HiveButton";
import { playButtonSound } from "../utils/buttonSound";

export default function ForgotPasswordModal({
  isOpen,
  onClose,
  onRequestOTP,
  onVerifyOTP,
  onResetPassword,
}) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const otpInputRefs = useRef([]);
  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const closeModal = useCallback(() => {
    if (loading) return;

    setStep(1);
    setEmail("");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setErrors({});
    setShowPassword(false);
    setShowConfirmPassword(false);
    onClose();
  }, [loading, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement;

    modalRef.current?.querySelector(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )?.focus();

    return () => {
      previousFocusRef.current?.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const modal = modalRef.current;

    const getFocusableElements = () =>
      modal?.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        closeModal();
        return;
      }

      if (event.key === "Tab") {
        const elements = getFocusableElements();

        if (!elements?.length) return;

        const first = elements[0];
        const last = elements[elements.length - 1];
        const focusIsInside = modal?.contains(document.activeElement);

        if (event.shiftKey) {
          if (!focusIsInside || document.activeElement === first) {
            event.preventDefault();
            last.focus();
          }
        } else {
          if (!focusIsInside || document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeModal]);

  if (!isOpen) return null;

  async function handleSendOTP(event) {
    event.preventDefault();
    playButtonSound();

    if (!email.trim()) {
      setErrors({ email: "Please enter your email address." });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrors({ email: "Please enter a valid email address." });
      return;
    }

    if (!onRequestOTP) {
      setErrors({
        request: "Password recovery is not connected yet.",
      });
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      await onRequestOTP(email.trim());
      setStep(2);
    } catch (error) {
      setErrors({
        request: error.message || "Unable to send an OTP. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  function handleOTPChange(value, index) {
    const digit = value.replace(/\D/g, "").slice(-1);

    const otpArray = Array.from({ length: 6 }, (_, i) => otp[i] || "");

    otpArray[index] = digit;

    setOtp(otpArray.join(""));
    setErrors({});

    if (digit && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  }

  function handleOTPKeyDown(event, index) {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowLeft" && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  }

  function handleOTPPaste(event) {
    event.preventDefault();

    const pastedOTP = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedOTP) return;

    setOtp(pastedOTP);
    setErrors({});

    const nextIndex = Math.min(pastedOTP.length, 5);
    otpInputRefs.current[nextIndex]?.focus();
  }

  async function handleVerifyOTP(event) {
    event.preventDefault();
    playButtonSound();

    if (!/^\d{6}$/.test(otp)) {
      setErrors({ otp: "Please enter a valid 6-digit OTP." });
      return;
    }

    if (!onVerifyOTP) {
      setErrors({
        otp: "OTP verification is not connected yet.",
      });
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      await onVerifyOTP(email.trim(), otp);
      setStep(3);
    } catch (error) {
      setErrors({
        otp: error.message || "Incorrect or expired OTP. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(event) {
    event.preventDefault();
    playButtonSound();

    const newErrors = {};

    if (newPassword.length < 8) {
      newErrors.newPassword = "Password must contain at least 8 characters.";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your new password.";
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    if (!onResetPassword) {
      setErrors({
        reset: "Password reset is not connected yet.",
      });
      return;
    }

    setLoading(true);

    try {
      await onResetPassword(email.trim(), otp, newPassword);
      setStep(4);
    } catch (error) {
      setErrors({
        reset:
          error.message || "Unable to update your password. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-[#1A141A]/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeModal();
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="forgot-password-title"
        className="relative my-auto w-full max-w-md overflow-hidden rounded-2xl border border-[#D3AF85]/50 bg-[#FFFEFA] shadow-[0_18px_50px_rgba(66,55,56,0.20)]"
      >
        {/*honey-gold accent */}
        <div className="h-1.5 w-full bg-linear-to-r from-[#D3AF85] via-[#F4B315] to-[#E59312]" />

        {/* close button */}
        <button
          type="button"
          onClick={closeModal}
          disabled={loading}
          aria-label="Close password recovery"
          className="absolute right-4 top-4 z-10 rounded-full p-2 text-[#423738] transition hover:bg-[#FFF3D0] hover:text-[#8E5915] disabled:opacity-50"
        >
          <X size={20} />
        </button>

        <div className="px-6 py-8 sm:px-9">
          {/* modal heading */}
          <div className="mb-7 text-center">
            <h2
              id="forgot-password-title"
              className="font-barlow text-2xl font-bold text-[#1A141A] sm:text-3xl"
            >
              {step === 4 ? "Password Updated!" : "Password Recovery"}
            </h2>

            <p className="mt-1 font-manrope text-sm text-[#8A7C76]">
              {step === 1 && "Request an OTP"}
              {step === 2 && "Verify your email"}
              {step === 3 && "Create a new password."}
              {step === 4 && "Your account is ready."}
            </p>
          </div>

          {/* recovery steps progress */}
          {step !== 4 && (
            <div className="relative mx-auto mb-7 flex w-full max-w-xs items-start justify-between">
              {/* connecting line */}
              <div className="absolute left-[16%] right-[16%] top-3.5 h-px bg-[#E8D8C2]" />

              {["Email", "Verify", "Reset"].map((label, index) => {
                const number = index + 1;
                const isActive = step === number;
                const isComplete = step > number;

                return (
                  <div
                    key={label}
                    className="relative z-10 flex flex-col items-center gap-2"
                  >
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition ${
                        isActive || isComplete
                          ? "bg-[#E59312] text-white"
                          : "border border-[#D3AF85] bg-[#FFF9E8] text-[#8A7C76]"
                      }`}
                    >
                      {isComplete ? "✓" : number}
                    </div>

                    <span
                      className={`font-manrope text-xs ${
                        isActive ? "font-bold text-[#8E5915]" : "text-[#8A7C76]"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* STEP 1: REQUEST OTP */}
          {step === 1 && (
            <form
              onSubmit={handleSendOTP}
              noValidate
              className="flex flex-col gap-5"
            >
              <p className="font-manrope text-sm leading-6 text-[#423738]">
                Enter the email address connected to your HIVE account to
                receive a One-Time Password (OTP).
              </p>

              <AuthInput
                label="Email"
                name="recoveryEmail"
                type="email"
                placeholder="e.g., hive_user@gmail.com"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setErrors({});
                }}
                error={errors.email}
              />

              <HiveButton type="submit" disabled={loading}>
                {loading ? (
                  <>
                    Sending your OTP...
                    <LoaderCircle size={18} className="animate-spin" />
                  </>
                ) : (
                  <>
                    Send OTP
                    <span className="text-xl">→</span>
                  </>
                )}
              </HiveButton>

              {errors.request && (
                <p role="alert" className="font-manrope text-xs text-red-600">
                  {errors.request}
                </p>
              )}

              <p className="font-manrope text-xs leading-5 text-[#8A7C76]">
                Please check your email. An OTP will be sent if the email is
                connected to an account.
              </p>
            </form>
          )}

          {/* STEP 2: VERIFY OTP */}
          {step === 2 && (
            <form onSubmit={handleVerifyOTP} className="flex flex-col gap-5">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setOtp("");
                  setErrors({});
                }}
                className="flex w-fit items-center gap-2 font-manrope text-xs font-semibold text-[#8E5915] hover:text-[#E59312]"
              >
                <ArrowLeft size={15} />
                Change email
              </button>

              <p className="font-manrope text-sm leading-6 text-[#423738]">
                If your email is registered, you should receive a 6-digit OTP.
                Enter it below to continue.
              </p>

              <div className="flex flex-col gap-2">
                <label className="font-manrope text-sm font-semibold text-[#423738]">
                  One-Time Password (OTP)
                </label>

                <div
                  className="flex justify-center gap-2 sm:gap-3"
                  role="group"
                  aria-label="Enter your 6-digit OTP"
                >
                  {Array.from({ length: 6 }).map((_, index) => (
                    <input
                      key={index}
                      ref={(element) => {
                        otpInputRefs.current[index] = element;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={index === 0 ? "one-time-code" : "off"}
                      maxLength={1}
                      value={otp[index] || ""}
                      onChange={(event) =>
                        handleOTPChange(event.target.value, index)
                      }
                      onKeyDown={(event) => handleOTPKeyDown(event, index)}
                      onPaste={handleOTPPaste}
                      aria-label={`OTP digit ${index + 1}`}
                      aria-invalid={Boolean(errors.otp)}
                      className={`h-12 w-10 rounded-xl border bg-[#FFFCF5] text-center font-barlow text-xl font-bold text-[#8E5915] outline-none transition sm:h-14 sm:w-12 ${
                        errors.otp
                          ? "border-red-500 ring-2 ring-red-500/20"
                          : "border-[#D3AF85]/60 focus:border-[#F4B315] focus:ring-2 focus:ring-[#F4B315]/40"
                      }`}
                    />
                  ))}
                </div>

                {errors.otp && (
                  <p role="alert" className="font-manrope text-xs text-red-600">
                    {errors.otp}
                  </p>
                )}
              </div>

              <HiveButton type="submit" disabled={loading}>
                {loading ? (
                  <>
                    Verifying...
                    <LoaderCircle size={18} className="animate-spin" />
                  </>
                ) : (
                  <>
                    Verify OTP
                    <span className="text-xl">→</span>
                  </>
                )}
              </HiveButton>
            </form>
          )}

          {/* STEP 3: RESET PASSWORD */}
          {step === 3 && (
            <form
              onSubmit={handleResetPassword}
              className="flex flex-col gap-5"
            >
              <p className="font-manrope text-sm leading-6 text-[#423738]">
                Your OTP has been verified. You can now create a new password
                for your HIVE account.
              </p>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="new-password"
                  className="font-manrope text-sm font-semibold text-[#423738]"
                >
                  New Password
                </label>

                <div className="relative">
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(event) => {
                      setNewPassword(event.target.value);
                      setErrors({});
                    }}
                    placeholder="Enter your new password"
                    className={`h-11 w-full rounded-xl border bg-[#FFFCF5] px-3.5 pr-11 font-manrope text-sm text-[#1A141A] outline-none transition ${
                      errors.newPassword
                        ? "border-red-500 ring-2 ring-red-500/20"
                        : "border-[#D3AF85]/50 focus:border-[#F4B315] focus:ring-2 focus:ring-[#F4B315]/40"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1A141A]"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                {errors.newPassword && (
                  <p role="alert" className="font-manrope text-xs text-red-600">
                    {errors.newPassword}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="confirm-new-password"
                  className="font-manrope text-sm font-semibold text-[#423738]"
                >
                  Confirm New Password
                </label>

                <div className="relative">
                  <input
                    id="confirm-new-password"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      setErrors({});
                    }}
                    placeholder="Re-enter your new password"
                    className={`h-11 w-full rounded-xl border bg-[#FFFCF5] px-3.5 pr-11 font-manrope text-sm text-[#1A141A] outline-none transition ${
                      errors.confirmPassword
                        ? "border-red-500 ring-2 ring-red-500/20"
                        : "border-[#D3AF85]/50 focus:border-[#F4B315] focus:ring-2 focus:ring-[#F4B315]/40"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1A141A]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <p role="alert" className="font-manrope text-xs text-red-600">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              <p className="font-manrope text-xs text-[#8A7C76]">
                Your password must contain at least 8 characters.
              </p>

              <HiveButton type="submit" disabled={loading}>
                {loading ? (
                  <>
                    Updating password...
                    <LoaderCircle size={18} className="animate-spin" />
                  </>
                ) : (
                  "Reset Password"
                )}
              </HiveButton>

              {errors.reset && (
                <p role="alert" className="font-manrope text-xs text-red-600">
                  {errors.reset}
                </p>
              )}
            </form>
          )}

          {/* STEP 4: SUCCESS */}
          {step === 4 && (
            <div className="flex flex-col items-center gap-5 text-center">
              <CheckCircle2
                size={60}
                strokeWidth={1.6}
                className="text-[#4BB543]"
              />

              <div>
                <h3 className="font-barlow text-xl font-bold text-[#1A141A]">
                  Password successfully updated!
                </h3>

                <p className="mt-2 font-manrope text-sm leading-6 text-[#8A7C76]">
                  Your new password has been set. You may now login again.
                </p>
              </div>

              <HiveButton type="button" onClick={closeModal}>
                Back to Login
                <span className="text-xl">→</span>
              </HiveButton>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
