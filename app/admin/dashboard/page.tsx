"use client";

import { useEffect, useState } from "react";
import { CalendarClock, Users } from "lucide-react";
import Navbar from "@/components/navbar";
import TeleconsultationScheduleModal from "@/components/TeleconsultationScheduleModal";

import {
  getAdminAppointments,
  getAdminPatientDetails,
  updateAppointmentStatus,
  updateAppointmentVisibility,
  saveDoctorFindings,
  getCurrentDashboardRole,
  markAppointmentAsViewed,
} from "@/lib/actions/auth.actions";

import AdminModals from "@/components/AdminModals";

import {
  reviewTeleconsultationRequest,
  verifyTeleconsultationPayment,
} from "@/lib/actions/teleconsultation.action";

type Appointment = {
  id: string;
  number: number;
  patient: string;
  patientId: string;
  patientRecordId?: string | null;
  disapprovalReason?: string | null;
  service: string;
  appointment: string;

  status:
    | "Pending"
    | "Approved"
    | "Disapproved"
    | "Scheduled"
    | string;

  reason: string;
  preDiagnosis: string;
  prediagnosisResultId?: string | null;

  paymentStatus?: string | null;
  paymentReference?: string | null;
  gcashNumber?: string | null;
  consultationFee?: number | string | null;
  consultationDate?: string | null;
  consultationTime?: string | null;
  meetingLink?: string | null;

  finalFindings?: string | null;
  treatment?: string | null;
  recommendations?: string | null;

  createdAt: string;
  updatedAt?: string;
  isViewed: boolean;
  isRemoved?: boolean;
};

const formatAppointmentDate = (value?: string | null) => {
  if (!value) {
    return "";
  }

  const raw = String(value).trim();

  // ==========================================
  // FORMAT:
  // 2026-09-21 8:00 AM
  // ==========================================

  if (raw.includes(" ")) {
    const [datePart, timePart] = raw.split(" ");

    if (datePart && timePart) {
      const date = new Date(`${datePart}T00:00:00`);

      if (!Number.isNaN(date.getTime())) {
        return `${date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })} ${timePart}`;
      }
    }
  }

  // ==========================================
  // FORMAT:
  // 2026-09-21T08:00:00.000+00:00
  //
  // IMPORTANT:
  // Do NOT use new Date(raw) here.
  // We want the originally selected clock time.
  // ==========================================

  if (raw.includes("T")) {
    const [datePart, timePart] = raw.split("T");

    const date = new Date(`${datePart}T00:00:00`);

    if (!Number.isNaN(date.getTime()) && timePart) {
      const timeMatch = timePart.match(/^(\d{1,2}):(\d{2})/);

      if (timeMatch) {
        let hour = Number(timeMatch[1]);

        const minute = timeMatch[2];

        const period = hour >= 12 ? "PM" : "AM";

        const displayHour =
          hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;

        return `${date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })} ${displayHour}:${minute} ${period}`;
      }
    }
  }

  // ==========================================
  // FALLBACK
  // ==========================================

  return raw;
};

