"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Cookies from "js-cookie";
import Image from "next/image";
import { useRouter } from "next/navigation";

import Navbar from "@/components/navbar";
import Footer from "@/components/Footer";
import PatientTypeModal from "@/components/PatientTypeModal";
import PatientTopbar from "@/components/PatientTopbar";

import en from "@/lib/i18n/en";
import tl from "@/lib/i18n/tl";
import ceb from "@/lib/i18n/ceb";

type Language = "en" | "tl" | "ceb";

type User = {
  name?: string;
  email?: string;
  [key: string]: unknown;
};

type HomeContentProps = {
  user?: User | null;
};

const translations = {
  en,
  tl,
  ceb,
};


function ArrowRight({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function ArrowUpRight({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
      aria-hidden="true"
    >
      <path d="M7 17 17 7" />
      <path d="M7 7h10v10" />
    </svg>
  );
}

function CalendarIcon({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="4.5" width="18" height="17" rx="3" />
      <path d="M16 2.5v4" />
      <path d="M8 2.5v4" />
      <path d="M3 9h18" />
      <path d="M8 13h.01" />
      <path d="M12 13h.01" />
      <path d="M16 13h.01" />
      <path d="M8 17h.01" />
      <path d="M12 17h.01" />
      <path d="M16 17h.01" />
    </svg>
  );
}

function ClipboardIcon({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={className}
      aria-hidden="true"
    >
      <rect x="5" y="4" width="14" height="18" rx="2.5" />
      <path d="M9 4V2.5h6V4" />
      <path d="M8.5 9h7" />
      <path d="M8.5 13h7" />
      <path d="M8.5 17h4.5" />
    </svg>
  );
}

function UserIcon({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 21c.7-4 3.1-6 7-6s6.3 2 7 6" />
    </svg>
  );
}

function HeartIcon({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.8 8.8c0 5.5-8.8 11-8.8 11s-8.8-5.5-8.8-11A4.8 4.8 0 0 1 12 5.5a4.8 4.8 0 0 1 8.8 3.3Z" />
    </svg>
  );
}

function ServiceIcon({
  type,
  className = "",
}: {
  type: string;
  className?: string;
}) {
  if (type === "appointment") {
    return <CalendarIcon className={className} />;
  }

  if (type === "teleconsultation") {
    return <HeartIcon className={className} />;
  }

  if (type === "records") {
    return <ClipboardIcon className={className} />;
  }

  return <UserIcon className={className} />;
}

export default function HomeContent({
  user,
}: HomeContentProps) {
  const router = useRouter();

  const [language, setLanguage] = useState<Language>("en");
  const [showPatientTypeModal, setShowPatientTypeModal] =
    useState(false);

  useEffect(() => {
    const savedLanguage =
      Cookies.get("pulmocare-language") as Language | undefined;

    if (
      savedLanguage === "en" ||
      savedLanguage === "tl" ||
      savedLanguage === "ceb"
    ) {
      setLanguage(savedLanguage);
    }

    const handleLanguageChange = () => {
      const updatedLanguage =
        Cookies.get("pulmocare-language") as Language | undefined;

      if (
        updatedLanguage === "en" ||
        updatedLanguage === "tl" ||
        updatedLanguage === "ceb"
      ) {
        setLanguage(updatedLanguage);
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

  const t = translations[language] as any;
  

  const handlePatientTypeSelect = (
    patientType: "self" | "other"
  ) => {
    setShowPatientTypeModal(false);

    router.push(
      `/appointment/patient-information?patientType=${patientType}`
    );
  };

  const firstName =
    user?.name?.trim()?.split(/\s+/)[0] || "there";

  const services = [
  {
    title:
      t?.home?.services?.appointment ||
      "Clinic Appointment",
    description:
      t?.home?.services?.appointmentDescription ||
      "Schedule a visit with our healthcare team.",
    type: "appointment",
    color: "#D94A45",
    iconClass:
      "bg-[#FFF4F3] text-[#D94A45] dark:bg-red-950/30 dark:text-red-400",
  },
  {
    title:
      t?.home?.services?.teleconsultation ||
      "Teleconsultation",
    description:
      t?.home?.services?.teleconsultationDescription ||
      "Talk with a healthcare professional remotely.",
    type: "teleconsultation",
    color: "#3F82B5",
    iconClass:
      "bg-[#F0F7FC] text-[#3F82B5] dark:bg-blue-950/30 dark:text-blue-400",
  },
  {
    title:
      t?.home?.services?.records ||
      "Health Information",
    description:
      t?.home?.services?.recordsDescription ||
      "Keep your personal healthcare information organized.",
    type: "records",
    color: "#687178",
    iconClass:
      "bg-[#F3F4F5] text-[#687178] dark:bg-dark-300 dark:text-gray-400",
  },
];

  return (
    <div className="pulmocare-background">
      <Navbar />

      <PatientTopbar user={user} />

      <main>
        {/* -------------------------------------------------- */}
        {/* HEADER */}
        {/* -------------------------------------------------- */}
        <section className="px-4 pb-6 pt-7 sm:px-8 sm:pb-8 sm:pt-8 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D94A45]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E4B83D]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#3F82B5]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#687178]" />
            </div>

            <div className="mt-5 max-w-3xl sm:mt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#687178] sm:text-sm">
                PulmoCare
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#27313A] dark:text-white sm:mt-3 sm:text-4xl lg:text-5xl">
                {t?.home?.greeting
                  ? t.home.greeting.replace(
                      "{name}",
                      firstName
                    )
                  : `Hello, ${firstName}.`}
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#687178] sm:mt-4 sm:text-lg sm:leading-7">
                {t?.home?.welcome ||
                  "A simple place to check your symptoms, manage appointments, and stay connected with your healthcare needs."}
              </p>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------- */}
        {/* PRIMARY ACTIONS */}
        {/* -------------------------------------------------- */}
        <section className="px-4 pb-8 sm:px-8 sm:pb-10 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="mb-4 sm:mb-5">
              <h2 className="text-lg font-bold text-[#27313A] dark:text-white sm:text-xl">
                {t?.home?.whatWouldYouLikeToDo ||
                  "What would you like to do?"}
              </h2>

              <p className="mt-1 text-xs text-[#687178] sm:text-sm">
                {t?.home?.chooseAction ||
                  "Choose an option to get started."}
              </p>
            </div>

            <div className="grid gap-3 sm:gap-5 lg:grid-cols-2">
              {/* PRE-DIAGNOSIS */}
              <Link
                href="/pre-diagnosis"
                className="group relative overflow-hidden rounded-3xl border border-[#E7C9C7] bg-gradient-to-br from-[#FDE8E7] via-[#F9D6D4] to-[#F3C2BF] p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-dark-500 dark:from-dark-400 dark:via-dark-400 dark:to-dark-300 sm:p-8"
              >
                <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#D94A45]/10" />

                <div className="relative">
                  <div className="flex items-start justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D94A45]/15 text-[#C63F3B] sm:h-12 sm:w-12">
                      <ClipboardIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>

                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#D94A45] shadow-sm transition-transform duration-300 group-hover:translate-x-1 sm:h-10 sm:w-10">
                      <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                  </div>

                  <div className="mt-5 sm:mt-7">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B53D39] sm:text-sm">
                      {t?.home?.preDiagnosisLabel ||
                        "Symptom Check"}
                    </p>

                    <h3 className="mt-1.5 text-xl font-bold text-[#27313A] dark:text-white sm:mt-2 sm:text-2xl">
                      {t?.home?.preDiagnosisTitle ||
                        "Check your symptoms"}
                    </h3>

                    <p className="mt-2 max-w-lg text-xs leading-5 text-[#687178] dark:text-gray-300 sm:mt-3 sm:text-sm sm:leading-6">
                      {t?.home?.preDiagnosisDescription ||
                        "Answer a few guided questions about your symptoms and receive a preliminary result to help you understand your next step."}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-[#D94A45] sm:mt-7 sm:text-sm">
                    {t?.home?.startCheck ||
                      "Start symptom check"}

                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>

              {/* APPOINTMENT */}
              <button
                type="button"
                onClick={() => setShowPatientTypeModal(true)}
                className="group relative overflow-hidden rounded-3xl border border-[#CFE1EE] bg-[#F0F7FC] p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-dark-500 dark:bg-dark-400 sm:p-8"
              >
                <div className="absolute -bottom-14 -right-10 h-36 w-36 rounded-full bg-[#3F82B5]/10" />

                <div className="relative">
                  <div className="flex items-start justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#3F82B5]/15 text-[#3F82B5] sm:h-12 sm:w-12">
                      <CalendarIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>

                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#3F82B5] shadow-sm transition-transform duration-300 group-hover:translate-x-1 sm:h-10 sm:w-10">
                      <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                  </div>

                  <div className="mt-5 sm:mt-7">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#3F82B5] sm:text-sm">
                      {t?.home?.appointmentLabel ||
                        "Healthcare Visit"}
                    </p>

                    <h3 className="mt-1.5 text-xl font-bold text-[#27313A] dark:text-white sm:mt-2 sm:text-2xl">
                      {t?.home?.appointmentTitle ||
                        "Book an appointment"}
                    </h3>

                    <p className="mt-2 max-w-lg text-xs leading-5 text-[#687178] dark:text-gray-300 sm:mt-3 sm:text-sm sm:leading-6">
                      {t?.home?.appointmentDescription ||
                        "Choose a service and schedule a visit that works for you. You can also arrange a teleconsultation when available."}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-[#3F82B5] sm:mt-7 sm:text-sm">
                    {t?.home?.bookAppointment ||
                      "Book an appointment"}

                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------- */}
        {/* CARE AT A GLANCE */}
        {/* -------------------------------------------------- */}
        <section className="px-4 pb-8 sm:px-8 sm:pb-12 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="rounded-3xl border border-[#E2E5E7] bg-white p-5 shadow-sm dark:border-dark-500 dark:bg-dark-400 sm:p-8">
              <div className="grid gap-5 lg:grid-cols-[1fr_2fr] lg:items-center lg:gap-8">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-8 rounded-full bg-[#D94A45]" />
                    <span className="h-1.5 w-5 rounded-full bg-[#E4B83D]" />
                    <span className="h-1.5 w-7 rounded-full bg-[#3F82B5]" />
                  </div>

                  <h2 className="mt-4 text-xl font-bold text-[#27313A] dark:text-white sm:mt-5 sm:text-2xl">
                    {t?.home?.careAtAGlance ||
                      "Your care at a glance"}
                  </h2>

                  <p className="mt-2 max-w-md text-xs leading-5 text-[#687178] dark:text-gray-300 sm:text-sm sm:leading-6">
                    {t?.home?.careAtAGlanceDescription ||
                      "PulmoCare brings your symptom checking and appointment needs together in one convenient place."}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-4">
                  {/* SYMPTOM CHECK */}
                  <div className="flex items-center gap-3 rounded-2xl bg-[#FFFBEA] p-3.5 dark:bg-dark-300 sm:block sm:p-5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E4B83D]/20 text-[#A77D00] sm:h-10 sm:w-10">
                      <ClipboardIcon className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-semibold text-[#27313A] sm:mt-4">
                        {t?.home?.symptomCheck ||
                          "Symptom Check"}
                      </h3>

                      <p className="mt-0.5 text-xs leading-5 text-[#687178]">
                        {t?.home?.symptomCheckShort ||
                          "Guided questions based on your symptoms."}
                      </p>
                    </div>
                  </div>

                  {/* APPOINTMENTS */}
                  <div className="flex items-center gap-3 rounded-2xl bg-[#F0F7FC] p-3.5 dark:bg-dark-300 sm:block sm:p-5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#3F82B5]/15 text-[#3F82B5] sm:h-10 sm:w-10">
                      <CalendarIcon className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-semibold text-[#27313A] dark:text-white sm:mt-4">
                        {t?.home?.appointments ||
                          "Appointments"}
                      </h3>

                      <p className="mt-0.5 text-xs leading-5 text-[#687178] dark:text-gray-300">
                        {t?.home?.appointmentsShort ||
                          "Manage your healthcare visits easily."}
                      </p>
                    </div>
                  </div>

                  {/* HEALTH PROFILE */}
                  <div className="flex items-center gap-3 rounded-2xl bg-[#F3F4F5] p-3.5 dark:bg-dark-300 sm:block sm:p-5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#687178]/10 text-[#687178] sm:h-10 sm:w-10">
                      <UserIcon className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-semibold text-[#27313A] dark:text-white sm:mt-4">
                        {t?.home?.healthProfile ||
                          "Health Profile"}
                      </h3>

                      <p className="mt-0.5 text-xs leading-5 text-[#687178] dark:text-gray-300">
                        {t?.home?.healthProfileShort ||
                          "Keep important health information organized."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------- */}
        {/* PERSONAL / HUMAN SECTION */}
        {/* -------------------------------------------------- */}
        <section className="px-4 pb-8 sm:px-8 sm:pb-12 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="grid overflow-hidden rounded-3xl border border-[#E2E5E7] bg-white shadow-sm dark:border-dark-500 dark:bg-dark-400 lg:grid-cols-2">
              {/* IMAGE */}
             <div className="relative h-[220px] overflow-hidden bg-[#EDF3F6] dark:bg-dark-300 sm:h-[320px] lg:h-auto">
                <Image
                  src="/assets/images/home.png"
                  alt="PulmoCare healthcare"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#27313A]/25 via-transparent to-transparent" />

                <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-medium text-[#27313A] shadow-sm backdrop-blur-sm dark:bg-dark-400/90 dark:text-white sm:bottom-5 sm:left-5 sm:px-4 sm:py-2 sm:text-xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D94A45] sm:h-2 sm:w-2" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E4B83D] sm:h-2 sm:w-2" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3F82B5] sm:h-2 sm:w-2" />

                  {t?.home?.careYouCanTrust ||
                    "Care you can trust"}
                </div>
              </div>

              {/* CONTENT */}
              <div className="flex flex-col justify-center p-5 sm:p-10 lg:p-12">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#D94A45]" />
                  <span className="h-2 w-2 rounded-full bg-[#E4B83D]" />
                  <span className="h-2 w-2 rounded-full bg-[#3F82B5]" />
                </div>

                <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#27313A] dark:text-white sm:mt-5 sm:text-3xl">
                  {t?.home?.healthStarts ||
                    "Your health deserves thoughtful care."}
                </h2>

                <p className="mt-3 text-xs leading-6 text-[#687178] dark:text-gray-300 sm:mt-4 sm:text-sm sm:leading-7">
                  {t?.home?.healthStartsDescription ||
                    "PulmoCare is designed to make the first steps of seeking care easier. Whether you are checking symptoms or preparing for a clinic visit, the goal is to give you a clearer and more organized experience."}
                </p>

                <div className="mt-5 space-y-3 sm:mt-7 sm:space-y-4">
                  {/* STEP 1 */}
                  <div className="flex gap-3">
                    <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D94A45]/10 text-sm font-bold text-[#D94A45]">
                      1
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#27313A] dark:text-white sm:text-base">
                        {t?.home?.stepOneTitle ||
                          "Tell us what you are experiencing"}
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-[#687178] dark:text-gray-300 sm:text-sm sm:leading-6">
                        {t?.home?.stepOneDescription ||
                          "Describe your symptoms or answer the guided questions."}
                      </p>
                    </div>
                  </div>

                  {/* STEP 2 */}
                  <div className="flex gap-3">
                    <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E4B83D]/20 text-sm font-bold text-[#A77D00]">
                      2
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#27313A] dark:text-white sm:text-base">
                        {t?.home?.stepTwoTitle ||
                          "Review your preliminary result"}
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-[#687178] dark:text-gray-300 sm:text-sm sm:leading-6">
                        {t?.home?.stepTwoDescription ||
                          "Use the result as guidance, not as a replacement for professional medical advice."}
                      </p>
                    </div>
                  </div>

                  {/* STEP 3 */}
                  <div className="flex gap-3">
                    <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3F82B5]/15 text-sm font-bold text-[#3F82B5]">
                      3
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#27313A] sm:text-base">
                        {t?.home?.stepThreeTitle ||
                          "Take the next step"}
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-[#687178] sm:text-sm sm:leading-6">
                        {t?.home?.stepThreeDescription ||
                          "Book an appointment or seek appropriate medical attention when needed."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------- */}
        {/* SERVICES */}
        {/* -------------------------------------------------- */}
        <section className="px-4 pb-8 sm:px-8 sm:pb-12 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="mb-5 sm:mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#3F82B5] sm:text-sm">
                {t?.home?.servicesLabel ||
                  "Healthcare services"}
              </p>

              <h2 className="mt-1.5 text-xl font-bold text-[#27313A] dark:text-white sm:mt-2 sm:text-3xl">
                {t?.home?.servicesTitle ||
                  "Support for your healthcare journey"}
              </h2>

              <p className="mt-1.5 max-w-2xl text-xs leading-5 text-[#687178] dark:text-gray-300 sm:mt-2 sm:text-sm sm:leading-6">
                {t?.home?.servicesDescription ||
                  "Access essential healthcare tools without making the process complicated."}
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-3 md:gap-4">
              {services.map((service) => (
                <div
                  key={service.title}
                  className="group rounded-2xl border border-[#E2E5E7] bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-dark-500 dark:bg-dark-400 sm:rounded-3xl sm:p-6"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl sm:h-11 sm:w-11 sm:rounded-2xl ${service.iconClass}`}
                  >
                    <ServiceIcon
                      type={service.type}
                      className="h-5 w-5"
                    />
                  </div>

                  <h3 className="mt-3 font-semibold text-[#27313A] dark:text-white sm:mt-5">
                    {service.title}
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-[#687178] dark:text-gray-300 sm:mt-2 sm:text-sm sm:leading-6">
                    {service.description}
                  </p>

                  <div
                    className="mt-4 h-1 w-7 rounded-full transition-all duration-300 group-hover:w-12 sm:mt-5 sm:w-8 sm:group-hover:w-14"
                    style={{
                      backgroundColor: service.color,
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* -------------------------------------------------- */}
        {/* TRUSTED PARTNERS */}
        {/* -------------------------------------------------- */}
        <section className="px-4 pb-10 sm:px-8 sm:pb-16 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="rounded-3xl border border-[#E2E5E7] bg-white p-5 shadow-sm dark:border-dark-500 dark:bg-dark-400 sm:p-9">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#687178] sm:text-sm">
                    {t?.home?.partnersLabel ||
                      "Community & healthcare partners"}
                  </p>

                  <h2 className="mt-1.5 text-xl font-bold text-[#27313A] dark:text-white sm:mt-2 sm:text-2xl">
                    {t?.home?.partnersTitle ||
                      "Working together for better care"}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#D94A45]" />
                  <span className="h-2 w-2 rounded-full bg-[#E4B83D]" />
                  <span className="h-2 w-2 rounded-full bg-[#3F82B5]" />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-8 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
                {[
                  {
                    src: "/assets/images/dswd.png",
                    alt: "DSWD",
                    border: "#D94A45",
                  },
                  {
                    src: "/assets/images/philhealth.png",
                    alt: "PhilHealth",
                    border: "#3F82B5",
                  },
                  {
                    src: "/assets/images/cfi.png",
                    alt: "CFI",
                    border: "#E4B83D",
                  },
                  {
                    src: "/assets/images/mamifipp.png",
                    alt: "Mami FIPP",
                    border: "#687178",
                  },
                  {
                    src: "/assets/images/singapor.jpeg",
                    alt: "Singapore",
                    border: "#D94A45",
                  },
                  {
                    src: "/assets/images/pcso.jpeg",
                    alt: "PCSO",
                    border: "#3F82B5",
                  },
                ].map((partner) => (
                  <div
                    key={partner.alt}
                    className="flex h-24 items-center justify-center rounded-2xl border bg-[#FAFAFA] p-3 transition-all duration-300 hover:bg-white hover:shadow-sm dark:bg-dark-300 dark:hover:bg-dark-500 sm:h-28 sm:p-4"
                    style={{
                      borderColor: `${partner.border}35`,
                    }}
                  >
                    <div className="relative h-16 w-full sm:h-20">
                      <Image
                        src={partner.src}
                        alt={partner.alt}
                        fill
                        className="object-contain"
                        sizes="180px"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <Footer t={t} />
      </main>

      {/* -------------------------------------------------- */}
      {/* PATIENT TYPE MODAL */}
      {/* -------------------------------------------------- */}
      <PatientTypeModal
        open={showPatientTypeModal}
        onClose={() => setShowPatientTypeModal(false)}
        onSelect={handlePatientTypeSelect}
        t={t}
      />
    </div>
  );
}