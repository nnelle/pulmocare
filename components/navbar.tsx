"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import ThemeSettings from "@/components/ThemeSettings";
import PatientNotifications from "@/components/PatientNotifications";
import PatientTypeModal from "@/components/PatientTypeModal";
import { logoutAccount,  getCurrentUserRole, } from "@/lib/actions/auth.actions";

import en from "@/lib/i18n/en";
import tl from "@/lib/i18n/tl";
import ceb from "@/lib/i18n/ceb";

const navItems = [
  {
    label: "Home",
    href: "/home",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v11h14V9" />
        <path d="M9 20v-6h6v6" />
      </svg>
    ),
  },
  {
    label: "Pre-Diagnosis",
    href: "/pre-diagnosis",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <path d="M9 2h6" />
        <path d="M9 2v4" />
        <path d="M15 2v4" />
        <rect x="4" y="5" width="16" height="17" rx="2" />
        <path d="M8 11h8" />
        <path d="M8 15h5" />
        <path d="M8 19h3" />
      </svg>
    ),
  },
  {
    label: "Clinic Appointments",
    href: "/appointments",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M16 2v4" />
        <path d="M8 2v4" />
        <path d="M3 10h18" />
        <path d="M8 14h2" />
        <path d="M14 14h2" />
        <path d="M8 18h2" />
      </svg>
    ),
  },
   {
    label: "Teleconsultations",
    href: "/appointments",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M16 2v4" />
        <path d="M8 2v4" />
        <path d="M3 10h18" />
        <path d="M8 14h2" />
        <path d="M14 14h2" />
        <path d="M8 18h2" />
      </svg>
    ),
  },
  {
    label: "Profile",
    href: "/profile",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
      </svg>
    ),
  },
  {
  label: "Activity Logs",
  href: "/admin/activityLogs",
  icon: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-5 w-5"
    >
      <path d="M3 3v18h18" />
      <path d="M18 17V9" />
      <path d="M13 17V5" />
      <path d="M8 17v-3" />
    </svg>
    ),
  },
  {
  label: "Manage Clinic Availability",
  href: "/admin/clinic-availability",
  icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M16 2v4" />
        <path d="M8 2v4" />
        <path d="M3 10h18" />
        <path d="m9 16 2 2 4-4" />
      </svg>
    ),
  },
  {
  label: "Register New Patient",
  href: "/register",
  icon: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-5 w-5"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="10" cy="7" r="4" />
      <path d="M19 8v6" />
      <path d="M22 11h-6" />
    </svg>
    ),
  },
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <rect x="3" y="3" width="8" height="8" rx="1" />
        <rect x="13" y="3" width="8" height="5" rx="1" />
        <rect x="13" y="10" width="8" height="11" rx="1" />
        <rect x="3" y="13" width="8" height="8" rx="1" />
      </svg>
    ),
  },
];

