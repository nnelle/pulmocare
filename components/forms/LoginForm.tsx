"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Cookies from "js-cookie";

import { Form } from "@/components/ui/form";
import CustomFormField from "../CustomFormField";
import SubmitButton from "../SubmitButton";
import { FormFieldType } from "./PatientForm";
import {
  loginAccount,
  getCurrentUserRole,
} from "@/lib/actions/auth.actions";

import en from "@/lib/i18n/en";
import tl from "@/lib/i18n/tl";
import ceb from "@/lib/i18n/ceb";

type Language = "en" | "tl" | "ceb";

const translations = {
  en,
  tl,
  ceb,
};

const LoginForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState<Language>("en");

  // Load saved language
  useEffect(() => {
    const savedLanguage =
      Cookies.get("pulmocare-language") as Language;

    if (
      savedLanguage === "en" ||
      savedLanguage === "tl" ||
      savedLanguage === "ceb"
    ) {
      setLanguage(savedLanguage);
    }
  }, []);

  // Listen for language changes
  useEffect(() => {
    const handleLanguageChange = () => {
      const savedLanguage =
        Cookies.get("pulmocare-language") as Language;

      if (
        savedLanguage === "en" ||
        savedLanguage === "tl" ||
        savedLanguage === "ceb"
      ) {
        setLanguage(savedLanguage);
      }
    };

    window.addEventListener(
      "pulmocare-language-change",
      handleLanguageChange
    );

    return () => {
      window.removeEventListener(
        "pulmocare-language-change",
        handleLanguageChange
      );
    };
  }, []);

  // Current translation
  const t = translations[language];

  // Login validation
  const LoginValidation = z.object({
    email: z
      .string()
      .email(t.invalidEmail),

    password: z
      .string()
      .min(8, t.passwordMinimum),
  });

  const form = useForm<z.infer<typeof LoginValidation>>({
    resolver: zodResolver(LoginValidation),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(
    values: z.infer<typeof LoginValidation>
  ) {
    setIsLoading(true);
    setError("");

    try {
      await loginAccount({
        email: values.email,
        password: values.password,
      });

        const role = await getCurrentUserRole();

        if (
          role !== "admin" &&
          role !== "doctor" &&
          role !== "patient"
        ) {
          setError(
            "Unable to determine your account role. Please try again."
          );
          return;
        }

        const requestedRedirect = searchParams.get("redirect");

        const safeRedirect =
          requestedRedirect &&
          requestedRedirect.startsWith("/") &&
          !requestedRedirect.startsWith("//")
            ? requestedRedirect
            : null;

        if (safeRedirect) {
          router.replace(safeRedirect);
        } else if (role === "admin" || role === "doctor") {
          router.replace("/admin/dashboard");
        } else {
          router.replace("/home");
        }

        router.refresh();
    } catch (error: any) {
      setError(
        error?.message || t.loginFailed
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6"
      >
        {/* Header */}
        <section className="space-y-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {t.welcomeBack}
          </h1>

          <p className="text-gray-600 dark:text-gray-300">
            {t.loginDescription}
          </p>
        </section>

        {/* Email */}
        <div className="[&_input:focus]:!border-red-500 [&_input:focus]:!ring-2 [&_input:focus]:!ring-red-500/20">
          <CustomFormField
            fieldType={FormFieldType.INPUT}
            control={form.control}
            name="email"
            label={t.email}
            placeholder={t.emailPlaceholder}          
          />
        </div>

      {/* Password */}
        <div className="[&_input:focus]:!border-red-500 [&_input:focus]:!ring-2 [&_input:focus]:!ring-red-500/20">
          <CustomFormField
            fieldType={FormFieldType.INPUT}
            control={form.control}
            name="password"
            label={t.password}
            placeholder={t.passwordPlaceholder}
            type="password"
          />
        </div>

        {/* Forgot Password */}
        <div className="-mt-3 flex justify-end">
          <Link
            href="/forgot-password"
            className="text-sm font-semibold text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
          >
            Forgot Password?
          </Link>
        </div>

        {/* Error */}
        {error && (
          <p className="text-sm font-medium text-red-500 dark:text-red-400">
            {error}
          </p>
        )}

        {/* Login */}
  
          <button
            type="submit"
            disabled={isLoading}
            className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition duration-200 hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600 hover:shadow-xl hover:shadow-red-500/25 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {isLoading ? "Logging in..." : t.login}
          </button>

        {/* Register */}
        <p className="text-center text-sm text-gray-600 dark:text-gray-300">
          {t.noAccount}{" "}
          <Link
            href={{
              pathname: "/register",
              query: searchParams.get("redirect")
                ? { redirect: searchParams.get("redirect")! }
                : {},
            }}
            className="font-semibold text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
          >
            {t.register}
          </Link>
        </p>
      </form>
    </Form>
  );
};

export default LoginForm;