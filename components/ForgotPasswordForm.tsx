
"use client";

import { useState } from "react";
import Link from "next/link";
import { requestPasswordRecovery } from "@/lib/actions/auth.actions";

const ForgotPasswordForm = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setIsLoading(true);
    setError("");
    setSuccess(false);

    try {
      await requestPasswordRecovery({ email });
      setSuccess(true);
    } catch (error: any) {
      setError(
        error?.message ||
          "Unable to send the recovery email. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

    return (
    <div className="w-full space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Forgot Password?
        </h1>

        <p className="text-gray-600 dark:text-gray-300">
          Enter the email address associated with your
          PulmoCare account. We will send you a password
          recovery link.
        </p>
      </div>

      {success ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400">
            If an account exists with that email address,
            a password recovery link has been sent.
            Please check your inbox.
          </div>

          <Link
            href="/login"
            className="block text-center text-sm font-semibold text-red-600 transition-colors duration-200 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
          >
            Back to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="email"
              className="text-sm font-medium text-gray-700 dark:text-gray-200"
            >
              Email Address
            </label>

            <div className="[&_input:focus]:!border-red-500 [&_input:focus]:!ring-2 [&_input:focus]:!ring-red-500/20">
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your registered email"
                autoComplete="email"
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition duration-200 placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm font-medium text-red-500">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition duration-200 hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600 hover:shadow-xl hover:shadow-red-500/25 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {isLoading ? "Sending..." : "Send Recovery Link"}
          </button>

          <Link
            href="/login"
            className="block text-center text-sm font-semibold text-red-600 transition-colors duration-200 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
          >
            Back to Login
          </Link>
        </form>
      )}
    </div>
  );
};

export default ForgotPasswordForm;