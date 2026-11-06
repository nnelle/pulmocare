"use client";

import { CheckCircle2, X } from "lucide-react";

type AppointmentSuccessModalProps = {
  open: boolean;
  onClose: () => void;
  isTeleconsultation: boolean;
  t: {
    appointmentSuccessTitle: string;
    appointmentSuccessMessage: string;
    teleconsultationSuccessMessage: string;
    done: string;
    close: string;
  };
};

export default function AppointmentSuccessModal({
  open,
  onClose,
  isTeleconsultation,
  t,
}: AppointmentSuccessModalProps) {
  if (!open) return null;

  return (
    <div
      className="
        fixed
        inset-0
        z-[200]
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
          max-w-md
          overflow-hidden
          rounded-3xl
          border
          border-gray-200
          bg-white
          p-7
          text-center
          shadow-2xl
          dark:border-dark-500
          dark:bg-dark-400
          sm:p-8
        "
        onClick={(event) =>
          event.stopPropagation()
        }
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

        {/* Success icon */}

        <div
          className="
            relative
            mx-auto
            flex
            h-16
            w-16
            items-center
            justify-center
            rounded-full
            bg-green-100
            text-green-600
            ring-8
            ring-green-50
            dark:bg-green-500/10
            dark:text-green-400
            dark:ring-green-500/5
          "
        >
          <CheckCircle2 className="h-9 w-9" />
        </div>

        {/* Title */}

        <h2
          className="
            relative
            mt-6
            text-2xl
            font-bold
            tracking-tight
            text-gray-900
            dark:text-white
          "
        >
          {t.appointmentSuccessTitle}
        </h2>

        {/* Message */}

        <p
          className="
            relative
            mx-auto
            mt-3
            max-w-sm
            text-sm
            leading-6
            text-gray-600
            dark:text-gray-300
          "
        >
          {isTeleconsultation
            ? t.teleconsultationSuccessMessage
            : t.appointmentSuccessMessage}
        </p>

        {/* Done button */}

        <button
          type="button"
          onClick={onClose}
          className="
            relative
            mt-7
            w-full
            rounded-xl
            bg-gradient-to-r
            from-red-600
            to-yellow-500
            px-5
            py-3
            text-sm
            font-bold
            text-white
            shadow-lg
            shadow-red-500/20
            transition-all
            hover:-translate-y-0.5
            hover:shadow-xl
            active:translate-y-0
          "
        >
          {t.done}
        </button>
      </div>
    </div>
  );
}