const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();

  const [language, setLanguage] =
    useState<"en" | "tl" | "ceb">("en");

  const [userRole, setUserRole] = useState<
    "admin" | "doctor" | "patient" | null
  >(null);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showPatientTypeModal, setShowPatientTypeModal] =
    useState(false);

  const [appointmentType, setAppointmentType] = useState<
    "clinic" | "teleconsultation"
  >("clinic");
  /*
   * ============================================================
   * LANGUAGE
   * ============================================================
   */

  useEffect(() => {
    const updateLanguage = () => {
      const match = document.cookie.match(
        /(?:^|;\s*)pulmocare-language=([^;]+)/
      );

      const cookieLanguage = match?.[1];

      if (
        cookieLanguage === "en" ||
        cookieLanguage === "tl" ||
        cookieLanguage === "ceb"
      ) {
        setLanguage(cookieLanguage);
      }
    };

    updateLanguage();

    window.addEventListener(
      "pulmocare-language-change",
      updateLanguage
    );

    return () => {
      window.removeEventListener(
        "pulmocare-language-change",
        updateLanguage
      );
    };
  }, []);

  const t =
    language === "tl"
      ? tl
      : language === "ceb"
        ? ceb
        : en;

        /*
    * ============================================================
    * USER ROLE
    * ============================================================
    */

    useEffect(() => {
      let isMounted = true;

      const loadUserRole = async () => {
        try {
          const role = await getCurrentUserRole();

          if (isMounted) {
            setUserRole(role);
          }
        } catch (error) {
          console.error(
            "Failed to load user role:",
            error
          );
        }
      };

      loadUserRole();

      return () => {
        isMounted = false;
      };
    }, []);

  /*
   * ============================================================
   * LOGOUT
   * ============================================================
   */

    const handleLogout = async () => {
    try {
      setIsSidebarOpen(false);

      await logoutAccount();

      // Redirect to the public landing page
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  /*
  * ============================================================
  * APPOINTMENT PATIENT TYPE
  * ============================================================
  */

  const handleAppointments = (
    type: "clinic" | "teleconsultation"
  ) => {
    setAppointmentType(type);
    setIsSidebarOpen(false);
    setShowPatientTypeModal(true);
  };

  const handlePatientTypeSelect = (
    type: "self" | "other"
  ) => {
    setShowPatientTypeModal(false);
    setIsSidebarOpen(false);

    router.push(
      `/appointment/patient-information?patientType=${type}&appointmentType=${appointmentType}`
    );
  };
  /*
   * ============================================================
   * ACTIVE NAVIGATION
   * ============================================================
   */

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname.startsWith(href);
  };

  /*
   * ============================================================
   * CLOSE SIDEBAR WHEN ROUTE CHANGES
   * ============================================================
   */

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  /*
   * ============================================================
   * BODY SCROLL LOCK ON MOBILE
   * ============================================================
   */

  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isSidebarOpen]);

  return (
    <>
      {/* ========================================================
          MOBILE TOP BAR
      ======================================================== */}

      <header
        className="
          fixed
          left-0
          right-0
          top-0
          z-50
          flex
          h-16
          items-center
          justify-between
          border-b
          border-yellow-200
          bg-gradient-to-r
          from-yellow-50
          via-yellow-100
          to-yellow-200/80
          px-4
          shadow-sm
          backdrop-blur-xl
          md:hidden
          dark:border-dark-500
          dark:bg-dark-400/95
          dark:bg-none
        "
      >
        {/* Red → Yellow Accent */}
        <div
          className="
            pointer-events-none
            absolute
            bottom-0
            left-0
            h-[2px]
            w-full
            bg-gradient-to-r
            from-red-200
            via-red-500
            to-yellow-600
          "
        />

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label={
            isSidebarOpen
              ? "Close navigation menu"
              : "Open navigation menu"
          }
          aria-expanded={isSidebarOpen}
          onClick={() =>
            setIsSidebarOpen((previous) => !previous)
          }
          className="
            relative
            z-10
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-xl
            border
            border-yellow-300
            bg-white/80
            text-gray-700
            shadow-sm
            transition-all
            duration-200
            hover:bg-white
            hover:text-red-700
            dark:border-dark-500
            dark:bg-dark-300/80
            dark:text-gray-200
          "
        >
          <span className="sr-only">
            {isSidebarOpen
              ? "Close navigation menu"
              : "Open navigation menu"}
          </span>

          <div className="flex flex-col gap-1.5">
            <span
              className={`
                block
                h-0.5
                w-5
                rounded-full
                bg-current
                transition-all
                duration-200
                ${
                  isSidebarOpen
                    ? "translate-y-2 rotate-45"
                    : ""
                }
              `}
            />

            <span
              className={`
                block
                h-0.5
                w-5
                rounded-full
                bg-current
                transition-all
                duration-200
                ${
                  isSidebarOpen
                    ? "opacity-0"
                    : "opacity-100"
                }
              `}
            />

            <span
              className={`
                block
                h-0.5
                w-5
                rounded-full
                bg-current
                transition-all
                duration-200
                ${
                  isSidebarOpen
                    ? "-translate-y-2 -rotate-45"
                    : ""
                }
              `}
            />
          </div>
        </button>

        {/* Mobile Brand */}
        <Link
          href="/"
          className="
            absolute
            left-1/2
            flex
            -translate-x-1/2
            items-center
            gap-2
            rounded-xl
            px-2
            py-1
          "
          onClick={() => setIsSidebarOpen(false)}
        >
          <div
            className="
              relative
              h-9
              w-9
              overflow-hidden
              rounded-lg
              bg-white
              shadow-sm
            "
          >
            <Image
              src="/assets/images/image.png"
              alt="Naval Doctors Healthcare Service Inc."
              fill
              className="object-contain p-1"
              priority
            />
          </div>

          <div className="hidden xs:block">
            <p className="text-xs font-bold leading-tight text-red-700 dark:text-red-400">
              Naval Doctors
            </p>

            <p className="text-[10px] font-medium leading-tight text-gray-600 dark:text-gray-300">
              Healthcare Service Inc.
            </p>
          </div>
        </Link>

        {/* Mobile Notification */}
        <div className="relative z-10">
          <PatientNotifications />
        </div>
      </header>

      {/* ========================================================
          SIDEBAR BACKDROP - MOBILE
      ======================================================== */}

      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setIsSidebarOpen(false)}
          className="
            fixed
            inset-0
            z-40
            bg-black/40
            backdrop-blur-[2px]
            md:hidden
          "
        />
      )}

      {/* ========================================================
          SIDEBAR
      ======================================================== */}

      <aside
        className={`
          fixed
          bottom-0
          left-0
          top-0
          z-50
          flex
          w-72
          flex-col
          border-r
          border-yellow-200
          bg-gradient-to-b
          from-yellow-50
          via-yellow-100
          to-yellow-50
          shadow-2xl
          transition-transform
          duration-300
          ease-in-out
          dark:border-dark-500
          dark:bg-dark-400
          dark:bg-none
          md:translate-x-0
          ${
            isSidebarOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        {/* ======================================================
            SIDEBAR BRAND
        ====================================================== */}

        <div className="relative border-b border-yellow-200 p-5 dark:border-dark-500">
          <div
            className="
              pointer-events-none
              absolute
              bottom-0
              left-0
              h-[2px]
              w-full
              bg-gradient-to-r
              from-red-200
              via-red-500
              to-yellow-600
            "
          />

          <Link
            href="/"
            onClick={() => setIsSidebarOpen(false)}
            className="
              flex
              items-center
              gap-3
              rounded-2xl
              bg-white/80
              p-3
              shadow-sm
              ring-1
              ring-yellow-200/70
              transition-all
              duration-200
              hover:bg-white
              hover:shadow-md
              dark:bg-dark-300/80
              dark:ring-dark-500
            "
          >
            <div
              className="
                relative
                h-12
                w-12
                shrink-0
                overflow-hidden
                rounded-xl
                bg-white
                shadow-sm
              "
            >
              <Image
                src="/assets/images/image.png"
                alt="Naval Doctors Healthcare Service Inc."
                fill
                className="object-contain p-1"
                priority
              />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-bold leading-tight text-red-700 dark:text-red-400">
                Naval Doctors
              </p>

              <p className="mt-0.5 text-xs font-medium leading-tight text-gray-600 dark:text-gray-300">
                Healthcare Service Inc.
              </p>
            </div>
          </Link>
        </div>

        {/* ======================================================
            NAVIGATION
        ====================================================== */}

        <nav className="flex-1 overflow-y-auto px-4 py-5">
          <p
            className="
              mb-3
              px-3
              text-[11px]
              font-bold
              uppercase
              tracking-wider
              text-gray-500
              dark:text-gray-400
            "
          >
            Navigation
          </p>

          <div className="flex flex-col gap-1.5">
            {navItems
              .filter((item) => {

                // Dashboard: admin and doctor only
                if (item.label === "Dashboard") {
                  return userRole === "admin" || userRole === "doctor";
                }
                // Manage Clinic Availability: admin and doctor only
                if (item.label === "Manage Clinic Availability") {
                  return userRole === "admin" || userRole === "doctor";
                }
                // Activity Logs: doctor only (existing permission)
                if (item.label === "Activity Logs") {
                  return userRole === "doctor";
                }

                // Register New Patient: admin and doctor only
                if (item.label === "Register New Patient") {
                  return (
                    userRole === "admin" ||
                    userRole === "doctor"
                  );
                }

                return true;
              })
              .map((item) => {
                const active = isActive(item.href);

              /*
               * Appointments opens PatientTypeModal
               * instead of navigating directly.
               */
              if (
                  item.label === "Clinic Appointments" ||
                  item.label === "Teleconsultations"
                ) {
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() =>
                        handleAppointments(
                          item.label === "Teleconsultations"
                            ? "teleconsultation"
                            : "clinic"
                        )
                      }
                    className={`
                      group
                      flex
                      w-full
                      items-center
                      gap-3
                      rounded-xl
                      px-3
                      py-3
                      text-left
                      text-sm
                      font-semibold
                      transition-all
                      duration-200
                      ${
                        active
                          ? `
                            bg-red-600
                            text-white
                            shadow-md
                            shadow-red-500/20
                          `
                          : `
                            text-gray-700
                            hover:bg-white/80
                            hover:text-red-700
                            dark:text-gray-200
                            dark:hover:bg-dark-300
                            dark:hover:text-red-400
                          `
                      }
                    `}
                  >
                    <span
                      className={`
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-lg
                        transition-all
                        duration-200
                        ${
                          active
                            ? "bg-white/15"
                            : "bg-yellow-100/80 group-hover:bg-red-50 dark:bg-dark-200 dark:group-hover:bg-red-950/30"
                        }
                      `}
                    >
                      {item.icon}
                    </span>

                    <span>{item.label}</span>
                  </button>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() =>
                    setIsSidebarOpen(false)
                  }
                  className={`
                    group
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    px-3
                    py-3
                    text-sm
                    font-semibold
                    transition-all
                    duration-200
                    ${
                      active
                        ? `
                          bg-red-600
                          text-white
                          shadow-md
                          shadow-red-500/20
                        `
                        : `
                          text-gray-700
                          hover:bg-white/80
                          hover:text-red-700
                          dark:text-gray-200
                          dark:hover:bg-dark-300
                          dark:hover:text-red-400
                        `
                    }
                  `}
                >
                  <span
                    className={`
                      flex
                      h-9
                      w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-lg
                      transition-all
                      duration-200
                      ${
                        active
                          ? "bg-white/15"
                          : "bg-yellow-100/80 group-hover:bg-red-50 dark:bg-dark-200 dark:group-hover:bg-red-950/30"
                      }
                    `}
                  >
                    {item.icon}
                  </span>

                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* ====================================================
              SIDEBAR TOOLS
          ==================================================== */}
       
        </nav>

        {/* ======================================================
            LOGOUT
        ====================================================== */}

        <div
          className="
            border-t
            border-yellow-200
            p-4
            dark:border-dark-500
          "
        >
          <button
            type="button"
            onClick={handleLogout}
            className="
              group
              flex
              w-full
              items-center
              gap-3
              rounded-xl
              px-3
              py-3
              text-left
              text-sm
              font-semibold
              text-gray-700
              transition-all
              duration-200
              hover:bg-red-50
              hover:text-red-700
              dark:text-gray-200
              dark:hover:bg-red-950/30
              dark:hover:text-red-400
            "
          >
            <span
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-lg
                bg-red-50
                text-red-600
                transition-all
                duration-200
                group-hover:bg-red-100
                dark:bg-red-950/30
                dark:text-red-400
                dark:group-hover:bg-red-950/50
              "
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-5 w-5"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="m16 17 5-5-5-5" />
                <path d="M21 12H9" />
              </svg>
            </span>

            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ========================================================
          PATIENT TYPE MODAL
      ======================================================== */}

      <PatientTypeModal
        open={showPatientTypeModal}
        onClose={() =>
          setShowPatientTypeModal(false)
        }
        onSelect={handlePatientTypeSelect}
        t={t}
      />
    </>
  );
};

export default Navbar;