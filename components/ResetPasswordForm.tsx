"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { resetAccountPassword } from "@/lib/actions/auth.actions";

const ResetPasswordFormContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const userId = searchParams.get("userId") || "";
  const secret = searchParams.get("secret") || "";

  const [password, setPassword] = useState("");
  const [passwordAgain, setPasswordAgain] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");

    if (!userId || !secret) {
      setError("Invalid recovery link. Please request a new one.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== passwordAgain) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      await resetAccountPassword({
        userId,
        secret,
        password,
        passwordAgain,
      });

      setSuccess(true);
    } catch (error: any) {
      setError(
        error?.message ||
          "Unable to reset your password. Please request a new recovery link."
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="space-y-5">
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400">
          Your password has been reset successfully.
          You can now log in using your new password.
        </div>

        <button
          type="button"
          onClick={() => router.replace("/login")}
          className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition duration-200 hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600 hover:shadow-xl hover:shadow-red-500/25"
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Reset Password
        </h1>

        <p className="text-gray-600 dark:text-gray-300">
          Enter your new password for your PulmoCare account.
        </p>
      </div>

      {/* NEW PASSWORD */}
      <div className="space-y-2">
        <label
          htmlFor="password"
          className="text-sm font-medium text-gray-700 dark:text-gray-200"
        >
          New Password
        </label>

        <div className="[&_input:focus]:!border-red-500 [&_input:focus]:!ring-2 [&_input:focus]:!ring-red-500/20">
          <input
            id="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your new password"
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition duration-200 placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
          />
        </div>
      </div>

      {/* CONFIRM NEW PASSWORD */}
      <div className="space-y-2">
        <label
          htmlFor="passwordAgain"
          className="text-sm font-medium text-gray-700 dark:text-gray-200"
        >
          Confirm New Password
        </label>

        <div className="[&_input:focus]:!border-red-500 [&_input:focus]:!ring-2 [&_input:focus]:!ring-red-500/20">
          <input
            id="passwordAgain"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={passwordAgain}
            onChange={(event) => setPasswordAgain(event.target.value)}
            placeholder="Confirm your new password"
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition duration-200 placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
          />
        </div>
      </div>

      {error && (
        <p className="text-sm font-medium text-red-500">
          {error}
        </p>
      )}

      {/* RESET PASSWORD BUTTON */}
      <button
        type="submit"
        disabled={isLoading || !userId || !secret}
        className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition duration-200 hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600 hover:shadow-xl hover:shadow-red-500/25 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
      >
        {isLoading ? "Updating..." : "Reset Password"}
      </button>

      <Link
        href="/login"
        className="block text-center text-sm font-semibold text-red-600 transition-colors duration-200 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
      >
        Back to Login
      </Link>
    </form>
  );
};

const ResetPasswordForm = () => {
  return (
    <Suspense
      fallback={
        <p className="text-center text-sm text-gray-500">
          Loading password reset...
        </p>
      }
    >
      <ResetPasswordFormContent />
    </Suspense>
  );
};

export default ResetPasswordForm;