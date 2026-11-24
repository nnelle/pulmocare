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
import {
  Building2,
  MapPin,
  X,
} from "lucide-react";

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
  const [showRegistrationNotice, setShowRegistrationNotice] =
  useState(false);
  const [userRole, setUserRole] = useState<
  "admin" | "doctor" | "patient" | null
  >(null);

  const [roleLoaded, setRoleLoaded] = useState(false);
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

  // Check authenticated user's role
  useEffect(() => {
    const checkUserRole = async () => {
      try {
        const role = await getCurrentUserRole();

        if (
          role === "admin" ||
          role === "doctor" ||
          role === "patient"
        ) {
          setUserRole(role);
        }
      } catch (error) {
        console.error("Failed to check user role:", error);
      } finally {
        setRoleLoaded(true);
      }
    };

    checkUserRole();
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
        {roleLoaded && (
          <p className="text-center text-sm text-gray-600 dark:text-gray-300">
            {t.noAccount}{" "}

            {userRole === "admin" || userRole === "doctor" ? (
              <Link
                href="/register"
                className="font-semibold text-green-600 transition hover:text-green-700 hover:underline dark:text-green-400 dark:hover:text-green-300"
              >
                {t.register}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setShowRegistrationNotice(true)}
                className="font-semibold text-green-600 transition hover:text-green-700 hover:underline dark:text-green-400 dark:hover:text-green-300"
              >
                {t.register}
              </button>
            )}
          </p>
        )}

        {/* REGISTRATION NOTICE MODAL */}
        {showRegistrationNotice && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#17252D]/55 px-4 py-6 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setShowRegistrationNotice(false);
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="registration-title"
              aria-describedby="registration-description"
              className="relative w-full max-w-md rounded-3xl border border-white/60 bg-white p-6 shadow-2xl dark:border-gray-700 dark:bg-gray-900 sm:p-8"
            >
              {/* Close */}
              <button
                type="button"
                onClick={() => setShowRegistrationNotice(false)}
                aria-label="Close registration notice"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex flex-col items-center text-center">
                {/* Icon */}
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-950/40 dark:text-red-400">
                  <Building2 className="h-8 w-8" />
                </div>

                <span className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-red-500">
                  Patient Registration
                </span>

                <h2
                  id="registration-title"
                  className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl"
                >
                  Visit Our Clinic
                </h2>

                <p
                  id="registration-description"
                  className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300"
                >
                  To create your PulmoCare patient account, please visit
                  Naval Doctors Healthcare Services, Inc. in person.
                  Our clinic staff will assist you with the registration
                  process and help you set up your account.
                </p>

                {/* Clinic Information */}
                <div className="mt-6 w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 text-left dark:border-gray-700 dark:bg-gray-800">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-red-500 shadow-sm dark:bg-gray-700">
                      <MapPin className="h-4 w-4" />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">
                        Naval Doctors Healthcare Services, Inc.
                      </p>

                      <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                        Naval, Biliran, Philippines
                      </p>
                    </div>
                  </div>
                </div>

                {/* Button */}
                <button
                  type="button"
                  onClick={() => setShowRegistrationNotice(false)}
                  className="mt-6 min-h-12 w-full rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition hover:from-red-700 hover:to-red-600"
                >
                  Understood
                </button>

                <p className="mt-4 text-[11px] text-gray-400">
                  Thank you for choosing Naval Doctors!
                </p>
              </div>
            </div>
          </div>
        )}
      </form>
    </Form>
  );
};

export default LoginForm;