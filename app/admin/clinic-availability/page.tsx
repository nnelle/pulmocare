
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  Lock,
  Trash2,
  Loader2,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

import {
  createClinicReservation,
  getClinicReservations,
  deleteClinicReservation,
} from "@/lib/actions/auth.actions";

const CLINIC_TIME_SLOTS = [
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

type ClinicReservation = {
  $id: string;
  date: string;
  isFullDay: boolean;
  timeSlots?: string | null;
  reason: string;
  reservedByName: string;
  reservedByRole: string;
  $createdAt?: string;
};

type Conflict = {
  date: string;
  time: string;
};

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDate = (value: string) => {
  if (!value) return "";

  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString(
    "en-PH",
    {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }
  );
};

const getDatesBetween = (start: string, end: string) => {
  if (!start || !end || start > end) return [];

  const dates: string[] = [];
  const current = new Date(`${start}T12:00:00`);
  const last = new Date(`${end}T12:00:00`);

  while (current <= last) {
    const year = current.getFullYear();
    const month = String(current.getMonth() + 1).padStart(2, "0");
    const day = String(current.getDate()).padStart(2, "0");

    dates.push(`${year}-${month}-${day}`);
    current.setDate(current.getDate() + 1);
  }

  return dates;
};

export default function ClinicAvailabilityPage() {
  const today = getLocalDate();

  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [isFullDay, setIsFullDay] = useState(true);
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [reason, setReason] = useState("");

  const [reservations, setReservations] = useState<ClinicReservation[]>([]);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [showConflictConfirmation, setShowConflictConfirmation] =
    useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const selectedDates = useMemo(
    () => getDatesBetween(startDate, endDate),
    [startDate, endDate]
  );

  const loadReservations = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getClinicReservations();

      if (!result.success) {
        setError(result.message || "Unable to load clinic reservations.");
        setReservations([]);
        return;
      }

      setReservations(
        (result.reservations || []) as ClinicReservation[]
      );
    } catch (err) {
      console.error("LOAD CLINIC RESERVATIONS ERROR:", err);
      setError("Unable to load clinic reservations.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReservations();
  }, [loadReservations]);

  const toggleSlot = (slot: string) => {
    setSelectedSlots((previous) =>
      previous.includes(slot)
        ? previous.filter((item) => item !== slot)
        : [...previous, slot]
    );
  };

  const handleFullDayChange = (checked: boolean) => {
    setIsFullDay(checked);
    setSelectedSlots([]);
  };

  const submitReservation = async (confirmConflicts = false) => {
    setMessage("");
    setError("");

    if (!selectedDates.length) {
      setError("Please select a valid date or date range.");
      return;
    }

    if (startDate < today) {
      setError("You cannot create a reservation for a past date.");
      return;
    }

    if (endDate < startDate) {
      setError("The end date cannot be earlier than the start date.");
      return;
    }

    if (!isFullDay && selectedSlots.length === 0) {
      setError("Please select at least one time slot.");
      return;
    }

    if (!reason.trim()) {
      setError("Please provide a reason for this reservation.");
      return;
    }

    setSaving(true);

    try {
      const result = await createClinicReservation({
        dates: selectedDates,
        isFullDay,
        timeSlots: isFullDay ? [] : selectedSlots,
        reason: reason.trim(),
        confirmConflicts,
      });

      if (
        !result.success &&
        "requiresConfirmation" in result &&
        result.requiresConfirmation
      ) {
        setConflicts(result.conflicts || []);
        setShowConflictConfirmation(true);
        return;
      }

      if (!result.success) {
        setError(result.message || "Failed to reserve clinic availability.");
        return;
      }

      setShowConflictConfirmation(false);
      setConflicts([]);
      setReason("");
      setSelectedSlots([]);
      setIsFullDay(true);
      setStartDate(today);
      setEndDate(today);

      setMessage(result.message || "Clinic availability reserved successfully.");

      await loadReservations();
    } catch (err) {
      console.error("CREATE CLINIC RESERVATION ERROR:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create clinic reservation."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (reservation: ClinicReservation) => {
    const confirmed = window.confirm(
      `Remove the clinic reservation for ${formatDate(reservation.date)}?\n\nExisting patient appointments and other booking restrictions will remain in effect.`
    );

    if (!confirmed) return;

    setDeletingId(reservation.$id);
    setError("");
    setMessage("");

    try {
      const result = await deleteClinicReservation(reservation.$id);

      if (!result.success) {
        setError(result.message || "Failed to remove reservation.");
        return;
      }

      setMessage(result.message || "Reservation removed successfully.");
      await loadReservations();
    } catch (err) {
      console.error("DELETE CLINIC RESERVATION ERROR:", err);
      setError("Failed to remove clinic reservation.");
    } finally {
      setDeletingId(null);
    }
  };

  const getReservationSlots = (reservation: ClinicReservation) => {
    if (reservation.isFullDay) return "All clinic time slots";

    try {
      const slots = JSON.parse(reservation.timeSlots || "[]") as string[];
      return slots.length ? slots.join(", ") : "No time slots specified";
    } catch {
      return "Unable to read reserved time slots";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 dark:bg-gray-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* PAGE HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400">
              <CalendarDays className="h-4 w-4" />
              Clinic Management
            </div>

            <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
              Manage Clinic Availability
            </h1>

            <p className="mt-2 max-w-2xl text-sm text-gray-500 dark:text-gray-400">
              Reserve clinic dates or specific appointment time slots.
              Reservations apply to the entire clinic and do not affect
              teleconsultation schedules.
            </p>
          </div>

          <button
            type="button"
            onClick={loadReservations}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* FEEDBACK */}
        {message && (
          <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <p>{message}</p>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* CREATE RESERVATION */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400">
              <Lock className="h-5 w-5" />
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Create Clinic Reservation
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Choose which dates and time slots should be unavailable.
              </p>
            </div>
          </div>

          {/* DATE RANGE */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Start date
              </label>
              <input
                type="date"
                min={today}
                value={startDate}
                onChange={(event) => {
                  setStartDate(event.target.value);
                  if (event.target.value > endDate) {
                    setEndDate(event.target.value);
                  }
                }}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:ring-red-950"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                End date
              </label>
              <input
                type="date"
                min={startDate || today}
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:ring-red-950"
              />
            </div>
          </div>

          {selectedDates.length > 0 && (
            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                {selectedDates.length}
              </span>{" "}
              date(s) selected, including all dates between the start and end date.
            </p>
          )}

          <div className="my-6 border-t border-gray-100 dark:border-gray-800" />

          {/* RESERVATION TYPE */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-200">
              Reservation type
            </h3>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4 transition hover:border-red-300 dark:border-gray-700 dark:hover:border-red-800">
              <input
                type="checkbox"
                checked={isFullDay}
                onChange={(event) => handleFullDayChange(event.target.checked)}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-red-600 accent-red-600 focus:ring-red-500"
              />

              <span>
                <span className="block text-sm font-semibold text-gray-800 dark:text-gray-200">
                  Reserve entire day
                </span>
                <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">
                  Make every clinic appointment time unavailable for the selected dates.
                </span>
              </span>
            </label>
          </div>

          {/* TIME SLOT SELECTION */}
          {!isFullDay && (
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                  Select time slots
                </h3>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {selectedSlots.length} selected
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
                {CLINIC_TIME_SLOTS.map((slot) => {
                  const selected = selectedSlots.includes(slot);

                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => toggleSlot(slot)}
                      className={`rounded-lg border px-2 py-3 text-xs font-semibold transition ${
                        selected
                          ? "border-red-500 bg-red-50 text-red-700 dark:border-red-500 dark:bg-red-950/40 dark:text-red-300"
                          : "border-gray-200 bg-white text-gray-600 hover:border-red-300 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-300 dark:hover:border-red-800"
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* REASON */}
          <div className="mt-6">
            <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
              Reason for reservation
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="e.g. Clinic maintenance, staff meeting, medical mission..."
              className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-red-400 focus:ring-2 focus:ring-red-100 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:placeholder:text-gray-600 dark:focus:ring-red-950"
            />
          </div>

          {/* SUBMIT */}
          <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-5 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Existing patient appointments will be checked before saving.
            </p>

            <button
              type="button"
              onClick={() => submitReservation(false)}
              disabled={saving || !selectedDates.length}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:from-red-700 hover:to-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              {saving ? "Processing..." : "Reserve Clinic Availability"}
            </button>
          </div>
        </section>

        {/* CONFLICT CONFIRMATION */}
        {showConflictConfirmation && (
          <section className="rounded-2xl border border-amber-300 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/30">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600 dark:text-amber-400" />

              <div className="min-w-0 flex-1">
                <h2 className="font-bold text-amber-900 dark:text-amber-300">
                  Existing patient appointments found
                </h2>

                <p className="mt-1 text-sm text-amber-800 dark:text-amber-200">
                  The following time slots already have patient appointments.
                  Confirming will reserve the clinic slots, but it will not
                  delete or change those existing appointments.
                </p>

                <div className="mt-4 max-h-48 space-y-2 overflow-y-auto">
                  {conflicts.map((conflict, index) => (
                    <div
                      key={`${conflict.date}-${conflict.time}-${index}`}
                      className="rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm text-gray-800 dark:border-amber-900 dark:bg-gray-900 dark:text-gray-200"
                    >
                      <span className="font-semibold">
                        {formatDate(conflict.date)}
                      </span>
                      <span className="ml-2 text-amber-700 dark:text-amber-300">
                        {conflict.time}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => submitReservation(true)}
                    disabled={saving}
                    className="rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
                  >
                    {saving ? "Processing..." : "Confirm Reservation"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowConflictConfirmation(false);
                      setConflicts([]);
                    }}
                    disabled={saving}
                    className="rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-amber-100 dark:border-amber-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* EXISTING RESERVATIONS */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Existing Clinic Reservations
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Review and remove dates or time slots reserved by clinic staff.
              </p>
            </div>

            <span className="w-fit rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
              {reservations.length} reservation(s)
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500 dark:text-gray-400">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading reservations...
            </div>
          ) : reservations.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 px-4 py-12 text-center dark:border-gray-700">
              <CalendarDays className="mx-auto h-9 w-9 text-gray-400" />
              <p className="mt-3 font-semibold text-gray-700 dark:text-gray-300">
                No clinic reservations
              </p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Reserved dates and time slots will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {reservations.map((reservation) => (
                <div
                  key={reservation.$id}
                  className="flex flex-col gap-4 rounded-xl border border-gray-200 p-4 dark:border-gray-700 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-gray-900 dark:text-white">
                        {formatDate(reservation.date)}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          reservation.isFullDay
                            ? "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
                            : "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                        }`}
                      >
                        {reservation.isFullDay ? "Full day" : "Selected slots"}
                      </span>
                    </div>

                    <div className="mt-3 flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                      <span>{getReservationSlots(reservation)}</span>
                    </div>

                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                      <span className="font-semibold">Reason:</span>{" "}
                      {reservation.reason}
                    </p>

                    <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
                      Reserved by {reservation.reservedByName || "Staff"}
                      {reservation.reservedByRole
                        ? ` · ${reservation.reservedByRole}`
                        : ""}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(reservation)}
                    disabled={deletingId === reservation.$id}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    {deletingId === reservation.$id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
