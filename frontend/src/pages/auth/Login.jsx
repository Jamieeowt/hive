import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout";
import AuthInput from "../../components/AuthInput";
import HiveButton from "../../components/HiveButton";
import { playButtonSound } from "../../utils/buttonSound";

export default function Login() {
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState("");

  function handleLogin(event) {
    event.preventDefault();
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

    if (Object.keys(newErrors).length > 0) {
      return;
    }
  }

  return (
    <AuthLayout
      title="Log in to Hive"
      subtitle="Welcome back! Let's find your next hive."
      footer={
        <>
          Don't have an account?{" "}
          <Link
            to="/signup"
            className="font-bold text-[#8E5915] hover:text-[#E59312] hover:underline"
          >
            Create account here
          </Link>
        </>
      }
    >
      <form onSubmit={handleLogin} noValidate className="flex flex-col gap-5">
        <AuthInput
          label="Username or Email"
          name="username"
          placeholder="e.g., hive_user@gmail.com"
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

        {loginError && (
          <p role="alert" className="-mt-3 text-sm font-medium text-red-600">
            {loginError}
          </p>
        )}

        <HiveButton type="submit" className="cursor-pointer">
          Log in
          <span className="text-xl">→</span>
        </HiveButton>
      </form>
    </AuthLayout>
  );
}
