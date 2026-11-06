"use client";

import { X, User, Users } from "lucide-react";

type PatientType = "self" | "other";

type PatientTypeModalProps = {
  open: boolean;
  onClose: () => void;
  onSelect: (type: PatientType) => void;
  t: {
    appointmentFor: string;
    appointmentForDescription: string;
    myself: string;
    myselfDescription: string;
    someoneElse: string;
    someoneElseDescription: string;
    cancel: string;
    close: string;
  };
};

export default function PatientTypeModal({
  open,
  onClose,
  onSelect,
  t,
}: PatientTypeModalProps) {
  if (!open) return null;

  return (
    <div
      className="
        fixed
        inset-0
        z-[100]
        flex
        items-center
        justify-center
        bg-black/50
        px-4
        backdrop-blur-sm
      "
      onClick={onClose}
    >
      <div
        className="
          relative
          w-full
          max-w-lg
          overflow-hidden
          rounded-3xl
          border
          border-gray-200
          bg-white
          p-6
          shadow-2xl
          dark:border-dark-500
          dark:bg-dark-400
          sm:p-8
        "
        onClick={(event) => event.stopPropagation()}
      >
        {/* Background glows */}
        <div
          className="
            pointer-events-none
            absolute
            -right-20
            -top-20
            h-48
            w-48
            rounded-full
            bg-red-500/10
            blur-3xl
          "
        />

        <div
          className="
            pointer-events-none
            absolute
            -bottom-20
            -left-20
            h-48
            w-48
            rounded-full
            bg-yellow-400/10
            blur-3xl
          "
        />

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="
            absolute
            right-4
            top-4
            z-10
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-full
            text-gray-500
            transition
            hover:bg-gray-100
            hover:text-gray-800
            dark:text-gray-400
            dark:hover:bg-dark-500
            dark:hover:text-white
          "
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="relative text-center">
          <div
            className="
              mx-auto
              flex
              h-14
              w-14
              items-center
              justify-center
              rounded-2xl
              bg-gradient-to-br
              from-red-500/10
              to-yellow-400/20
              text-red-600
              ring-1
              ring-red-100
              dark:text-red-400
              dark:ring-red-500/20
            "
          >
            <Users className="h-7 w-7" />
          </div>

          <h2
            className="
              mt-5
              text-2xl
              font-bold
              tracking-tight
              text-gray-900
              dark:text-white
            "
          >
            {t.appointmentFor}
          </h2>

          <p
            className="
              mx-auto
              mt-2
              max-w-md
              text-sm
              leading-6
              text-gray-600
              dark:text-gray-300
            "
          >
            {t.appointmentForDescription}
          </p>
        </div>

        {/* Options */}
        <div className="relative mt-7 space-y-4">
          {/* Myself */}
          <button
            type="button"
            onClick={() => onSelect("self")}
            className="
              group
              flex
              w-full
              items-center
              gap-4
              rounded-2xl
              border
              border-gray-200
              bg-white
              p-5
              text-left
              shadow-sm
              transition
              duration-200
              hover:-translate-y-0.5
              hover:border-red-200
              hover:bg-red-50/60
              hover:shadow-md
              dark:border-dark-500
              dark:bg-dark-400
              dark:hover:border-red-500/40
              dark:hover:bg-red-500/10
            "
          >
            <div
              className="
                flex
                h-12
                w-12
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-gradient-to-br
                from-red-500/10
                to-yellow-400/20
                text-red-600
                ring-1
                ring-red-100
                transition
                group-hover:scale-105
                dark:text-red-400
                dark:ring-red-500/20
              "
            >
              <User className="h-6 w-6" />
            </div>

            <div className="min-w-0">
              <p
                className="
                  font-semibold
                  text-gray-900
                  dark:text-white
                "
              >
                {t.myself}
              </p>

              <p
                className="
                  mt-1
                  text-sm
                  leading-5
                  text-gray-500
                  dark:text-gray-400
                "
              >
                {t.myselfDescription}
              </p>
            </div>
          </button>

          {/* Someone Else */}
          <button
            type="button"
            onClick={() => onSelect("other")}
            className="
              group
              flex
              w-full
              items-center
              gap-4
              rounded-2xl
              border
              border-gray-200
              bg-white
              p-5
              text-left
              shadow-sm
              transition
              duration-200
              hover:-translate-y-0.5
              hover:border-red-200
              hover:bg-red-50/60
              hover:shadow-md
              dark:border-dark-500
              dark:bg-dark-400
              dark:hover:border-red-500/40
              dark:hover:bg-red-500/10
            "
          >
            <div
              className="
                flex
                h-12
                w-12
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-gradient-to-br
                from-yellow-400/10
                to-red-500/10
                text-red-600
                ring-1
                ring-red-100
                transition
                group-hover:scale-105
                dark:text-red-400
                dark:ring-red-500/20
              "
            >
              <Users className="h-6 w-6" />
            </div>

            <div className="min-w-0">
              <p
                className="
                  font-semibold
                  text-gray-900
                  dark:text-white
                "
              >
                {t.someoneElse}
              </p>

              <p
                className="
                  mt-1
                  text-sm
                  leading-5
                  text-gray-500
                  dark:text-gray-400
                "
              >
                {t.someoneElseDescription}
              </p>
            </div>
          </button>
        </div>

        {/* Cancel */}
        <button
          type="button"
          onClick={onClose}
          className="
            relative
            mt-6
            w-full
            rounded-xl
            px-4
            py-3
            text-sm
            font-medium
            text-gray-500
            transition
            hover:bg-gray-100
            hover:text-gray-800
            dark:text-gray-400
            dark:hover:bg-dark-500
            dark:hover:text-white
          "
        >
          {t.cancel}
        </button>
      </div>
    </div>
  );
}