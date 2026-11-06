
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarClock, X, Users, Clock, CheckCircle2, RefreshCw } from "lucide-react";
import { createPortal } from "react-dom";

import {
  getDoctorTeleconsultationSlots,
  publishTeleconsultationSlot,
} from "@/lib/actions/teleconsultation.action";

type Schedule = {
  $id?: string;
  consultationDate: string;
  consultationTime: string;
  status: string;
};

type DraftSchedule = {
  consultationDate: string;
  consultationTime: string;
};

type TeleconsultationScheduleModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const TIME_SLOTS = [
  ...Array.from({ length: 8 }, (_, i) => {
    const minutes = 8 * 60 + i * 30;

    return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(
      minutes % 60
    ).padStart(2, "0")}`;
  }),
  ...Array.from({ length: 8 }, (_, i) => {
    const minutes = 13 * 60 + i * 30;

    return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(
      minutes % 60
    ).padStart(2, "0")}`;
  }),
];

function localDateString() {
  const now = new Date();

  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;
}

function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const hour = hours % 12 || 12;

  return `${hour}:${String(minutes).padStart(2, "0")} ${period}`;
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function slotKey(slot: DraftSchedule) {
  return `${slot.consultationDate}_${slot.consultationTime}`;
}

function isWeekday(date: string) {
  if (!date) return false;

  const day = new Date(`${date}T12:00:00`).getDay();

  return day !== 0 && day !== 6;
}

function statusStyle(status: string) {
  switch (status.toLowerCase()) {
    case "available":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    case "reserved":
      return "bg-amber-50 text-amber-700 ring-amber-200";
    case "booked":
      return "bg-blue-50 text-blue-700 ring-blue-200";
    default:
      return "bg-slate-100 text-slate-600 ring-slate-200";
  }
}

