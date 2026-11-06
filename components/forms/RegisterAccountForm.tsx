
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
import { FormFieldType } from "./PatientForm";
import { registerAccount } from "@/lib/actions/auth.actions";

import en from "@/lib/i18n/en";
import tl from "@/lib/i18n/tl";
import ceb from "@/lib/i18n/ceb";

type Language = "en" | "tl" | "ceb";

const translations = {
  en,
  tl,
  ceb,
};

const RegisterAccountForm = () => {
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

  const t = translations[language];

  // Registration validation
  const RegisterValidation = z
    .object({
      name: z.string().min(2, t.fullNameRequired),

      email: z.string().email(t.invalidEmail),

      password: z.string().min(8, t.passwordMinimum),

      confirmPassword: z.string().min(8, t.passwordMinimum),
    })
    .refine(
      (data) => data.password === data.confirmPassword,
      {
        message: t.passwordMismatch,
        path: ["confirmPassword"],
      }
    );

  const form = useForm<z.infer<typeof RegisterValidation>>({
    resolver: zodResolver(RegisterValidation),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  // Registration submit handler
  async function onSubmit(
    values: z.infer<typeof RegisterValidation>
  ) {
    setIsLoading(true);
    setError("");

    try {
      await registerAccount({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      const requestedRedirect = searchParams.get("redirect");

      const safeRedirect =
        requestedRedirect &&
        requestedRedirect.startsWith("/") &&
        !requestedRedirect.startsWith("//")
          ? requestedRedirect
          : null;

      router.replace(safeRedirect || "/home");
      router.refresh();
    } catch (error: any) {
      setError(error?.message || t.registrationFailed);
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
            {t.createAccount}
          </h1>

          <p className="text-gray-600 dark:text-gray-300">
            {t.registerDescription}
          </p>
        </section>

        {/* Full Name */}
        <div className="[&_input:focus]:!border-red-500 [&_input:focus]:!ring-2 [&_input:focus]:!ring-red-500/20">
          <CustomFormField
            fieldType={FormFieldType.INPUT}
            control={form.control}
            name="name"
            label={t.fullName}
            placeholder={t.fullNamePlaceholder}
          />
        </div>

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

        {/* Confirm Password */}
        <div className="[&_input:focus]:!border-red-500 [&_input:focus]:!ring-2 [&_input:focus]:!ring-red-500/20">
          <CustomFormField
            fieldType={FormFieldType.INPUT}
            control={form.control}
            name="confirmPassword"
            label={t.confirmPassword}
            placeholder={t.confirmPasswordPlaceholder}
            type="password"
          />
        </div>

        {/* Registration Error */}
        {error && (
          <p className="text-sm font-medium text-red-500 dark:text-red-400">
            {error}
          </p>
        )}

        {/* Register Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition duration-200 hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600 hover:shadow-xl hover:shadow-red-500/25 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
        >
          {isLoading ? "Creating account..." : t.register}
        </button>

        {/* Login Link */}
        <p className="text-center text-sm text-gray-600 dark:text-gray-300">
          {t.alreadyHaveAccount}{" "}
          <Link
            href={{
              pathname: "/login",
              query: searchParams.get("redirect")
                ? { redirect: searchParams.get("redirect")! }
                : {},
            }}
            className="font-semibold text-red-600 transition-colors duration-200 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
          >
            {t.login}
          </Link>
        </p>
      </form>
    </Form>
  );
};

export default RegisterAccountForm;