const formatConsultationDate = (value?: string | null) => {
  if (!value) return "—";

  // Use the date portion only to avoid timezone shifting.
  const datePart = value.split("T")[0];
  const date = new Date(`${datePart}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

const formatConsultationTime = (value?: string | null) => {
  if (!value) return "—";

  const raw = value.trim();

  // Already contains AM/PM.
  if (/\b(AM|PM)\b/i.test(raw)) {
    return raw.replace(/\b(am|pm)\b/i, (period) =>
      period.toUpperCase()
    );
  }

  const match = raw.match(/^(\d{1,2}):(\d{2})/);

  if (!match) return raw;

  const hour = Number(match[1]);
  const minute = match[2];

  if (hour < 0 || hour > 23) return raw;

  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;

  return `${displayHour}:${minute} ${period}`;
};

type DateFilterPeriod = "day" | "week" | "month" | "quarter" | "year";

const formatDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDateRange = ({
  period,
  date,
  month,
  year,
  week,
  quarter,
}: {
  period: DateFilterPeriod;
  date: string;
  month: string;
  year: string;
  week: string;
  quarter: string;
}) => {
  let startDate: Date;
  let endDate: Date;

  const selectedYear = Number(year);
  const selectedMonth = Number(month);

  if (period === "day") {
    if (!date) return null;

    const [y, m, d] = date.split("-").map(Number);
    startDate = new Date(y, m - 1, d);
    endDate = new Date(y, m - 1, d);
  } else {
    if (!selectedYear) return null;

    switch (period) {
      case "week": {
        if (!selectedMonth || !week) return null;

        const firstDay = (Number(week) - 1) * 7 + 1;
        const lastDay = Math.min(
          firstDay + 6,
          new Date(selectedYear, selectedMonth, 0).getDate()
        );

        startDate = new Date(selectedYear, selectedMonth - 1, firstDay);
        endDate = new Date(selectedYear, selectedMonth - 1, lastDay);
        break;
      }

      case "month":
        if (!selectedMonth) return null;
        startDate = new Date(selectedYear, selectedMonth - 1, 1);
        endDate = new Date(selectedYear, selectedMonth, 0);
        break;

      case "quarter": {
        if (!quarter) return null;

        const startMonth = (Number(quarter) - 1) * 3;
        startDate = new Date(selectedYear, startMonth, 1);
        endDate = new Date(selectedYear, startMonth + 3, 0);
        break;
      }

      case "year":
        startDate = new Date(selectedYear, 0, 1);
        endDate = new Date(selectedYear, 11, 31);
        break;

      default:
        return null;
    }
  }

  return {
    start: formatDateKey(startDate),
    end: formatDateKey(endDate),
  };
};

const getStatusClass = (status: string) => {
  switch (status) {
    case "Approved":
      return "border border-green-200 bg-green-50 text-green-700 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-300";

    case "Disapproved":
      return "border border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300";

    case "Scheduled":
      return "border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-300";

    case "Pending":
    default:
      return "border border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-900/50 dark:bg-yellow-950/30 dark:text-yellow-300";
  }
};

const formatPrediction = (prediction: string) => {
  if (!prediction || prediction === "—") {
    return "No pre-diagnosis result";
  }

  return prediction
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

/*
|--------------------------------------------------------------------------
| PATIENT DETAIL ITEM
|--------------------------------------------------------------------------
*/

const PatientDetailItem = ({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) => {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {label}
      </p>

      <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-900 dark:text-white">
        {value || "—"}
      </p>
    </div>
  );
};

/*
|--------------------------------------------------------------------------
| ADMIN DASHBOARD
|--------------------------------------------------------------------------
*/

const AdminDashboard = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const [userRole, setUserRole] = useState<
    "admin" | "doctor" | null
  >(null);

  const [
    selectedAppointment,
    setSelectedAppointment,
  ] = useState<Appointment | null>(null);

  /*
  |--------------------------------------------------------------------------
  | PATIENT DETAILS STATE
  |--------------------------------------------------------------------------
  */

  const [selectedPatient, setSelectedPatient] = useState<any>(null);

  const [
    patientDetailsLoading,
    setPatientDetailsLoading,
  ] = useState(false);

  const [
    patientDetailsError,
    setPatientDetailsError,
  ] = useState("");

  /*
  |--------------------------------------------------------------------------
  | GENERAL STATE
  |--------------------------------------------------------------------------
  */

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [updating, setUpdating] = useState(false);

  const [actionError, setActionError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");

  const [searchPeriod, setSearchPeriod] =
    useState<DateFilterPeriod>("day");

  const [searchDate, setSearchDate] = useState("");

  const [searchMonth, setSearchMonth] = useState(
    String(new Date().getMonth() + 1).padStart(2, "0")
  );

  const [searchYear, setSearchYear] = useState(
    String(new Date().getFullYear())
  );

  const [searchWeek, setSearchWeek] = useState("1");

  const [searchQuarter, setSearchQuarter] = useState("1");

  const [removeMessage, setRemoveMessage] = useState("");

  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);

  const [consultationFee, setConsultationFee] = useState("");

  /*
  |--------------------------------------------------------------------------
  | DISAPPROVAL STATE
  |--------------------------------------------------------------------------
  */

  const [
    disapprovalReason,
    setDisapprovalReason,
  ] = useState("");

  const [
    showDisapprovalDialog,
    setShowDisapprovalDialog,
  ] = useState(false);

    /*
  |--------------------------------------------------------------------------
  | TELECONSULTATION STATE
  |--------------------------------------------------------------------------
  */

  const [meetingLink, setMeetingLink] = useState("");
  const [isTeleconsultationAction, setIsTeleconsultationAction] =
    useState(false);

  const [gcashNumber, setGcashNumber] = useState("");

  /*
  |--------------------------------------------------------------------------
  |   DOCTOR'S FINDINGS STATE
  |--------------------------------------------------------------------------
  */
  const [showDoctorFindings, setShowDoctorFindings] = useState(false);
  const [findingsAppointment, setFindingsAppointment] =
    useState<Appointment | null>(null);

  const [doctorFindings, setDoctorFindings] = useState({
    finalFindings: "",
    treatment: "",
    recommendations: "",
  });

  const [savingFindings, setSavingFindings] = useState(false);
  const [findingsError, setFindingsError] = useState("");
  const [findingsSuccess, setFindingsSuccess] = useState("");
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);
  /*
  |--------------------------------------------------------------------------
  | MARK APPOINTMENT AS VIEWED
  |--------------------------------------------------------------------------
  */

  const handleMarkAsViewed = async (appointment: Appointment) => {
    if (appointment.isViewed) {
      return;
    }

    try {
      await markAppointmentAsViewed(appointment.id);

      setAppointments((current) =>
        current.map((item) =>
          item.id === appointment.id
            ? { ...item, isViewed: true }
            : item
        )
      );

      setSelectedAppointment((current) =>
        current?.id === appointment.id
          ? { ...current, isViewed: true }
          : current
      );
    } catch (error) {
      console.error("FAILED TO MARK APPOINTMENT AS VIEWED:", error);
      alert("Could not update the appointment's read status. Please try again.");
    }
  };

  /*
  |--------------------------------------------------------------------------
  | LOAD PATIENT DETAILS
  |--------------------------------------------------------------------------
  */

  const handlePatientClick = async (
    appointment: Appointment
  ) => {
    try {
      await handleMarkAsViewed(appointment);

      setPatientDetailsLoading(true);
      setPatientDetailsError("");

      const result = await getAdminPatientDetails({
        patientId: appointment.patientId,

        patientRecordId:
          appointment.patientRecordId,

        prediagnosisResultId:
          appointment.prediagnosisResultId,

        appointmentId: appointment.id,
      });

      setSelectedPatient({
        ...result,
        appointmentRow: appointment,
      });
    } catch (error: any) {
      console.error(
        "PATIENT DETAILS ERROR:",
        error
      );

      setPatientDetailsError(
        error?.message ||
          "Failed to load patient details."
      );
    } finally {
      setPatientDetailsLoading(false);
    }
  };

    /*
  |--------------------------------------------------------------------------
  | SAVE DOCTOR'S FINDINGS
  |--------------------------------------------------------------------------
  */

  const handleSaveDoctorFindings = async () => {
    if (!findingsAppointment) {
      setFindingsError("No appointment is selected.");
      return;
    }

    if (!doctorFindings.finalFindings.trim()) {
      setFindingsError("Please enter the final clinical findings.");
      return;
    }

    try {
      setSavingFindings(true);
      setFindingsError("");
      setFindingsSuccess("");

      const result = await saveDoctorFindings({
        appointmentId: findingsAppointment.id,
        finalFindings: doctorFindings.finalFindings,
        treatment: doctorFindings.treatment,
        recommendations: doctorFindings.recommendations,
        isViewed: false,
      });

      // Update the dashboard immediately with the saved values.
      setAppointments((current) =>
        current.map((appointment) =>
          appointment.id === findingsAppointment.id
            ? {
                ...appointment,
                finalFindings: result.appointment.finalFindings,
                treatment: result.appointment.treatment,
                recommendations: result.appointment.recommendations,
              }
            : appointment
        )
      );

      setFindingsSuccess("Doctor's findings saved successfully.");
      setShowDoctorFindings(false);
      setFindingsAppointment(null);

      // Refresh from Appwrite to ensure the dashboard is current.
      await loadAppointments();
    } catch (err: any) {
      console.error("SAVE DOCTOR'S FINDINGS ERROR:", err);

      setFindingsError(
        err?.message || "Failed to save doctor's findings."
      );
    } finally {
      setSavingFindings(false);
    }

    
  };
  /*
  |--------------------------------------------------------------------------
  | LOAD APPOINTMENTS
  |--------------------------------------------------------------------------
  */

    const handleRemoveAppointment = async () => {
    if (!selectedAppointment) {
      return;
    }

    const confirmed = window.confirm(
      `Remove the appointment for ${selectedAppointment.patient} from the dashboard list?\n\nThe appointment record will NOT be deleted and can still be found using search.`
    );

    if (!confirmed) {
      return;
    }

    const appointmentId = selectedAppointment.id;

    try {
      setUpdating(true);
      setActionError("");

      await updateAppointmentVisibility({
        appointmentId,
        isRemoved: true,
        isViewed: false,
      });

      setAppointments((current) =>
        current.map((appointment) =>
          appointment.id === appointmentId
            ? {
                ...appointment,
                isRemoved: true,
              }
            : appointment
        )
      );

      setSelectedAppointment(null);

      setRemoveMessage(
        "Appointment removed from the dashboard list. It is still available through search."
      );

      window.setTimeout(() => {
        setRemoveMessage("");
      }, 4000);
    } catch (error: any) {
      setActionError(
        error?.message ||
          "Failed to remove the appointment from the list."
      );
    } finally {
      setUpdating(false);
    }
  };

  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const result =
        await getAdminAppointments();

      setAppointments(
        result as Appointment[]
      );
    } catch (err: any) {
      console.error(
        "LOAD ADMIN APPOINTMENTS ERROR:",
        err
      );

      if (
        err?.message === "UNAUTHORIZED"
      ) {
        setError(
          "You must be logged in to access this page."
        );
      } else if (
        err?.message === "FORBIDDEN"
      ) {
        setError(
          "You do not have permission to access this page."
        );
      } else {
        setError(
          err?.message ||
            "Failed to load appointment records."
        );
      }
    } finally {
      setLoading(false);
    }
  };

    const refreshAppointments = async () => {
    try {
      const result = await getAdminAppointments();

      setAppointments(result as Appointment[]);
    } catch (error) {
      console.error("APPOINTMENT REFRESH ERROR:", error);
    }
  };

  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        const role = await getCurrentDashboardRole();
        setUserRole(role);

        await loadAppointments();
      } catch (error) {
        console.error("Failed to initialize dashboard:", error);
        setError("Failed to load dashboard information.");
        setLoading(false);
      }
    };

    initializeDashboard();
    }, []);

    useEffect(() => {
    const interval = window.setInterval(() => {
      refreshAppointments();
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);
  
const normalizedSearch = searchQuery.trim().toLowerCase();

const dateFilterActive =
  searchPeriod === "day"
    ? Boolean(searchDate)
    : true;

const selectedDateRange = dateFilterActive
  ? getDateRange({
      period: searchPeriod,
      date: searchDate,
      month: searchMonth,
      year: searchYear,
      week: searchWeek,
      quarter: searchQuarter,
    })
  : null;


  const availableYears = Array.from(
    new Set([
      new Date().getFullYear(),
      ...appointments
        .map((appointment) => {
          const date =
            appointment.service === "Teleconsultation"
              ? appointment.consultationDate
              : appointment.appointment;

          const match = String(date || "").match(
            /^(\d{4})-\d{1,2}-\d{1,2}/
          );

          return match ? Number(match[1]) : null;
        })
        .filter((year): year is number => year !== null),
    ])
  ).sort((a, b) => b - a);



  const filteredAppointments = appointments
    .filter((appointment) => {
      const matchesText =
        !normalizedSearch ||
        [
          appointment.patient,
          appointment.service,
          appointment.appointment,
          appointment.consultationDate,
          appointment.status,
          appointment.reason,
          appointment.preDiagnosis,
          appointment.paymentStatus,
          appointment.paymentReference,
        ].some((value) =>
          String(value || "").toLowerCase().includes(normalizedSearch)
        );

      // Use the correct date depending on the appointment service.
      const rawAppointmentDate = String(
        appointment.service === "Teleconsultation"
          ? appointment.consultationDate || ""
          : appointment.appointment || ""
      ).trim();

      // Normalize date to YYYY-MM-DD.
      const normalizedAppointmentDate = (() => {
        const match = rawAppointmentDate.match(
          /^(\d{4})-(\d{1,2})-(\d{1,2})/
        );

        if (!match) return "";

        const [, year, month, day] = match;

        return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
      })();

      // Apply date filtering to BOTH Clinic and Teleconsultation.
      const matchesDate = (() => {
        if (!dateFilterActive) return true;

        if (!selectedDateRange || !normalizedAppointmentDate) {
          return false;
        }

        return (
          normalizedAppointmentDate >= selectedDateRange.start &&
          normalizedAppointmentDate <= selectedDateRange.end
        );
      })();

      const hasActiveSearch = Boolean(
        normalizedSearch || dateFilterActive
      );

      const matchesVisibility =
        hasActiveSearch || !appointment.isRemoved;

      return matchesText && matchesDate && matchesVisibility;
    })
    .sort((a, b) => {
      if (a.isViewed !== b.isViewed) {
        return a.isViewed ? 1 : -1;
      }

      const dateA = new Date(a.updatedAt || a.createdAt).getTime();
      const dateB = new Date(b.updatedAt || b.createdAt).getTime();

      return dateB - dateA;
    });

  /*
  |--------------------------------------------------------------------------
  | APPROVE APPOINTMENT
  |--------------------------------------------------------------------------
  */

  const handleApprove = async () => {
    if (!selectedAppointment) return;

    try {
      setUpdating(true);

      if (selectedAppointment.service === "Teleconsultation") {
        const result = await reviewTeleconsultationRequest({
          appointmentId: selectedAppointment.id,
          decision: "Approved",
          gcashNumber: gcashNumber.trim(),
          consultationFee: consultationFee.trim(),
        });

        if (!result.success) {
          throw new Error("Failed to approve request.");
        }
      } else {
        await updateAppointmentStatus({
          appointmentId: selectedAppointment.id,
          status: "Approved",
          isViewed: false,
        });
      }

        setAppointments((prev) =>
          prev.map((appointment) =>
            appointment.id === selectedAppointment.id
              ? {
                  ...appointment,
                  status: "Approved",
                  isViewed: true,
                  paymentStatus:
                    appointment.service === "Teleconsultation"
                      ? "Pending"
                      : appointment.paymentStatus,
                  gcashNumber:
                    appointment.service === "Teleconsultation"
                      ? gcashNumber.trim()
                      : appointment.gcashNumber,
                  consultationFee:
                    appointment.service === "Teleconsultation"
                      ? Number(consultationFee)
                      : appointment.consultationFee,
                }
              : appointment
          )
        );

      setSelectedAppointment((prev) =>
        prev
          ? {
              ...prev,
              status: "Approved",
              isViewed: true,
              paymentStatus:
                prev.service === "Teleconsultation"
                  ? "Pending"
                  : prev.paymentStatus,
            }
          : null
      );

      // Close modal after successful update.
        setSelectedAppointment(null);
        setGcashNumber("");
        setConsultationFee("");
        setMeetingLink("");

    } catch (error) {
      console.error("Error approving appointment:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Failed to approve appointment."
      );
    } finally {
      setUpdating(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | DISAPPROVE APPOINTMENT
  |--------------------------------------------------------------------------
  */

  const handleDisapprove = async () => {
    if (!selectedAppointment) return;

    const reason = disapprovalReason.trim();

    if (!reason) {
      alert("Please provide a reason for disapproval.");
      return;
    }

    try {
      setUpdating(true);

      if (selectedAppointment.service === "Teleconsultation") {
        const result = await reviewTeleconsultationRequest({
          appointmentId: selectedAppointment.id,
          decision: "Disapproved",
          disapprovalReason: reason,
          
        });

        if (!result.success) {
          throw new Error("Failed to disapprove request.");
        }
      } else {
        await updateAppointmentStatus({
          appointmentId: selectedAppointment.id,
          status: "Disapproved",
          disapprovalReason: reason,
          isViewed: false,
        });
      }

      setAppointments((prev) =>
        prev.map((appointment) =>
          appointment.id === selectedAppointment.id
            ? {
                ...appointment,
                status: "Disapproved",
                disapprovalReason: reason,
                isViewed: false,
              }
            : appointment
        )
      );

      setSelectedAppointment((prev) =>
        prev
          ? {
              ...prev,
              status: "Disapproved",
              disapprovalReason: reason,
            }
          : null
      );

      setShowDisapprovalDialog(false);
      setDisapprovalReason("");
      setSelectedAppointment(null);
      setGcashNumber("");
      setMeetingLink("");
    } catch (error) {
      console.error("Error disapproving appointment:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Failed to disapprove appointment."
      );
    } finally {
      setUpdating(false);
    }
  };

    /*
  |--------------------------------------------------------------------------
  | VERIFY TELECONSULTATION PAYMENT
  |--------------------------------------------------------------------------
  */
    const handleVerifyPayment = async () => {
      if (!selectedAppointment) return;

      if (selectedAppointment.paymentStatus !== "Submitted") {
        alert("Payment has not been submitted yet.");
        return;
      }

      if (!meetingLink.trim()) {
        alert("Please enter the Google Meet link.");
        return;
      }

      try {
        setUpdating(true);
        setIsTeleconsultationAction(true);

        const result = await verifyTeleconsultationPayment({
          appointmentId: selectedAppointment.id,
          meetingLink: meetingLink.trim(),
          
        });

        if (!result.success) {
          throw new Error("Failed to verify payment.");
        }

        const returnedAppointment =
          result.appointment as unknown as Appointment;

        const updatedAppointment: Appointment = {
          ...selectedAppointment,
          status: "Scheduled",
          isViewed: true,
          paymentStatus: "Paid",
          consultationDate:
            returnedAppointment.consultationDate ??
            selectedAppointment.consultationDate,
          consultationTime:
            returnedAppointment.consultationTime ??
            selectedAppointment.consultationTime,
          meetingLink:
            returnedAppointment.meetingLink ?? meetingLink.trim(),
        };

        setAppointments((prev) =>
          prev.map((appointment) =>
            appointment.id === selectedAppointment.id
              ? updatedAppointment
              : appointment
          )
        );

        setSelectedAppointment(updatedAppointment);
        setMeetingLink("");

        setShowPaymentSuccess(true);
      } catch (error) {
        console.error("Error verifying payment:", error);

        alert(
          error instanceof Error
            ? error.message
            : "Failed to verify payment."
        );
      } finally {
        setUpdating(false);
        setIsTeleconsultationAction(false);
      }
    };


  /*
  |--------------------------------------------------------------------------
  | STATUS UPDATE HANDLER
  |--------------------------------------------------------------------------
  */

  const handleStatusUpdate = async (
    status: "Approved" | "Disapproved"
  ) => {
    if (!selectedAppointment) {
      return;
    }

    setActionError("");

    /*
     * Disapproval requires a reason.
     * Open the dialog instead of immediately
     * updating the appointment.
     */
    if (status === "Disapproved") {
      openDisapprovalDialog();
      return;
    }

    /*
     * Approval can happen directly.
     */
    await handleApprove();
  };

  /*
  |--------------------------------------------------------------------------
  | OPEN DISAPPROVAL DIALOG
  |--------------------------------------------------------------------------
  */

  const openDisapprovalDialog = () => {
    setActionError("");
    setDisapprovalReason("");
    setShowDisapprovalDialog(true);
  };

  /*
  |--------------------------------------------------------------------------
  | CANCEL DISAPPROVAL
  |--------------------------------------------------------------------------
  */

  const cancelDisapproval = () => {
    if (updating) {
      return;
    }

    setShowDisapprovalDialog(false);
    setDisapprovalReason("");
    setActionError("");
  };

  /*
  |--------------------------------------------------------------------------
  | SUMMARY COUNTS
  |--------------------------------------------------------------------------
  */

  
  /*
  |--------------------------------------------------------------------------
  | SUMMARY COUNTS
  |--------------------------------------------------------------------------
  */

  const approvedCount = filteredAppointments.filter(a => a.status === "Approved").length;
  const pendingCount = filteredAppointments.filter(a => a.status === "Pending").length;
  const scheduledCount = filteredAppointments.filter(a => a.status === "Scheduled").length;
  const disapprovedCount = filteredAppointments.filter(a => a.status === "Disapproved").length;
    /*
  |--------------------------------------------------------------------------
  | UI
  |--------------------------------------------------------------------------
  */

  return (
  <>
    <Navbar />
    <main className="pulmocare-background">
      <div className="relative mx-auto w-full max-w-7xl overflow-hidden px-4 py-8 sm:px-6 lg:px-8">

        <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-red-200/30 blur-3xl dark:bg-red-900/10" />

        <div className="pointer-events-none absolute -right-32 top-80 h-96 w-96 rounded-full bg-yellow-200/30 blur-3xl dark:bg-yellow-900/10" />

        <div className="relative z-10">

          {/* ============================================================
              HEADER
              ============================================================ */}

            {/* ============================================================
                ROLE-BASED DASHBOARD HEADER
            ============================================================ */}

            <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">

              {/* LEFT: Page title */}
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-red-100/70 px-3 py-1.5 text-xs font-semibold text-red-700 dark:bg-red-950/30 dark:text-red-300">
                  <Users className="h-3.5 w-3.5" />

                  {userRole === null
                    ? "Loading Dashboard..."
                    : userRole === "doctor"
                      ? "Medical Professional"
                      : "Clinic Administration"}
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                  {userRole === null
                    ? "Loading Dashboard..."
                    : userRole === "doctor"
                      ? "Doctor's Dashboard"
                      : "Admin Dashboard"}
                </h1>

                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                  {userRole === "doctor"
                    ? "Review patient appointments and manage clinical findings."
                    : userRole === "admin"
                      ? "Manage and review patient appointment requests."
                      : "Loading your dashboard information..."}
                </p>
              </div>

              {/* RIGHT: Doctor-only schedule button */}
              {userRole === "doctor" && (
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(true)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-red-500/15 transition duration-200 hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600 hover:shadow-lg sm:mt-16"
                >
                  <CalendarClock className="h-5 w-5" />
                  Manage Teleconsultation Schedule
                </button>
              )}

            </div>

              <TeleconsultationScheduleModal
                isOpen={isScheduleModalOpen}
                onClose={() => setIsScheduleModalOpen(false)}
              />

          {/* ============================================================
              SUMMARY CARDS
              ============================================================ */}

          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">

            {/* Approved */}
            <div className="flex items-center justify-between rounded-xl border border-gray-200/80 bg-white px-4 py-2 shadow-sm dark:border-dark-500 dark:bg-dark-400">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Approved
              </p>
              <p className="text-xl font-bold leading-none text-gray-900 dark:text-white">
                {approvedCount}
              </p>
            </div>

            {/* Pending */}
            <div className="flex items-center justify-between rounded-xl border border-gray-200/80 bg-white px-4 py-2 shadow-sm dark:border-dark-500 dark:bg-dark-400">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Pending
              </p>
              <p className="text-xl font-bold leading-none text-gray-900 dark:text-white">
                {pendingCount}
              </p>
            </div>

            {/* Scheduled */}
            <div className="flex items-center justify-between rounded-xl border border-gray-200/80 bg-white px-4 py-2 shadow-sm dark:border-dark-500 dark:bg-dark-400">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Scheduled
              </p>
              <p className="text-xl font-bold leading-none text-gray-900 dark:text-white">
                {scheduledCount}
              </p>
            </div>

            {/* Disapproved */}
            <div className="flex items-center justify-between rounded-xl border border-gray-200/80 bg-white px-4 py-2 shadow-sm dark:border-dark-500 dark:bg-dark-400">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Disapproved
              </p>
              <p className="text-xl font-bold leading-none text-gray-900 dark:text-white">
                {disapprovedCount}
              </p>
            </div>

          </div>

          {/* ============================================================
              APPOINTMENT CONTAINER
              ============================================================ */}

          <div className="w-full overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-xl shadow-gray-200/30 dark:border-dark-500 dark:bg-dark-400 dark:shadow-black/10">

            {/* Section Header */}

            <div className="border-b border-gray-100 px-4 py-3 dark:border-dark-500">

              <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-[0.8fr_1.5fr]">

                {/* LEFT: TITLE */}

                <div>
                  <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                    Patient Appointments
                  </h2>

                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Review and manage appointment requests.
                  </p>
                </div>

                {/* RIGHT: SEARCH */}

                <div className="grid grid-cols-[0.75fr_1.25fr] items-center gap-3">

                {/* PATIENT / TEXT SEARCH */}

                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(event) =>
                      setSearchQuery(event.target.value)
                    }
                    placeholder="Search patient name..."
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 pr-10 text-sm text-gray-900 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 dark:border-dark-500 dark:bg-dark-300 dark:text-white dark:placeholder:text-gray-500 dark:focus:border-red-700 dark:focus:ring-red-900/30"
                  />

                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                      aria-label="Clear search"
                    >
                      ×
                    </button>
                  )}
                </div>

               {/* DATE FILTER */}
<div className="flex w-full flex-nowrap items-center gap-1 overflow-x-auto">

  <select
    value={searchPeriod}
    onChange={(event) =>
      setSearchPeriod(event.target.value as DateFilterPeriod)
    }
    className="w-28 rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs dark:border-dark-500 dark:bg-dark-300 dark:text-white"
  >
    <option value="day">Daily</option>
    <option value="week">Weekly</option>
    <option value="month">Monthly</option>
    <option value="quarter">Quarterly</option>
    <option value="year">Yearly</option>
  </select>

  {searchPeriod === "day" && (
    <input
      type="date"
      value={searchDate}
      onChange={(event) => setSearchDate(event.target.value)}
      className="w-36 rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs dark:border-dark-500 dark:bg-dark-300 dark:text-white"
    />
  )}

  {(searchPeriod === "week" || searchPeriod === "month") && (
    <select
      value={searchMonth}
      onChange={(event) => setSearchMonth(event.target.value)}
      className="w-28 rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs dark:border-dark-500 dark:bg-dark-300 dark:text-white"
    >
      {Array.from({ length: 12 }, (_, i) => (
        <option key={i + 1} value={String(i + 1).padStart(2, "0")}>
          {new Date(2000, i).toLocaleString("en", { month: "short" })}
        </option>
      ))}
    </select>
  )}

  {searchPeriod !== "day" && (
    <select
      value={searchYear}
      onChange={(event) => setSearchYear(event.target.value)}
      className="w-20 rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs dark:border-dark-500 dark:bg-dark-300 dark:text-white"
    >
      {availableYears.map((year) => (
        <option key={year} value={year}>{year}</option>
      ))}
    </select>
  )}

  {searchPeriod === "week" && (
    <select
      value={searchWeek}
      onChange={(event) => setSearchWeek(event.target.value)}
      className="w-28 rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs dark:border-dark-500 dark:bg-dark-300 dark:text-white"
    >
      <option value="1">Week 1</option>
      <option value="2">Week 2</option>
      <option value="3">Week 3</option>
      <option value="4">Week 4</option>
    </select>
  )}

  {searchPeriod === "quarter" && (
    <select
      value={searchQuarter}
      onChange={(event) => setSearchQuarter(event.target.value)}
      className="w-28 rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs dark:border-dark-500 dark:bg-dark-300 dark:text-white"
    >
      <option value="1">Quarter 1</option>
      <option value="2">Quarter 2</option>
      <option value="3">Quarter 3</option>
      <option value="4">Quarter 4</option>
    </select>
  )}

</div>

              </div>
               

              </div>

            </div>

            {/* LOADING */}

            {loading && (
              <div className="flex h-64 items-center justify-center">

                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Loading appointments...
                </p>

              </div>
            )}

            {/* ERROR */}

            {!loading && error && (
              <div className="flex h-64 items-center justify-center px-5 text-center">

                <p className="text-sm text-red-600 dark:text-red-400">
                  {error}
                </p>

              </div>
            )}

            {/* EMPTY */}

            {!loading &&
              !error &&
              filteredAppointments.length === 0 && (
                <div className="flex h-64 items-center justify-center">

                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {searchQuery.trim() || dateFilterActive
                      ? "No matching appointment records found."
                      : "No active appointment records found."}
                  </p>

                </div>
              )}

            {/* APPOINTMENT TABLE */}

            {!loading &&
              !error &&
              filteredAppointments.length > 0 && (
                <div className="w-full overflow-hidden">

                  <div className="w-full min-w-0 max-h-[calc(100vh-340px)] overflow-auto">
                    <table className="w-full table-fixed">

                      
                        <colgroup>
                          <col className={userRole === "doctor" ? "w-[5%]" : "w-[6%]"} />
                          <col className={userRole === "doctor" ? "w-[19%]" : "w-[23%]"} />
                          <col className={userRole === "doctor" ? "w-[15%]" : "w-[18%]"} />
                          <col className={userRole === "doctor" ? "w-[21%]" : "w-[25%]"} />
                          <col className={userRole === "doctor" ? "w-[10%]" : "w-[12%]"} />
                          <col className={userRole === "doctor" ? "w-[9%]" : "w-[16%]"} />

                          {userRole === "doctor" && (
                            <col className="w-[12%]" />
                          )}
                        </colgroup>


                      <thead className="sticky top-0 z-10 bg-gradient-to-r from-red-50 to-yellow-50 dark:from-red-950/20 dark:to-yellow-950/10">

                        <tr className="border-b border-gray-100 dark:border-dark-500">

                          <th className=" px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            #
                          </th>

                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            Patient
                          </th>

                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            Service
                          </th>

                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            Appointment
                          </th>

                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            Status
                          </th>

                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            Actions
                          </th>

                          {userRole === "doctor" && (
                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                              Doctor&apos;s Findings
                            </th>
                          )}

                        </tr>

                      </thead>

                      <tbody className="divide-y divide-gray-100 dark:divide-dark-500">

                        {filteredAppointments.map(
                          (appointment) => (
                            <tr
                              key={appointment.id}
                              className={`transition-colors ${
                                !appointment.isViewed
                                  ? "bg-red-50/70 font-semibold dark:bg-red-950/20"
                                  : "bg-white dark:bg-dark-400"
                              } hover:bg-red-50 dark:hover:bg-red-950/30`}
                            >

                              {/* Number */}

                              <td className="px-3 py-2 text-xs text-gray-700 dark:text-gray-300">
                                {appointment.number}
                              </td>

                              {/* Patient */}

                              <td className="px-3 py-2 text-xs text-gray-700 dark:text-gray-300">

                                <button
                                  type="button"
                                  onClick={() =>
                                    handlePatientClick(
                                      appointment
                                    )
                                  }
                                  disabled={
                                    patientDetailsLoading
                                  }
                                  className="block max-w-full truncate text-left text-[11px] font-medium text-red-600 hover:text-red-700 hover:underline dark:text-red-400"
                                  title="View patient details"
                                >
                                  {appointment.patient}
                                </button>

                                  {appointment.isRemoved && (
                                    <span className="mt-1 inline-flex rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:border-dark-500 dark:bg-dark-300 dark:text-gray-400">
                                      Removed from list
                                    </span>
                                  )}

                              </td>

                              {/* Service */}

                              <td className="px-3 py-2 text-xs text-gray-700 dark:text-gray-300">

                                <div
                                  className="truncate text-xs text-gray-700 dark:text-gray-300"
                                  title={appointment.service}
                                >
                                  {appointment.service}
                                </div>

                              </td>

                              {/* Appointment */}

                              <td className="whitespace-nowrap px-3 py-2 text-xs text-gray-700 dark:text-gray-300">
                                {appointment.service === "Teleconsultation" ? (
                                  <>
                                    {formatConsultationDate(appointment.consultationDate)}
                                    {" "}
                                    {formatConsultationTime(appointment.consultationTime)}
                                  </>
                                ) : (
                                  formatAppointmentDate(appointment.appointment)
                                )}
                              </td>

                              {/* Status */}

                              <td className="px-3 py-2">

                                <span
                                  className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-medium ${getStatusClass(
                                    appointment.status
                                  )}`}
                                >
                                  {appointment.status}
                                </span>

                              </td>

                              {/* Actions */}

                              <td className="px-3 py-2">

                                <button
                                  type="button"
                                  onClick={async () => {
                                    await handleMarkAsViewed(appointment);

                                    setGcashNumber(appointment.gcashNumber ?? "");
                                    setMeetingLink(appointment.meetingLink ?? "");
                                    setActionError("");

                                    setSelectedAppointment({
                                      ...appointment,
                                      isViewed: true,
                                    });
                                  }}
                                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 transition-all hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-300 dark:hover:bg-red-950/40"
                                >
                                  View
                                </button>

                              </td>                         

                              {/* Doctor's Findings — Doctor role only */}
                                {userRole === "doctor" && (
                                  <td className="px-3 py-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setFindingsAppointment(appointment);

                                        setDoctorFindings({
                                          finalFindings: appointment.finalFindings || "",
                                          treatment: appointment.treatment || "",
                                          recommendations: appointment.recommendations || "",
                                        });

                                        setFindingsError("");
                                        setFindingsSuccess("");
                                        setShowDoctorFindings(true);
                                      }}
                                      className="inline-flex items-center justify-center rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-medium leading-4 text-red-700 transition hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-300"
                                    >
                                      {appointment.finalFindings?.trim()
                                        ? "Done"
                                        : "Findings"}
                                    </button>
                                  </td>
                                )}
                            </tr>
                          )
                        )}

                      </tbody>

                    </table>

                  </div>

                </div>
              )}

          </div>

        </div>
      </div>

      
      {/* ==============================================================
          APPOINTMENT DETAILS MODAL
          ============================================================== */}

      {/* ==============================================================
          DISAPPROVAL REASON DIALOG
          ============================================================== */}

      {/* ==============================================================
          PATIENT DETAILS MODAL
          ============================================================== */}

        <AdminModals
          selectedAppointment={selectedAppointment}
          updating={updating}
          actionError={actionError}
          gcashNumber={gcashNumber}
          onGcashNumberChange={setGcashNumber}
          consultationFee={consultationFee}
          onConsultationFeeChange={setConsultationFee}
          meetingLink={meetingLink}
          isTeleconsultationAction={isTeleconsultationAction}
          showPaymentSuccess={showPaymentSuccess}
          onClosePaymentSuccess={() => setShowPaymentSuccess(false)}

          showDisapprovalDialog={showDisapprovalDialog}
          disapprovalReason={disapprovalReason}
          onDisapprovalReasonChange={(value) => {
            setDisapprovalReason(value);
            setActionError("");
          }}
          onCancelDisapproval={cancelDisapproval}
          onConfirmDisapproval={handleDisapprove}

          selectedPatient={selectedPatient}
          onClosePatientDetails={() => setSelectedPatient(null)}

          showDoctorFindings={showDoctorFindings}
          findingsAppointment={findingsAppointment}
          doctorFindings={doctorFindings}
          savingFindings={savingFindings}
          onDoctorFindingsChange={setDoctorFindings}
          onCloseDoctorFindings={() => setShowDoctorFindings(false)}
          onSaveDoctorFindings={handleSaveDoctorFindings}

          isScheduleModalOpen={isScheduleModalOpen}
          onCloseScheduleModal={() => setIsScheduleModalOpen(false)}

          onCloseAppointment={() => {
            setSelectedAppointment(null);
            setActionError("");
          }}
          onRemoveAppointment={handleRemoveAppointment}
          onApprove={handleApprove}
          onDisapprove={() => handleStatusUpdate("Disapproved")}
          onMeetingLinkChange={(value) => {
            setMeetingLink(value);
            setActionError("");
          }}
          onVerifyPayment={handleVerifyPayment}

          formatAppointmentDate={formatAppointmentDate}
          formatConsultationDate={formatConsultationDate}
          formatConsultationTime={formatConsultationTime}
          formatPrediction={formatPrediction}
          getStatusClass={getStatusClass}
        />

    </main>
  </>
  );
};

export default AdminDashboard;