export default function TeleconsultationScheduleModal({
  isOpen,
  onClose,
}: TeleconsultationScheduleModalProps) {
  const [selectedDate, setSelectedDate] = useState(localDateString());
  const [selectedTime, setSelectedTime] = useState("");
  const [drafts, setDrafts] = useState<DraftSchedule[]>([]);
  const [published, setPublished] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [mounted, setMounted] = useState(false);

      useEffect(() => {
        setMounted(true);
      }, []);

  const today = localDateString();

  const loadPublished = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getDoctorTeleconsultationSlots();

      setPublished(
        Array.isArray(result)
          ? result.map((doc) => {
              const data = doc as unknown as Record<string, unknown>;

              return {
                $id: String(data.$id ?? ""),
                consultationDate: String(data.consultationDate ?? ""),
                consultationTime: String(data.consultationTime ?? ""),
                status: String(data.status ?? "Available"),
              };
            })
          : []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load published schedules."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load published schedules whenever the modal opens.
  useEffect(() => {
    if (isOpen) {
      void loadPublished();
    }
  }, [isOpen, loadPublished]);

  // Close the modal using Escape, except while publishing.
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !publishing) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, publishing, onClose]);

  useEffect(() => {
    setSelectedTime("");
  }, [selectedDate]);

  const existingKeys = useMemo(
    () => new Set(published.map((slot) => slotKey(slot))),
    [published]
  );

  const draftKeys = useMemo(
    () => new Set(drafts.map((slot) => slotKey(slot))),
    [drafts]
  );

  const availableTimes = useMemo(() => {
    if (!selectedDate || !isWeekday(selectedDate)) return [];

    const now = new Date();
    const minimumTime = now.getHours() * 60 + now.getMinutes() + 60;

    return TIME_SLOTS.filter((time) => {
      if (selectedDate !== today) return true;

      const [hours, minutes] = time.split(":").map(Number);

      return hours * 60 + minutes >= minimumTime;
    });
  }, [selectedDate, today]);

  function addSchedule() {
    setError("");
    setNotice("");

    if (!selectedDate || !selectedTime) {
      setError("Please select a date and time.");
      return;
    }

    if (selectedDate < today) {
      setError("Please select today or a future date.");
      return;
    }

    if (!isWeekday(selectedDate)) {
      setError("Teleconsultations can only be scheduled on weekdays.");
      return;
    }

    const slot: DraftSchedule = {
      consultationDate: selectedDate,
      consultationTime: selectedTime,
    };

    const key = slotKey(slot);

    if (existingKeys.has(key) || draftKeys.has(key)) {
      setError("That schedule is already added or published.");
      return;
    }

    setDrafts((current) =>
      [...current, slot].sort((a, b) =>
        slotKey(a).localeCompare(slotKey(b))
      )
    );

    setSelectedTime("");
   
  }

  function removeDraft(slot: DraftSchedule) {
    setDrafts((current) =>
      current.filter((item) => slotKey(item) !== slotKey(slot))
    );

    setNotice("");
    setError("");
  }

  async function publishAll() {
    if (drafts.length === 0 || publishing) return;

    setPublishing(true);
    setError("");
    setNotice("");

    let successCount = 0;
    const failed: DraftSchedule[] = [];

    try {
      for (const slot of drafts) {
        try {
          await publishTeleconsultationSlot(slot);
          successCount++;
        } catch {
          failed.push(slot);
        }
      }

      setDrafts(failed);

      // Refresh published schedules after attempting to publish.
      await loadPublished();

      if (failed.length === 0) {
        setNotice(
          `${successCount} schedule${
            successCount === 1 ? "" : "s"
          } published successfully.`
        );
      } else {
        setError(
          `${successCount} published successfully. ${
            failed.length
          } remain in drafts because they could not be published. Check for duplicates and retry.`
        );
      }
    } finally {
      setPublishing(false);
    }
  }

  const sortedPublished = useMemo(
    () =>
      [...published].sort((a, b) =>
        `${a.consultationDate}_${a.consultationTime}`.localeCompare(
          `${b.consultationDate}_${b.consultationTime}`
        )
      ),
    [published]
  );

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div
       className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !publishing
        ) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="teleconsultation-modal-title"
        className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-2xl"
      >
        {/* Modal header */}
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <div className="shrink-0 rounded-xl bg-teal-50 p-3 text-teal-700">
              <CalendarClock className="h-6 w-6" />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Doctor workspace
              </p>
              <h2
                id="teleconsultation-modal-title"
                className="mt-1 text-lg font-bold text-slate-900 sm:text-xl"
              >
                Teleconsultation Schedules
              </h2>
              <p className="mt-1 hidden text-sm text-slate-500 sm:block">
                Manage availability and publish consultation times.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={publishing}
            aria-label="Close teleconsultation schedules"
            className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Scrollable modal body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
          {/* Feedback messages */}
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              {notice}
            </div>
          )}

          <div className="grid min-h-0 gap-6 lg:grid-cols-2 lg:items-stretch">
            {/* Schedule creator */}
            <section className="flex min-h-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:h-[69vh] lg:overflow-y-auto">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
                  <CalendarClock className="h-6 w-6" />
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    Add a schedule
                  </h3>
                  <p className="text-sm text-slate-500">
                    Choose a date and consultation time.
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <label
                  htmlFor="schedule-date"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Consultation date
                </label>

                <input
                  id="schedule-date"
                  type="date"
                  min={today}
                  value={selectedDate}
                  onChange={(event) => {
                    setSelectedDate(event.target.value);
                    setError("");
                    setNotice("");
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />

                {selectedDate && !isWeekday(selectedDate) && (
                  <p className="mt-2 text-sm text-red-600">
                    Weekends are unavailable. Please choose Monday to Friday.
                  </p>
                )}
              </div>

              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <label className="text-sm font-medium text-slate-700">
                    Available time slots
                  </label>

                  <span className="text-xs text-slate-400">
                    30-minute intervals
                  </span>
                </div>

                {availableTimes.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
                    No available times for this date. Select another weekday.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {availableTimes.map((time) => {
                      const key = `${selectedDate}_${time}`;
                      const unavailable =
                        existingKeys.has(key) || draftKeys.has(key);
                      const active = selectedTime === time;

                      return (
                        <button
                          key={time}
                          type="button"
                          disabled={unavailable}
                          onClick={() => {
                            setSelectedTime(time);
                            setError("");
                            setNotice("");
                          }}
                          className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${
                            unavailable
                              ? "cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400"
                              : active
                                ? "border-teal-700 bg-teal-700 text-white shadow-sm"
                                : "border-slate-200 bg-white text-slate-700 hover:border-teal-400 hover:bg-teal-50"
                          }`}
                        >
                          {formatTime(time)}

                          {unavailable && (
                            <span className="mt-1 block text-[10px]">
                           
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={addSchedule}
                disabled={
                  !selectedDate ||
                  !selectedTime ||
                  !isWeekday(selectedDate)
                }
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <span className="text-lg leading-none">+</span>
                Add Schedule
              </button>
            </section>

            {/* Draft review */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    Draft schedules
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Review your selections before publishing.
                  </p>
                </div>

                <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-800">
                  {drafts.length}
                </span>
              </div>

              {drafts.length === 0 ? (
                <div className="mt-6 flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 px-5 text-center">
                  <div className="rounded-full bg-slate-100 p-3 text-slate-500">
                    <CalendarClock className="h-6 w-6" />
                  </div>

                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    No schedules added yet
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Select a date and time, then click Add Schedule.
                  </p>
                </div>
              ) : (
                <ul className="mt-5 max-h-[360px] space-y-3 overflow-y-auto pr-1">
                  {drafts.map((slot) => (
                    <li
                      key={slotKey(slot)}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="rounded-lg bg-teal-50 p-2 text-teal-700">
                          <Clock className="h-5 w-5" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-800">
                            {formatDate(slot.consultationDate)}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {formatTime(slot.consultationTime)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeDraft(slot)}
                        aria-label={`Remove ${slot.consultationDate} ${slot.consultationTime}`}
                        disabled={publishing}
                        className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-5 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={publishAll}
                  disabled={drafts.length === 0 || publishing}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {publishing ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Publishing schedules...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-5 w-5" />
                      Publish All Schedules
                      {drafts.length > 0 && ` (${drafts.length})`}
                    </>
                  )}
                </button>

                <p className="mt-3 text-center text-xs leading-5 text-slate-500">
                  Drafts are not visible to patients until you publish them.
                </p>
              </div>
            </section>
          </div>

          {/* Published schedules */}
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Published schedules
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Your published times and their current booking status.
                </p>
              </div>

              <button
                type="button"
                onClick={() => void loadPublished()}
                disabled={loading || publishing}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                />
                {loading ? "Refreshing..." : "Refresh"}
              </button>
            </div>

            {loading ? (
              <p className="py-10 text-center text-sm text-slate-500">
                Loading schedules...
              </p>
            ) : sortedPublished.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No published schedules yet. Add your first schedule above.
              </p>
            ) : (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                      <th className="px-3 py-3 font-semibold">Date</th>
                      <th className="px-3 py-3 font-semibold">Time</th>
                      <th className="px-3 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {sortedPublished.map((slot, index) => (
                      <tr
                        key={
                          slot.$id ||
                          `${slotKey(slot)}_${index}`
                        }
                        className="border-b border-slate-100 last:border-0"
                      >
                        <td className="px-3 py-4 font-medium text-slate-800">
                          {formatDate(slot.consultationDate)}
                        </td>

                        <td className="px-3 py-4 text-slate-600">
                          {formatTime(slot.consultationTime)}
                        </td>

                        <td className="px-3 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyle(
                              slot.status
                            )}`}
                          >
                            {slot.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Modal footer */}
        <footer className="flex shrink-0 justify-end border-t border-slate-200 bg-white px-5 py-3 sm:px-7">
          <button
            type="button"
            onClick={onClose}
            disabled={publishing}
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Close
          </button>
            </footer>
      </div>
    </div>,
    document.body
  );
}
