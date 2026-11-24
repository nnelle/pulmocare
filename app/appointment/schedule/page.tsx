"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Cookies from "js-cookie";

import {
  CalendarDays,
  Clock,
  ChevronDown,
  CheckCircle2,
  FileText,
  Loader2,
} from "lucide-react";

import {
  getPredictionHistory,
  createAppointment,
  getBookedAppointmentTimes,
  getCurrentUser,
} from "@/lib/actions/auth.actions";

import {
  getAvailableTeleconsultationSlots,
  requestTeleconsultationSlot,
  type TeleconsultationSlot,
} from "@/lib/actions/teleconsultation.action";

import Navbar from "@/components/navbar";
import Footer from "@/components/Footer";
import AppointmentSuccessModal from "@/components/AppointmentSuccessModal";
import PatientTopbar from "@/components/PatientTopbar";

import en from "@/lib/i18n/en";
import tl from "@/lib/i18n/tl";
import ceb from "@/lib/i18n/ceb";

type Language = "en" | "tl" | "ceb";

const services = [
  "General Consultation",
  "Pulmonary Consultation",
  "Follow-up Consultation",
];

const timeSlots = [
  "8:00 AM",
  "8:30 AM",
  "9:00 AM",
  "9:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "1:00 PM",
  "1:30 PM",
  "2:00 PM",
  "2:30 PM",
  "3:00 PM",
  "3:30 PM",
  "4:00 PM",
  "4:30 PM",
];

// ==========================================
// GET TODAY'S DATE (PHILIPPINE TIME)
// ==========================================

const getPhilippineToday = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

type PredictionRecord = {
  $id: string;
  $createdAt: string;
  prediction?: string | null;
  confidence?: number;
  status?: string;
  triageLevel?: string;
  symptoms?: string;
};


