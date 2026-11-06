"use client";

import { useEffect, useState } from "react";

import ThemeSettings from "@/components/ThemeSettings";
import PatientNotifications from "@/components/PatientNotifications";

type PatientTopbarProps = {
  user?: {
    name?: string;
    email?: string;
  } | null;
};

const PatientTopbar = ({
  user,
}: PatientTopbarProps) => {
  const [firstName, setFirstName] = useState("Patient");

  useEffect(() => {
    if (user?.name) {
      const name = user.name.trim();

      if (name) {
        setFirstName(name.split(/\s+/)[0]);
      }
    }
  }, [user]);

  return (
    <div
      className="
        fixed
        right-0
        top-0
        z-40
        flex
        h-16
        items-center
        justify-end
        px-4
        sm:px-6
        md:left-72
        md:px-8
        pointer-events-none
      "
    >
      <div
        className="
          pointer-events-auto
          flex
          items-center
          gap-1
          rounded-2xl
          px-1.5
          py-1.5
          sm:gap-2
          sm:px-2
        "
      >
        {/* =====================================================
            NOTIFICATIONS
        ====================================================== */}

        <div
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-xl
            text-[#687178]
            transition-all
            duration-200
            hover:bg-white/70
            hover:text-[#D94A45]
            dark:text-gray-300
            dark:hover:bg-dark-300/60
          "
          title="Notifications"
        >
          <PatientNotifications />
        </div>

        {/* =====================================================
            SETTINGS / APPEARANCE
        ====================================================== */}

        <div
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-xl
            text-[#687178]
            transition-all
            duration-200
            hover:bg-white/70
            hover:text-[#3F82B5]
            dark:text-gray-300
            dark:hover:bg-dark-300/60
          "
          title="Appearance"
        >
          <ThemeSettings />
        </div> 

        {/* =====================================================
            SMALL DIVIDER
        ====================================================== */}

        <div
          className="
            mx-1
            h-5
            w-px
            bg-[#687178]/15
            sm:mx-2
            dark:bg-white/10
          "
        />

        {/* =====================================================
            SIGNED-IN USER
        ====================================================== */}

        <div
          className="
            flex
            items-center
            gap-2
            rounded-xl
            px-1.5
            py-1
            sm:gap-2.5
            sm:px-2
          "
        >
          {/* Avatar */}

          <div
            className="
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-full
              bg-[#D94A45]/10
              text-xs
              font-bold
              text-[#D94A45]
              ring-1
              ring-[#D94A45]/10
            "
          >
            {firstName.charAt(0).toUpperCase()}
          </div>

          {/* User name */}

          <div className="hidden sm:block">
            <p
              className="
                max-w-[140px]
                truncate
                text-sm
                font-semibold
                leading-tight
                text-[#27313A]
                dark:text-white
              "
            >
              {firstName}
            </p>

            <p
              className="
                mt-0.5
                text-[9px]
                font-medium
                uppercase
                tracking-[0.1em]
                text-[#687178]
                dark:text-gray-400
              "
            >
              Signed in
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientTopbar;