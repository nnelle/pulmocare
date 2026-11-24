
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  HeartPulse,
  UserPlus,
  Building2,
  MapPin,
  X,
} from "lucide-react";

export default function PublicLandingPage() {
  const [showRegistrationNotice, setShowRegistrationNotice] =
    useState(false);

  return (
    <main className="flex min-h-dvh flex-col bg-[#FAFAF8] text-[#27313A]">

      {/* HEADER */}
      <header className="relative z-20 flex shrink-0 items-center justify-between px-4 py-3 sm:px-8 sm:py-4 lg:px-12 xl:px-16">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="relative h-10 w-10 shrink-0 sm:h-11 sm:w-11">
            <Image
              src="/assets/images/image.png"
              alt="PulmoCare Logo"
              fill
              priority
              sizes="44px"
              className="object-contain"
            />
          </div>

          <div>
            <p className="text-base font-bold leading-none tracking-tight sm:text-lg">
              Naval Doctors
            </p>
            <p className="mt-1 text-[9px] font-medium tracking-[0.14em] text-[#899197] sm:text-[10px]">
              Healthcare Service, Inc.
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            href="/login"
            className="block whitespace-nowrap text-xs font-semibold text-[#687178] transition hover:text-[#D94A45] sm:text-sm"
          >
            Sign in
          </Link>

          <button
            type="button"
            onClick={() => setShowRegistrationNotice(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-red-600 to-red-500 px-3.5 py-2.5 text-[11px] font-semibold text-white transition hover:from-red-700 hover:to-red-600 sm:gap-2 sm:px-5 sm:text-sm"
          >
            Create account
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <section className="grid flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-2">

        {/* LEFT: INTRODUCTION */}
        <div className="relative z-10 flex items-center px-5 py-10 sm:px-10 sm:py-12 lg:px-10 lg:py-8 xl:px-16 2xl:px-20">
          <div className="mx-auto w-full max-w-xl">

            <div className="mb-5 flex items-center gap-2 sm:mb-7">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#D94A45]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#687178] sm:text-xs sm:tracking-[0.18em]">
                A more thoughtful way to seek care
              </span>
            </div>

            <h1 className="text-[2.15rem] font-bold leading-[1.08] tracking-[-0.045em] text-[#27313A] sm:text-5xl lg:text-[clamp(2.5rem,3.4vw,3.8rem)]">
              Understanding your symptoms is a good{" "}
              <span className="text-[#D94A45]">
                first step.
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-6 text-[#687178] sm:mt-6 sm:text-base sm:leading-7">
              When something doesn&apos;t feel right, knowing where to begin
              can be difficult. PulmoCare helps you review your respiratory
              symptoms and understand possible next steps.
            </p>

            {/* PRIMARY ACTIONS */}
            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">

              <Link
                href="/pre-diagnosis"
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition duration-200 hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600 hover:shadow-xl hover:shadow-red-500/25 sm:gap-3 sm:px-6"
              >
                <Activity className="h-5 w-5 shrink-0" />
                Start Free Symptom Check
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/login"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#DDE1E3] bg-white px-5 py-3 text-sm font-semibold text-[#27313A] transition hover:border-[#D94A45] hover:text-[#D94A45]"
              >
                <UserPlus className="h-4 w-4 shrink-0" />
                Explore Full Features
              </Link>

            </div>

            {/* FEATURE HIGHLIGHTS */}
            <div className="mt-8 grid grid-cols-3 gap-2 border-t border-[#E8E9E7] pt-5 sm:mt-10 sm:gap-5 sm:pt-6">

              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[#27313A] sm:text-sm">
                  Symptom Check
                </p>
                <p className="mt-1 text-[9px] leading-4 text-[#899197] sm:text-xs">
                  Guided questions
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[#27313A] sm:text-sm">
                  Preliminary Results
                </p>
                <p className="mt-1 text-[9px] leading-4 text-[#899197] sm:text-xs">
                  Helpful guidance
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[#27313A] sm:text-sm">
                  More Features
                </p>
                <p className="mt-1 text-[9px] leading-4 text-[#899197] sm:text-xs">
                  With an account
                </p>
              </div>

            </div>
          </div>
        </div>

        {/* RIGHT: IMAGE */}
        <div className="relative min-h-[300px] overflow-hidden bg-[#EAF0F1] sm:min-h-[400px] lg:min-h-0">

          <Image
            src="/assets/images/landing.jpg"
            alt="Healthcare and patient care"
            fill
            priority
            sizes="(max-width: 1023px) 100vw, 50vw"
            className="object-cover object-center"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#17252D]/65 via-transparent to-[#17252D]/5" />

          {/* IMAGE CAPTION */}
          <div className="absolute bottom-6 left-5 right-5 z-10 sm:bottom-8 sm:left-8 sm:right-8 lg:bottom-10 lg:left-10 lg:right-10 xl:bottom-12 xl:left-12 xl:right-12">

            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-6 rounded-full bg-[#D94A45]" />
              <span className="h-1.5 w-6 rounded-full bg-[#E4B83D]" />
              <span className="h-1.5 w-6 rounded-full bg-[#3F82B5]" />
            </div>

            <h2 className="max-w-md text-xl font-bold leading-snug text-white sm:text-2xl lg:text-3xl">
              Better understanding. More informed next steps.
            </h2>

            <p className="mt-2 max-w-sm text-xs leading-5 text-white/80 sm:text-sm sm:leading-6">
              Take a moment to understand what your body may be telling you.
            </p>

          </div>

          {/* FLOATING INFORMATION CARD */}
          <div className="absolute right-5 top-5 z-10 hidden max-w-[220px] rounded-2xl border border-white/50 bg-white/90 p-4 shadow-lg backdrop-blur-md xl:block">

            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF0EF] text-[#D94A45]">
                <HeartPulse className="h-4 w-4" />
              </div>

              <p className="text-xs font-bold text-[#27313A]">
                Start with your symptoms
              </p>
            </div>

            <p className="mt-2 text-[11px] leading-5 text-[#687178]">
              Answer guided questions to receive a preliminary assessment.
            </p>

          </div>
        </div>
      </section>

      {/* BOTTOM NOTE */}
      <footer className="relative z-20 flex shrink-0 items-center justify-center border-t border-[#E8E9E7] bg-[#FAFAF8] px-4 py-3 text-center">
        <p className="max-w-3xl text-[9px] leading-4 text-[#899197] sm:text-[11px]">
          PulmoCare provides preliminary guidance only. It does not replace
          professional medical diagnosis or emergency care.
        </p>
      </footer>

      {/* REGISTRATION NOTICE MODAL */}
      {showRegistrationNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17252D]/55 px-4 py-6 backdrop-blur-sm"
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
            className="relative w-full max-w-md animate-in fade-in zoom-in-95 duration-200 rounded-3xl border border-white/60 bg-white p-6 shadow-2xl sm:p-8"
          >
            {/* CLOSE BUTTON */}
            <button
              type="button"
              onClick={() => setShowRegistrationNotice(false)}
              aria-label="Close registration notice"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-[#899197] transition hover:bg-[#F3F4F2] hover:text-[#27313A]"
            >
              <X className="h-5 w-5" />
            </button>

            {/* MODAL CONTENT */}
            <div className="flex flex-col items-center text-center">

              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF0EF] text-[#D94A45]">
                <Building2 className="h-8 w-8" />
              </div>

              <span className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#D94A45]">
                Patient Registration
              </span>

              <h2
                id="registration-title"
                className="text-2xl font-bold tracking-tight text-[#27313A] sm:text-3xl"
              >
                Visit Our Clinic
              </h2>

              <p
                id="registration-description"
                className="mt-3 text-sm leading-6 text-[#687178]"
              >
                To create your PulmoCare patient account, please visit
                Naval Doctors Healthcare Services, Inc. in person.
                Our clinic staff will assist you with the registration
                process and help you set up your account.
              </p>

              {/* CLINIC INFORMATION */}
              <div className="mt-6 w-full rounded-2xl border border-[#E8E9E7] bg-[#FAFAF8] p-4 text-left">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#D94A45] shadow-sm">
                    <MapPin className="h-4 w-4" />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-[#27313A]">
                      Naval Doctors Healthcare Services, Inc.
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#899197]">
                      Naval, Biliran, Philippines
                    </p>
                  </div>
                </div>
              </div>

              {/* ACTION */}
              <button
                type="button"
                onClick={() => setShowRegistrationNotice(false)}
                className="mt-6 min-h-12 w-full rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition hover:from-red-700 hover:to-red-600"
              >
                Understood
              </button>

              <p className="mt-4 text-[11px] text-[#899197]">
                Thank you for choosing Naval Doctors!
              </p>

            </div>
          </div>
        </div>
      )}

    </main>
  );
}