function ScheduleAppointmentContent() {
  const searchParams = useSearchParams();

    const [user, setUser] = useState<{
    name?: string;
    email?: string;
  } | null>(null);

    useEffect(() => {
    async function loadUser() {
      try {
        const currentUser = await getCurrentUser();

        if (currentUser) {
          setUser({
            name: currentUser.name,
            email: currentUser.email,
          });
        }
      } catch (error) {
        console.error("Failed to load current user:", error);
      }
    }

    loadUser();
  }, []);

  const patientType =
    searchParams.get("patientType") === "other"
      ? "other"
      : "self";

  const appointmentType =
  searchParams.get("appointmentType") === "teleconsultation"
    ? "teleconsultation"
    : "clinic";

  const isTeleconsultation =
    appointmentType === "teleconsultation";

  const patientRecordId =
    patientType === "other"
      ? searchParams.get("patientId")
      : null;

  const [language, setLanguage] =
    useState<Language>("en");

  const [service, setService] = useState("");
  const [appointmentDate, setAppointmentDate] =
    useState("");

  const [selectedTime, setSelectedTime] =
    useState("");

  const [reason, setReason] = useState("");

  const [bookedTimes, setBookedTimes] =
    useState<string[]>([]);

  const [isLoadingSlots, setIsLoadingSlots] =
    useState(false);

  const [predictionHistory, setPredictionHistory] =
    useState<PredictionRecord[]>([]);

  const [selectedPredictionId, setSelectedPredictionId] =
    useState("");

  const [showPredictionList, setShowPredictionList] =
    useState(false);

  const [isLoadingPrediction, setIsLoadingPrediction] =
    useState(true);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [showSuccessModal, setShowSuccessModal] =
  useState(false);

  const [teleconsultationSlots, setTeleconsultationSlots] =
  useState<TeleconsultationSlot[]>([]);

  const [selectedTeleconsultationSlot, setSelectedTeleconsultationSlot] =
    useState("");

  const [isLoadingTeleconsultationSlots, setIsLoadingTeleconsultationSlots] =
    useState(false);

  // ==========================================
  // LANGUAGE
  // ==========================================

  useEffect(() => {
    const updateLanguage = () => {
      const savedLanguage =
        Cookies.get("pulmocare-language") as
          | Language
          | undefined;

      if (
        savedLanguage === "en" ||
        savedLanguage === "tl" ||
        savedLanguage === "ceb"
      ) {
        setLanguage(savedLanguage);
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
  
  // ==========================================
  // LOAD PRE-DIAGNOSIS HISTORY
  // ==========================================

  useEffect(() => {
    const loadPredictionHistory = async () => {
      try {
        setIsLoadingPrediction(true);

        const history = await getPredictionHistory();

        if (history && history.length > 0) {
          setPredictionHistory(
            history as PredictionRecord[]
          );
        } else {
          setPredictionHistory([]);
        }
      } catch (error) {
        console.error(
          "Failed to load pre-diagnosis history:",
          error
        );

        setPredictionHistory([]);
      } finally {
        setIsLoadingPrediction(false);
      }
    };

    loadPredictionHistory();
  }, []);

  // ==========================================
  // LOAD BOOKED TIME SLOTS
  // ==========================================

  useEffect(() => {
    const loadBookedTimes = async () => {
      if (!appointmentDate) {
        setBookedTimes([]);
        return;
      }

      try {
        setIsLoadingSlots(true);

        const result =
          await getBookedAppointmentTimes(
            appointmentDate
          );

        if (result.success) {
          setBookedTimes(result.bookedTimes);
        } else {
          setBookedTimes([]);
        }
      } catch (error) {
        console.error(
          "Failed to load booked appointment times:",
          error
        );

        setBookedTimes([]);
      } finally {
        setIsLoadingSlots(false);
      }
    };

    loadBookedTimes();
  }, [appointmentDate]);

  // ==========================================
  // LOAD AVAILABLE TELECONSULTATION SLOTS
  // ==========================================

  useEffect(() => {
    if (!isTeleconsultation) return;

    const loadTeleconsultationSlots = async () => {
      try {
        setIsLoadingTeleconsultationSlots(true);

        const slots = await getAvailableTeleconsultationSlots();

        setTeleconsultationSlots(slots);
        } catch (error) {
          console.error(
            "Failed to load teleconsultation schedules:",
            error
          );

        setTeleconsultationSlots([]);
      } finally {
        setIsLoadingTeleconsultationSlots(false);
      }
    };

    loadTeleconsultationSlots();
  }, [isTeleconsultation]);

  // ==========================================
  // FORMAT PRE-DIAGNOSIS
  // ==========================================

  const formatPrediction = (
    prediction?: string | null
  ) => {
    if (!prediction) {
      return t.noPrediction;
    }

    return prediction
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      );
  };

// ==========================================
// FORMAT DATE
// ==========================================

const formatDate = (date?: string) => {
  if (!date) return "";

  const locale =
    language === "tl"
      ? "fil-PH"
      : language === "ceb"
      ? "en-PH"
      : "en-US";

  // Date-only values should be parsed as local dates.
  const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? (() => {
        const [year, month, day] = date.split("-").map(Number);
        return new Date(year, month - 1, day);
      })()
    : new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleDateString(locale, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

  // ==========================================
  // FORMAT TIME
  // ==========================================

  const formatTime = (time?: string) => {
    if (!time) return "";

    // Support values already formatted with AM/PM.
    const match = time.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);

    if (!match) return time;

    let hours = Number(match[1]);
    const minutes = match[2];
    const period = match[3]?.toUpperCase();

    if (period) {
      if (hours < 1 || hours > 12) return time;
    } else {
      if (hours > 23) return time;

      const convertedPeriod = hours >= 12 ? "PM" : "AM";
      hours = hours % 12 || 12;

      return `${hours}:${minutes} ${convertedPeriod}`;
    }

    return `${hours}:${minutes} ${period}`;
  };

  // ==========================================
  // SELECTED PRE-DIAGNOSIS
  // ==========================================

  const selectedPrediction =
    predictionHistory.find(
      (prediction) =>
        prediction.$id === selectedPredictionId
    );

  const handleSelectPrediction = (
    predictionId: string
  ) => {
    setSelectedPredictionId(predictionId);
    setShowPredictionList(false);
  };

  // ==========================================
  // CHECK 1-HOUR ADVANCE BOOKING RULE
  // ==========================================

  const isPastTimeSlot = (
    selectedDate: string,
    time: string
  ) => {
    if (!selectedDate) {
      return false;
    }

    const now = new Date();

    const [year, month, day] =
      selectedDate.split("-").map(Number);

    const isToday =
      year === now.getFullYear() &&
      month === now.getMonth() + 1 &&
      day === now.getDate();

    if (!isToday) {
      return false;
    }

    const [timePart, period] = time.split(" ");

    let [hours, minutes] =
      timePart.split(":").map(Number);

    if (period === "PM" && hours !== 12) {
      hours += 12;
    }

    if (period === "AM" && hours === 12) {
      hours = 0;
    }

    const slotTime = new Date();

    slotTime.setHours(
      hours,
      minutes,
      0,
      0
    );

    const minimumBookingTime = new Date(
      now.getTime() + 60 * 60 * 1000
    );

    return slotTime < minimumBookingTime;
  };

  // ==========================================
  // DATE HANDLER
  // ==========================================

  const handleDateChange = (value: string) => {
    // Prevent selecting dates before today (Philippine time)
    if (value < getPhilippineToday()) {
      alert("Past appointment dates are not allowed.");

      setAppointmentDate("");
      setSelectedTime("");
      setBookedTimes([]);

      return;
    }
    const date = new Date(`${value}T00:00:00`);
    const day = date.getDay();

    if (day === 0 || day === 6) {
      alert(t.weekendClosed);

      setAppointmentDate("");
      setSelectedTime("");
      setBookedTimes([]);

      return;
    }

    setAppointmentDate(value);
    setSelectedTime("");
  };

  // ==========================================
  // SUBMIT APPOINTMENT
  // ==========================================

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    // ==========================================
    // VALIDATE CLINIC APPOINTMENT
    // ==========================================

    if (!isTeleconsultation && !service) {
      alert(t.selectService);
      return;
    }

    if (!isTeleconsultation) {
      if (!appointmentDate) {
        alert(t.selectAppointmentDate);
        return;
      }

      // Prevent submitting an appointment with a past date
    if (appointmentDate < getPhilippineToday()) {
      alert("Past appointment dates are not allowed.");
      setAppointmentDate("");
      setSelectedTime("");
      setBookedTimes([]);
      return;
    }

      if (!selectedTime) {
        alert(t.selectAvailableTime);
        return;
      }

      if (isPastTimeSlot(appointmentDate, selectedTime)) {
        alert(t.oneHourAdvance);
        setSelectedTime("");
        return;
      }
    }

    // ==========================================
    // VALIDATE TELECONSULTATION
    // ==========================================

    if (
      isTeleconsultation &&
      !selectedTeleconsultationSlot
    ) {
      alert("Please select an available teleconsultation schedule.");
      return;
    }

    // ==========================================
    // VALIDATE REASON
    // ==========================================

    if (!reason.trim()) {
      alert(t.provideReason);
      return;
    }

    // ==========================================
    // VALIDATE ADDITIONAL PATIENT
    // ==========================================

    if (
      patientType === "other" &&
      !patientRecordId
    ) {
      alert(t.patientInformationNotFound);
      return;
    }

    try {
      setIsSubmitting(true);

      // ==========================================
      // TELECONSULTATION SUBMISSION
      // ==========================================

      if (isTeleconsultation) {
        const result = await requestTeleconsultationSlot({
          slotId: selectedTeleconsultationSlot,
          reason: reason.trim(),
          patientRecordId:
            patientRecordId || undefined,
          prediagnosisResultId:
            selectedPredictionId || undefined,
        });

        if (!result.success) {
          alert("Failed to submit teleconsultation request.");
          return;
        }

        setShowSuccessModal(true);

        setReason("");
        setSelectedPredictionId("");
        setSelectedTeleconsultationSlot("");
        setShowPredictionList(false);

        // Refresh available teleconsultation schedules
        const refreshedSlots =
          await getAvailableTeleconsultationSlots();

        setTeleconsultationSlots(refreshedSlots);

        return;
      }

      // ==========================================
      // CLINIC APPOINTMENT SUBMISSION
      // ==========================================

      const appointmentDateTime =
        `${appointmentDate} ${selectedTime}`;

      const appointmentData = {
        service,
        appointmentDate: appointmentDateTime,
        reason: reason.trim(),
        prediagnosisResultId:
          selectedPredictionId || null,
        patientRecordId:
          patientType === "other"
            ? patientRecordId
            : null,
      };

      console.log("=================================");
      console.log("SUBMITTING APPOINTMENT");
      console.log("APPOINTMENT TYPE:", appointmentType);
      console.log("PATIENT RECORD ID:", patientRecordId);
      console.log("APPOINTMENT DATA:", appointmentData);

      const result = await createAppointment({
        service,
        appointmentDate: appointmentDateTime,
        reason: reason.trim(),
        prediagnosisResultId:
          selectedPredictionId || null,
        patientRecordId:
          patientType === "other"
            ? patientRecordId
            : null,
      });

      console.log("APPOINTMENT SAVE RESULT:", result);

      if (!result.success) {
        alert(result.message || t.slotUnavailable);

        setSelectedTime("");

        try {
          const refreshedSlots =
            await getBookedAppointmentTimes(
              appointmentDate
            );

          if (refreshedSlots.success) {
            setBookedTimes(
              refreshedSlots.bookedTimes
            );
          }
        } catch (refreshError) {
          console.error(
            "Failed to refresh booked slots:",
            refreshError
          );
        }

        return;
      }

      setShowSuccessModal(true);

      setService("");
      setAppointmentDate("");
      setSelectedTime("");
      setReason("");
      setSelectedPredictionId("");
      setShowPredictionList(false);
      setBookedTimes([]);

    } catch (error: any) {
      console.error(
        "APPOINTMENT SUBMISSION ERROR:",
        error
      );

      alert(
        error?.message ||
          t.submitError
      );
    } finally {
      setIsSubmitting(false);
    }
  };
  // ==========================================
  // MINIMUM DATE
  // ==========================================

  const minDate = getPhilippineToday();

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="pulmocare-background">
      {/* SIDEBAR */}
      <Navbar />
     
        {/* TOPBAR */}
        <main className="flex min-h-screen flex-col md:pl-31 md:pr-31">
        <PatientTopbar user={user} />

        {/* APPOINTMENT CONTENT */}
        <section className="relative flex-1 overflow-hidden px-4 pb-10 pt-6 sm:px-8 sm:pb-12 sm:pt-8 lg:px-12">
          {/* Background decorations */}
          <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-red-200/30 blur-3xl dark:bg-red-900/10" />

          <div className="pointer-events-none absolute -right-24 top-72 h-80 w-80 rounded-full bg-yellow-200/30 blur-3xl dark:bg-yellow-900/10" />

          {/* CENTERED APPOINTMENT FORM */}
          <div className="relative z-10 mx-auto w-full max-w-3xl">
            {/* PAGE HEADER */}
            <div className="mb-6">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-red-100/70 px-3 py-1.5 text-xs font-semibold text-red-700 dark:bg-red-950/30 dark:text-red-300">
                <CalendarDays className="h-3.5 w-3.5" />
                {t.appointmentScheduling}
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                {t.newAppointment}
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600 dark:text-gray-300">
                {t.newAppointmentDescription}
              </p>
            </div>

            {/* MAIN APPOINTMENT CARD */}
            <form
              onSubmit={handleSubmit}
              className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-xl shadow-gray-200/30 dark:border-dark-500 dark:bg-dark-400 dark:shadow-black/10"
            >
              <div className="h-1.5 bg-gradient-to-r from-red-600 via-red-500 to-yellow-400" />

            {/* ========================================== */}
            {/* 1. SERVICE */}
            {/* ========================================== */}

            {!isTeleconsultation && (
            <section className="border-b border-gray-100 px-5 py-6 dark:border-dark-500 sm:px-7">
              <div className="mb-4 flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-950/30 dark:text-red-400">
                  <FileText className="h-4 w-4" />
                </div>

                <div>
                  <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                    {t.service}
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                    {t.selectServiceDescription}
                  </p>
                </div>
              </div>

              <div className="relative">
                <select
                  id="service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="h-11 w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 px-4 pr-10 text-sm text-gray-900 outline-none transition-all focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-100 dark:border-dark-500 dark:bg-dark-300 dark:text-white dark:focus:border-red-500 dark:focus:ring-red-900/30"
                >
                  <option value="">
                    {t.selectService}
                  </option>

                  {services.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 dark:text-gray-400" />
              </div>
            </section>
            )}

            {/* ========================================== */}
            {/* 2. APPOINTMENT DATE */}
            {/* ========================================== */}

            {!isTeleconsultation && (
              <>
                <section className="border-b border-gray-100 px-5 py-6 dark:border-dark-500 sm:px-7">
                  <div className="mb-4 flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-yellow-100 text-yellow-600 dark:bg-yellow-950/30 dark:text-yellow-400">
                      <CalendarDays className="h-4 w-4" />
                    </div>

                    <div>
                      <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                        {t.appointmentDate}
                      </h2>

                      <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                        {t.chooseWeekday}
                      </p>
                    </div>
                  </div>

                  <div className="relative">
                    <CalendarDays className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500 dark:text-gray-400" />

                    <input
                      id="appointmentDate"
                      type="date"
                      value={appointmentDate}
                      min={minDate}
                      onChange={(e) =>
                        handleDateChange(
                          e.target.value
                        )
                      }
                      className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-12 pr-4 text-sm text-gray-900 outline-none transition-all focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-100 dark:border-dark-500 dark:bg-dark-300 dark:text-white dark:focus:border-red-500 dark:focus:ring-red-900/30"
                    />
                  </div>
                </section>

                {/* ========================================== */}
                {/* 3. AVAILABLE TIME */}
                {/* ========================================== */}

                <section className="border-b border-gray-100 px-5 py-6 dark:border-dark-500 sm:px-7">
                  <div className="mb-4 flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-950/30 dark:text-red-400">
                      <Clock className="h-4 w-4" />
                    </div>

                    <div>
                      <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                        {t.availableTime}
                      </h2>

                      <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                        {t.selectAvailableTimeDescription}
                      </p>
                    </div>
                  </div>

                  {!appointmentDate ? (
                    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50/70 p-4 text-center text-sm text-gray-500 dark:border-dark-500 dark:bg-dark-300/50 dark:text-gray-400">
                      {t.selectDateFirst}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {isLoadingSlots ? (
                        <div className="col-span-2 flex items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-500 sm:col-span-4 dark:border-dark-500 dark:bg-dark-300 dark:text-gray-400">
                          <Loader2 className="h-4 w-4 animate-spin" />

                          {t.checkingTimeSlots}
                        </div>
                      ) : (
                        timeSlots.map((time) => {
                          const isSelected =
                            selectedTime === time;

                          const isBooked =
                            bookedTimes.some(
                              (bookedTime) =>
                                bookedTime
                                  .trim()
                                  .toLowerCase() ===
                                time
                                  .trim()
                                  .toLowerCase()
                            );

                          const isPast =
                            isPastTimeSlot(
                              appointmentDate,
                              time
                            );

                          const isUnavailable =
                            isBooked || isPast;

                          return (
                            <button
                              key={time}
                              type="button"
                              disabled={
                                isUnavailable
                              }
                              aria-pressed={
                                isSelected
                              }
                              onClick={() => {
                                if (
                                  isUnavailable
                                ) {
                                  return;
                                }

                                setSelectedTime(
                                  time
                                );
                              }}
                              className={`
                                relative flex h-11 w-full
                                items-center justify-center
                                rounded-xl border text-xs
                                font-semibold transition-all

                                ${
                                  isUnavailable
                                    ? "cursor-not-allowed border-gray-300 bg-gray-200 text-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-500"
                                    : isSelected
                                    ? "border-red-500 bg-gradient-to-r from-red-600 to-yellow-500 text-white shadow-md shadow-red-500/20"
                                    : "border-gray-200 bg-gray-50 text-gray-700 hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50 active:scale-[0.98] dark:border-dark-500 dark:bg-dark-300 dark:text-gray-200 dark:hover:border-red-700 dark:hover:bg-red-950/20"
                                }
                              `}
                            >
                              {isBooked
                                ? t.booked
                                : isPast
                                ? t.unavailable
                                : time}

                              {isSelected &&
                                !isBooked && (
                                  <CheckCircle2 className="pointer-events-none absolute right-1.5 top-1.5 h-3.5 w-3.5" />
                                )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  )}

                  {selectedTime && (
                    <div className="mt-3 rounded-xl bg-gradient-to-r from-red-50 to-yellow-50 px-4 py-2.5 text-xs font-semibold text-red-700 dark:from-red-950/20 dark:to-yellow-950/10 dark:text-red-300">
                      {t.selectedTime}:{" "}
                      {selectedTime}
                    </div>
                  )}
                </section>
              </>
            )}

            {/* ========================================== */}
            {/* AVAILABLE TELECONSULTATION SCHEDULES */}
            {/* ========================================== */}

            {isTeleconsultation && (
              <section className="border-b border-gray-100 px-5 py-6 dark:border-dark-500 sm:px-7">
                <div className="mb-4 flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-950/30 dark:text-red-400">
                    <CalendarDays className="h-4 w-4" />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                      Available Teleconsultation Schedules
                    </h2>

                    <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                      Select one of the schedules published by the doctor.
                    </p>
                  </div>
                </div>

                {isLoadingTeleconsultationSlots ? (
                  <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5 text-sm text-gray-500 dark:border-dark-500 dark:bg-dark-300 dark:text-gray-400">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading available schedules...
                  </div>
                ) : teleconsultationSlots.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50/70 p-5 text-center dark:border-dark-500 dark:bg-dark-300/50">
                    <CalendarDays className="mx-auto h-7 w-7 text-gray-400" />

                    <p className="mt-2 text-sm font-semibold text-gray-800 dark:text-white">
                      No Available Schedules
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      The doctor has not published any available teleconsultation schedules yet.
                      Please check again later.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {teleconsultationSlots.map((slot) => {
                      const isSelected =
                        selectedTeleconsultationSlot === slot.$id;

                      return (
                        <button
                          key={slot.$id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() =>
                            setSelectedTeleconsultationSlot(slot.$id)
                          }
                          className={`
                            flex w-full items-center justify-between
                            rounded-xl border p-4 text-left transition-all

                            ${
                              isSelected
                                ? "border-red-500 bg-red-50 ring-2 ring-red-100 dark:border-red-500 dark:bg-red-950/20 dark:ring-red-900/30"
                                : "border-gray-200 bg-gray-50 hover:border-red-300 hover:bg-red-50/50 dark:border-dark-500 dark:bg-dark-300 dark:hover:border-red-700 dark:hover:bg-red-950/20"
                            }
                          `}
                        >
                          <div>
                            <p className="text-sm font-bold text-gray-900 dark:text-white">
                              {formatDate(slot.consultationDate)}
                            </p>

                            <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                              <Clock className="h-3.5 w-3.5" />
                              {formatTime(slot.consultationTime)}
                            </p>
                          </div>

                          {isSelected ? (
                            <CheckCircle2 className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
                          ) : (
                            <span className="rounded-full bg-green-100 px-2.5 py-1 text-[10px] font-bold text-green-700 dark:bg-green-950/30 dark:text-green-400">
                              Available
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {selectedTeleconsultationSlot && (
                  <div className="mt-4 rounded-xl bg-gradient-to-r from-red-50 to-yellow-50 px-4 py-3 text-xs font-semibold text-red-700 dark:from-red-950/20 dark:to-yellow-950/10 dark:text-red-300">
                    Selected schedule:{" "}
                    {(() => {
                      const selected = teleconsultationSlots.find(
                        (slot) =>
                          slot.$id === selectedTeleconsultationSlot
                      );

                      return selected
                        ? `${formatDate(selected.consultationDate)} at ${formatTime(selected.consultationTime)}`
                        : "";
                    })()}
                  </div>
                )}
              </section>
            )}

            {/* ========================================== */}
            {/* REASON */}
            {/* ========================================== */}

            <section className="border-b border-gray-100 px-5 py-6 dark:border-dark-500 sm:px-7">
              <div className="mb-4 flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-yellow-100 text-yellow-600 dark:bg-yellow-950/30 dark:text-yellow-400">
                  <FileText className="h-4 w-4" />
                </div>

                <div>
                  <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                    
                    {t.reasonForAppointment}
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                    {t.reasonDescription}
                  </p>
                </div>
              </div>

              <textarea
                id="reason"
                value={reason}
                onChange={(e) =>
                  setReason(e.target.value)
                }
                placeholder={t.reasonPlaceholder}
                rows={4}
                className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition-all placeholder:text-gray-400 focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-100 dark:border-dark-500 dark:bg-dark-300 dark:text-white dark:placeholder:text-gray-500 dark:focus:border-red-500 dark:focus:ring-red-900/30"
              />

              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                {t.reasonDescription}
              </p>
            </section>

            {/* ========================================== */}
            {/* PRE-DIAGNOSIS RESULT */}
            {/* ========================================== */}

            <section className="border-b border-gray-100 px-5 py-6 dark:border-dark-500 sm:px-7">
              <div className="mb-4 flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-950/30 dark:text-red-400">
                  <CheckCircle2 className="h-4 w-4" />
                </div>

                <div>
                  <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                    
                    {t.preDiagnosisResult}
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                    {t.preDiagnosisOptional}
                  </p>
                </div>
              </div>

              {isLoadingPrediction ? (
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-500 dark:border-dark-500 dark:bg-dark-300 dark:text-gray-400">
                  <Loader2 className="h-5 w-5 animate-spin" />

                  {t.checkingPreDiagnosis}
                </div>
              ) : predictionHistory.length ===
                0 ? (
                <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50/70 p-5 text-center dark:border-dark-500 dark:bg-dark-300/50">
                  <FileText className="mx-auto h-7 w-7 text-gray-400" />

                  <p className="mt-2 text-sm font-semibold text-gray-800 dark:text-white">
                    {t.noSavedPreDiagnosis}
                  </p>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {t.noSavedPreDiagnosisDescription}
                  </p>
                </div>
              ) : !showPredictionList ? (
                <button
                  type="button"
                  onClick={() =>
                    setShowPredictionList(true)
                  }
                  className={`
                    relative z-10 flex w-full cursor-pointer
                    items-center justify-between rounded-xl
                    border p-4 text-left transition-all

                    ${
                      selectedPrediction
                        ? "border-red-300 bg-red-50/70 ring-2 ring-red-100 dark:border-red-700 dark:bg-red-950/20 dark:ring-red-900/30"
                        : "border-gray-200 bg-gray-50 hover:border-red-300 hover:bg-red-50/50 dark:border-dark-500 dark:bg-dark-300 dark:hover:border-red-700 dark:hover:bg-red-950/20"
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`
                        flex h-10 w-10 shrink-0
                        items-center justify-center rounded-full

                        ${
                          selectedPrediction
                            ? "bg-gradient-to-br from-red-500 to-yellow-400 text-white"
                            : "bg-gray-200 dark:bg-dark-500"
                        }
                      `}
                    >
                      {selectedPrediction ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <FileText className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                      )}
                    </div>

                    <div>
                      {selectedPrediction ? (
                        <>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                            {t.selectedPreDiagnosis}
                          </p>

                          <p className="mt-1 text-base font-bold text-gray-900 dark:text-white">
                            {formatPrediction(
                              selectedPrediction.prediction
                            )}
                          </p>

                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {t.clickToChange}
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {t.selectPreDiagnosis}
                          </p>

                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {predictionHistory.length}{" "}
                            {predictionHistory.length !==
                            1
                              ? t.savedResults
                              : t.savedResult}{" "}
                            {t.available}
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  <ChevronDown className="h-5 w-5 shrink-0 text-gray-500 dark:text-gray-400" />
                </button>
              ) : (
                <div className="relative z-10 rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-dark-500 dark:bg-dark-300">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {t.selectPreDiagnosis}
                      </p>

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {t.clickAnyResult}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setShowPredictionList(
                          false
                        )
                      }
                      className="relative z-10 cursor-pointer text-xs font-semibold text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                    >
                      {t.hide}
                    </button>
                  </div>

                  <div className="max-h-[400px] space-y-2.5 overflow-y-auto overscroll-contain pr-1.5">
                    {predictionHistory.map(
                      (
                        prediction,
                        index
                      ) => {
                        const isSelected =
                          selectedPredictionId ===
                          prediction.$id;

                        return (
                          <button
                            key={
                              prediction.$id
                            }
                            type="button"
                            aria-pressed={
                              isSelected
                            }
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();

                              handleSelectPrediction(
                                prediction.$id
                              );
                            }}
                            className={`
                              relative z-10 w-full cursor-pointer
                              rounded-xl border p-3.5 text-left
                              transition-all

                              ${
                                isSelected
                                  ? "border-red-300 bg-red-50/70 ring-2 ring-red-100 dark:border-red-700 dark:bg-red-950/20 dark:ring-red-900/30"
                                  : "border-gray-200 bg-white hover:border-red-300 hover:bg-red-50/50 dark:border-dark-500 dark:bg-dark-400 dark:hover:border-red-700 dark:hover:bg-red-950/20"
                              }
                            `}
                          >
                            <div className="flex items-start gap-3">
                              <div
                                className={`
                                  mt-0.5 flex h-9 w-9 shrink-0
                                  items-center justify-center
                                  rounded-full

                                  ${
                                    isSelected
                                      ? "bg-gradient-to-br from-red-500 to-yellow-400 text-white"
                                      : "bg-gray-200 dark:bg-dark-500"
                                  }
                                `}
                              >
                                {isSelected ? (
                                  <CheckCircle2 className="h-4 w-4" />
                                ) : (
                                  <FileText className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    {index ===
                                      0 && (
                                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                                        {t.latest}
                                      </p>
                                    )}

                                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                                      {formatPrediction(
                                        prediction.prediction
                                      )}
                                    </p>
                                  </div>

                                  {isSelected && (
                                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-green-500/10 px-2 py-1 text-[10px] font-bold text-green-600">
                                      <CheckCircle2 className="h-3 w-3" />
                                      {t.selected}
                                    </span>
                                  )}
                                </div>

                                <div className="mt-2.5 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-3">
                                  <div>
                                    <p className="text-gray-500 dark:text-gray-400">
                                      {t.confidence}
                                    </p>

                                    <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                                      {prediction.confidence ??
                                        0}
                                      %
                                    </p>
                                  </div>

                                  <div>
                                    <p className="text-gray-500 dark:text-gray-400">
                                      {t.status}
                                    </p>

                                    <p className="mt-1 font-semibold capitalize text-gray-900 dark:text-white">
                                      {prediction.status ??
                                        "N/A"}
                                    </p>
                                  </div>

                                  <div>
                                    <p className="text-gray-500 dark:text-gray-400">
                                      {t.date}
                                    </p>

                                    <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                                      {formatDate(
                                        prediction.$createdAt
                                      )}
                                    </p>
                                  </div>
                                </div>

                                {prediction.symptoms && (
                                  <div className="mt-2.5 border-t border-gray-200 pt-2.5 dark:border-dark-500">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                      {t.symptoms}
                                    </p>

                                    <p className="mt-1 line-clamp-2 text-xs text-gray-700 dark:text-gray-300">
                                      {
                                        prediction.symptoms
                                      }
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* ========================================== */}
            {/* SUBMIT */}
            {/* ========================================== */}

            <div className="px-5 py-5 sm:px-7">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-6 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition duration-200 hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600 hover:shadow-xl hover:shadow-red-500/25 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {isSubmitting && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}

                {isSubmitting
                  ? t.submitting
                  : isTeleconsultation
                  ? t.submitTeleconsultation
                  : t.submitAppointment}
              </button>

              <p className="mt-3 text-center text-xs text-gray-500 dark:text-gray-400">
                {isTeleconsultation
                  ? t.teleconsultationPending
                  : t.appointmentPending}
              </p>
            </div>
          </form>
        </div>
      </section>
      <Footer t={t} />
    </main>

      <AppointmentSuccessModal
        open={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        isTeleconsultation={isTeleconsultation}
        t={{
          appointmentSuccessTitle:
            t.appointmentSuccessTitle,
          appointmentSuccessMessage:
            t.appointmentSuccessMessage,
          teleconsultationSuccessMessage:
            t.teleconsultationSuccessMessage,
          done: t.done,
          close: t.close,
        }}
      />
    </div>
  );
}

export default function ScheduleAppointmentPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-600" />
        </div>
      }
    >
      <ScheduleAppointmentContent />
    </Suspense>
  );
}