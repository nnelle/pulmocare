"use server";

import {
  Account,
  Client,
  Databases,
  ID,
  Permission,
  Query,
  Role,
} from "node-appwrite";
import { cookies } from "next/headers";

/**
 * PulmoCare teleconsultation actions.
 *
 * Required Appwrite collection:
 * TELECONSULTATION_SLOTS_TABLE_ID
 *
 * Slot attributes:
 * doctorId (string), doctorName (string), consultationDate (string),
 * consultationTime (string), status (string: Available | Reserved | Booked),
 * appointmentId (string, optional), reservedAt (datetime/string, optional)
 *
 * Appointment attributes used by this file:
 * patientId, patientRecordId (optional), service, appointmentDate, reason,
 * prediagnosisResultId (optional), status, paymentStatus (optional),
 * consultationDate (optional), consultationTime (optional), meetingLink
 * (optional), paymentReference (optional), disapprovalReason (optional),
 * gcashNumber (optional).
 *
 * Note: Appwrite Databases does not provide a transaction spanning the slot
 * and appointment documents. These actions re-check slot state on the server,
 * but strict race-proof booking under simultaneous requests requires a
 * transactional/unique-constraint strategy or a dedicated reservation service.
 */

const PROJECT_ID = process.env.PROJECT_ID!;
const API_KEY = process.env.API_KEY!;
const ENDPOINT = process.env.NEXT_PUBLIC_ENDPOINT!;
const DATABASE_ID = process.env.DATABASE_ID!;
const PROFILE_INFO_TABLE_ID = process.env.PROFILE_INFO_TABLE_ID!;
const APPOINTMENT_TABLE_ID = process.env.APPOINTMENT_TABLE_ID!;
const NOTIFICATIONS_TABLE_ID = process.env.NOTIFICATIONS_TABLE_ID!;
const ACTIVITY_LOGS_TABLE_ID = process.env.ACTIVITY_LOGS_TABLE_ID!;
const TELECONSULTATION_SLOTS_TABLE_ID =
  process.env.TELECONSULTATION_SLOTS_TABLE_ID!;

type StaffRole = "admin" | "doctor";
type AppRole = StaffRole | "patient";

const createAdminClient = () => {
  const client = new Client()
    .setEndpoint(ENDPOINT)
    .setProject(PROJECT_ID)
    .setKey(API_KEY);

  return {
    account: new Account(client),
    databases: new Databases(client),
  };
};

async function getCurrentUser() {
  const cookieStore = await cookies();
  const session = cookieStore.get(`a_session_${PROJECT_ID}`);

  if (!session?.value) return null;

  try {
    const client = new Client()
      .setEndpoint(ENDPOINT)
      .setProject(PROJECT_ID)
      .setSession(session.value);

    return await new Account(client).get();
  } catch {
    return null;
  }
}

async function getRole(userId: string): Promise<AppRole | null> {
  const { databases } = createAdminClient();

  const result = await databases.listDocuments(
    DATABASE_ID,
    PROFILE_INFO_TABLE_ID,
    [
      Query.equal("userId", userId),
      Query.limit(1),
    ]
  );

  const profile = result.documents[0] as any;

  if (!profile) {
    console.log("PROFILE NOT FOUND:", userId);
    return null;
  }

  const role = String(profile.role ?? "")
    .trim()
    .toLowerCase();

  // Only explicitly assigned staff roles receive staff privileges.
  if (role === "admin") {
    return "admin";
  }

  if (role === "doctor") {
    return "doctor";
  }

  // Patient accounts may have a blank or missing role.
  console.log("ROLE LOOKUP:", {
    userId,
    profileId: profile.$id,
    profileRole: profile.role,
    detectedRole: "patient",
  });

  return "patient";
}

async function requireRole(allowed: AppRole[]) {
  const user = await getCurrentUser();
  if (!user) throw new Error("You must be logged in to continue.");

  const role = await getRole(user.$id);
  if (!role || !allowed.includes(role)) {
    throw new Error("You are not authorized to perform this action.");
  }

  return { user, role };
}

async function notifyPatient(
  patientId: string,
  appointmentId: string,
  type: string,
  title: string,
  message: string
) {
  const { databases } = createAdminClient();
  await databases.createDocument(
    DATABASE_ID,
    NOTIFICATIONS_TABLE_ID,
    ID.unique(),
    {
      userId: patientId,
      appointmentId,
      type,
      title,
      message,
      isRead: false,
    },
    [Permission.read(Role.user(patientId))]
  );
}

type StaffActivityAction =
  | "UPDATE_APPOINTMENT_STATUS"
  | "VERIFY_PAYMENT"
  | "SCHEDULE_TELECONSULTATION";

async function logStaffActivity({
  action,
  description,
  targetId,
  targetType,
}: {
  action: StaffActivityAction;
  description: string;
  targetId?: string;
  targetType?: string;
}) {
  try {
    const user = await getCurrentUser();
    if (!user) return;

    const role = await getRole(user.$id);
    if (role !== "admin" && role !== "doctor") return;

    const { databases } = createAdminClient();
    await databases.createDocument(
      DATABASE_ID,
      ACTIVITY_LOGS_TABLE_ID,
      ID.unique(),
      {
        actorId: user.$id,
        actorName: user.name || user.email,
        actorRole: role,
        action,
        description,
        ...(targetId ? { targetId } : {}),
        ...(targetType ? { targetType } : {}),
      }
    );
  } catch (error) {
    // Activity logging must not undo a completed scheduling/payment operation.
    console.error("TELECONSULTATION ACTIVITY LOG ERROR:", error);
  }
}

function assertConfigured() {
  if (!TELECONSULTATION_SLOTS_TABLE_ID) {
    throw new Error(
      "Missing TELECONSULTATION_SLOTS_TABLE_ID environment variable."
    );
  }
}

function normalizeDate(value: string) {
  const date = String(value ?? "").trim();

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

  if (!match) {
    throw new Error("Choose a valid consultation date.");
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const parsed = new Date(year, month - 1, day);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    throw new Error("Choose a valid consultation date.");
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (parsed < today) {
    throw new Error("You cannot publish or request a past consultation date.");
  }

  return date;
}

function normalizeTime(value: string) {
  const time = value.trim();
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new Error("Choose a valid consultation time in HH:mm format.");
  }
  return time;
}

/**
 * Doctor-only: publish one available consultation slot.
 */
export async function publishTeleconsultationSlot({
  consultationDate,
  consultationTime,
}: {
  consultationDate: string;
  consultationTime: string;
}) {
  assertConfigured();

  try {
    const { user, role } = await requireRole(["doctor"]);
    if (role !== "doctor") throw new Error("Only doctors can publish availability.");

    const date = normalizeDate(consultationDate);
    const time = normalizeTime(consultationTime);
    const { databases } = createAdminClient();

    const existing = await databases.listDocuments(
      DATABASE_ID,
      TELECONSULTATION_SLOTS_TABLE_ID,
      [
        Query.equal("doctorId", [user.$id]),
        Query.equal("consultationDate", [date]),
        Query.equal("consultationTime", [time]),
        Query.limit(1),
      ]
    );

    if (existing.documents.some((slot: any) => slot.status !== "Cancelled")) {
      throw new Error("You have already published this date and time.");
    }

    const slot = await databases.createDocument(
      DATABASE_ID,
      TELECONSULTATION_SLOTS_TABLE_ID,
      ID.unique(),
      {
        doctorId: user.$id,
        consultationDate: date,
        consultationTime: time,
        status: "Available",
        appointmentId: "",
      },
      [Permission.read(Role.users())]
    );

    return { success: true, slot };
  } catch (error: any) {
    throw new Error(error?.message || "Failed to publish availability.");
  }
}

/**
 * Doctor-only: list the current doctor's slots.
 * Patients should use getAvailableTeleconsultationSlots().
 */
export async function getDoctorTeleconsultationSlots() {
  assertConfigured();

  const { user } = await requireRole(["doctor"]);
  const { databases } = createAdminClient();

  const result = await databases.listDocuments(
    DATABASE_ID,
    TELECONSULTATION_SLOTS_TABLE_ID,
    [
      Query.equal("doctorId", [user.$id]),
      Query.orderAsc("consultationDate"),
      Query.orderAsc("consultationTime"),
      Query.limit(100),
    ]
  );

  return result.documents;
}

/**
 * Patient-only: list slots that can still be requested.
 */
export type TeleconsultationSlot = {
  $id: string;
  consultationDate: string;
  consultationTime: string;
  status: string;
  
};

export async function getAvailableTeleconsultationSlots():
  Promise<TeleconsultationSlot[]> {
  assertConfigured();
  await requireRole(["patient"]);

  const { databases } = createAdminClient();

  const today = new Date().toISOString().slice(0, 10);

  const result = await databases.listDocuments(
    DATABASE_ID,
    TELECONSULTATION_SLOTS_TABLE_ID,
    [
      Query.equal("status", ["Available"]),
      Query.greaterThanEqual("consultationDate", today),
      Query.orderAsc("consultationDate"),
      Query.orderAsc("consultationTime"),
      Query.limit(100),
    ]
  );

    return result.documents.map((doc) => {
    const slot = doc as typeof doc & {
      consultationDate: string;
      consultationTime: string;
      status: string;
    };

    return {
      $id: slot.$id,
      consultationDate: slot.consultationDate,
      consultationTime: slot.consultationTime,
      status: slot.status,
    };
  });
}

/**
 * Patient-only: request a published slot.
 * The slot is reserved immediately so it cannot be selected as Available again.
 * Admin approval and payment are separate later steps.
 */
export async function requestTeleconsultationSlot({
  slotId,
  reason,
  patientRecordId,
  prediagnosisResultId,
}: {
  slotId: string;
  reason: string;
  patientRecordId?: string;
  prediagnosisResultId?: string;
}) {
  assertConfigured();

  try {
    const { user } = await requireRole(["patient"]);
    const trimmedReason = reason.trim();
    if (!trimmedReason) throw new Error("Please provide a reason for the teleconsultation.");

    const { databases } = createAdminClient();
    const slot = await databases.getDocument(
      DATABASE_ID,
      TELECONSULTATION_SLOTS_TABLE_ID,
      slotId
    ) as any;

    if (slot.status !== "Available") {
      throw new Error("This time slot is no longer available. Please choose another.");
    }

    const date = normalizeDate(String(slot.consultationDate || ""));
    const time = normalizeTime(String(slot.consultationTime || ""));

    const appointment = await databases.createDocument(
      DATABASE_ID,
      APPOINTMENT_TABLE_ID,
      ID.unique(),
      {
        patientId: user.$id,
        patientRecordId: patientRecordId || "",
        service: "Teleconsultation",
        appointmentDate: date,
        reason: trimmedReason,
        prediagnosisResultId: prediagnosisResultId || "",
        status: "Pending",
        paymentStatus: "AwaitingApproval",
        consultationDate: date,
        consultationTime: time,
        meetingLink: "",
        paymentReference: "",
        isViewed: false,
      }
    );

    try {
      await databases.updateDocument(
        DATABASE_ID,
        TELECONSULTATION_SLOTS_TABLE_ID,
        slotId,
        {
          status: "Reserved",
          appointmentId: appointment.$id,
        }
      );
    } catch (error) {
      // Avoid leaving an orphan appointment if the slot update fails.
      try {
        await databases.deleteDocument(
          DATABASE_ID,
          APPOINTMENT_TABLE_ID,
          appointment.$id
        );
      } catch {}
      throw error;
    }

    return { success: true, appointment };
  } catch (error: any) {
    throw new Error(error?.message || "Failed to request this teleconsultation slot.");
  }
}

/**
 * Admin-only: approve or reject a teleconsultation request.
 * Rejection releases the reserved slot. Approval keeps it reserved pending payment.
 */
export async function reviewTeleconsultationRequest({
  appointmentId,
  decision,
  disapprovalReason,
  gcashNumber,
  consultationFee,
}: {
  appointmentId: string;
  decision: "Approved" | "Disapproved";
  disapprovalReason?: string;
  gcashNumber?: string;
  consultationFee?: number | string;
}) {
  assertConfigured();

  try {
    await requireRole(["admin", "doctor"]);
    const { databases } = createAdminClient();
    const appointment = await databases.getDocument(
      DATABASE_ID,
      APPOINTMENT_TABLE_ID,
      appointmentId
    ) as any;

    if (appointment.service !== "Teleconsultation") {
      throw new Error("This appointment is not a teleconsultation request.");
    }
    if (appointment.status !== "Pending") {
      throw new Error("This request has already been reviewed.");
    }

    const reason = disapprovalReason?.trim() || "";
    const gcash = gcashNumber?.trim() || "";
    const feeInput = String(consultationFee ?? "").trim();
    const fee = Number(feeInput);

    if (decision === "Approved" && !gcash) {
      throw new Error("Please enter the clinic's GCash number.");
    }

    if (
      decision === "Approved" &&
      (
        feeInput === "" ||
        !Number.isFinite(fee) ||
        fee <= 0
      )
    ) {
      throw new Error("Please enter a valid consultation fee.");
    }

    if (decision === "Disapproved" && !reason) {
      throw new Error("Please provide a reason for rejecting the request.");
    }

    const slots = await databases.listDocuments(
      DATABASE_ID,
      TELECONSULTATION_SLOTS_TABLE_ID,
      [Query.equal("appointmentId", [appointmentId]), Query.limit(1)]
    );
    const slot = slots.documents[0] as any;
    if (!slot) throw new Error("The reserved availability slot could not be found.");

    if (decision === "Approved") {
      const updated = await databases.updateDocument(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        appointmentId,
        {
          status: "Approved",
          paymentStatus: "Pending",
          gcashNumber: gcash,
          consultationFee: fee,
          isViewed: true,
        }
      );

      await logStaffActivity({
        action: "UPDATE_APPOINTMENT_STATUS",
        description: "Teleconsultation request approved; awaiting payment.",
        targetId: appointmentId,
        targetType: "appointment",
      });

      const formattedFee = fee.toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
      });

      const formattedTime = (() => {
        const [hours, minutes] = appointment.consultationTime
          .split(":")
          .map(Number);

        const date = new Date();
        date.setHours(hours, minutes, 0, 0);

        return date.toLocaleTimeString("en-PH", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        });
      })();

      await notifyPatient(
        appointment.patientId,
        appointmentId,
        "teleconsultation_payment_pending",
        "Teleconsultation Approved",
        `Your teleconsultation request has been approved!

      Consultation Date: ${appointment.consultationDate}
      Consultation Time: ${formattedTime}

      Consultation Fee: ${formattedFee}
      GCash Payment Number: ${gcash}

      Your consultation schedule will be finalized after payment verification.`
      );

      return { success: true, appointment: updated };
    }

    const updated = await databases.updateDocument(
      DATABASE_ID,
      APPOINTMENT_TABLE_ID,
      appointmentId,
      { status: "Disapproved", disapprovalReason: reason }
    );

    await databases.updateDocument(
      DATABASE_ID,
      TELECONSULTATION_SLOTS_TABLE_ID,
      slot.$id,
      { status: "Available", appointmentId: "" }
    );

    await logStaffActivity({
      action: "UPDATE_APPOINTMENT_STATUS",
      description: "Teleconsultation request disapproved.",
      targetId: appointmentId,
      targetType: "appointment",
    });

    await notifyPatient(
      appointment.patientId,
      appointmentId,
      "teleconsultation_disapproved",
      "Teleconsultation Request Rejected",
      `Your teleconsultation request was not approved. Reason: ${reason}`
    );

    return { success: true, appointment: updated };
  } catch (error: any) {
    throw new Error(error?.message || "Failed to review teleconsultation request.");
  }
}

/**
 * Patient-only: submit GCash transaction reference after admin approval.
 */
export async function submitTeleconsultationPayment({
  appointmentId,
  paymentReference,
}: {
  appointmentId: string;
  paymentReference: string;
}) {
  try {
    const { user } = await requireRole(["patient"]);
    const reference = paymentReference.trim();
    if (!reference) throw new Error("Please enter your GCash transaction reference.");

    const { databases } = createAdminClient();
    const appointment = await databases.getDocument(
      DATABASE_ID,
      APPOINTMENT_TABLE_ID,
      appointmentId
    ) as any;

    if (appointment.patientId !== user.$id) {
      throw new Error("You are not authorized to submit payment for this appointment.");
    }
    if (appointment.service !== "Teleconsultation" || appointment.status !== "Approved") {
      throw new Error("Only approved teleconsultation requests can submit payment.");
    }
    if (appointment.paymentStatus !== "Pending") {
      throw new Error("This appointment is not accepting a payment reference.");
    }
    if (!appointment.consultationDate || !appointment.consultationTime) {
      throw new Error("The selected consultation schedule is missing.");
    }

    const updated = await databases.updateDocument(
      DATABASE_ID,
      APPOINTMENT_TABLE_ID,
      appointmentId,
      {
        paymentStatus: "Submitted",
        paymentReference: reference,
        isViewed: false,
      }
    );

    return { success: true, appointment: updated };
  } catch (error: any) {
    throw new Error(error?.message || "Failed to submit the payment reference.");
  }
}

/**
 * Admin-only: verify a submitted payment and finalize the reserved slot.
 * The date/time are taken from the patient's original slot, not supplied by admin.
 */
export async function verifyTeleconsultationPayment({
  appointmentId,
  meetingLink,
}: {
  appointmentId: string;
  meetingLink: string;
}) {
  assertConfigured();

  try {
    await requireRole(["admin", "doctor"]);
    const trimmedMeetingLink = meetingLink.trim();
    if (!/^https:\/\/meet\.google\.com\/[A-Za-z0-9-]+\/?$/.test(trimmedMeetingLink)) {
      throw new Error("Please provide a valid Google Meet link.");
    }

    const { databases } = createAdminClient();
    const appointment = await databases.getDocument(
      DATABASE_ID,
      APPOINTMENT_TABLE_ID,
      appointmentId
    ) as any;

    if (appointment.service !== "Teleconsultation" || appointment.status !== "Approved") {
      throw new Error("Only approved teleconsultations can be finalized.");
    }
    if (appointment.paymentStatus !== "Submitted" || !String(appointment.paymentReference || "").trim()) {
      throw new Error("The patient must submit a payment reference before verification.");
    }
    if (!appointment.consultationDate || !appointment.consultationTime) {
      throw new Error("The patient's selected consultation schedule is missing.");
    }

    const slotResult = await databases.listDocuments(
      DATABASE_ID,
      TELECONSULTATION_SLOTS_TABLE_ID,
      [Query.equal("appointmentId", [appointmentId]), Query.limit(1)]
    );
    const slot = slotResult.documents[0] as any;
    if (!slot || slot.status !== "Reserved") {
      throw new Error("The reserved time slot is missing or is no longer reserved.");
    }

    const updated = await databases.updateDocument(
      DATABASE_ID,
      APPOINTMENT_TABLE_ID,
      appointmentId,
      {
        paymentStatus: "Paid",
        status: "Scheduled",
        consultationDate: slot.consultationDate,
        consultationTime: slot.consultationTime,
        meetingLink: trimmedMeetingLink,
      }
    );

    await databases.updateDocument(
      DATABASE_ID,
      TELECONSULTATION_SLOTS_TABLE_ID,
      slot.$id,
      { status: "Booked" }
    );

    await logStaffActivity({
      action: "VERIFY_PAYMENT",
      description: "Teleconsultation payment verified.",
      targetId: appointmentId,
      targetType: "appointment",
    });
    await logStaffActivity({
      action: "SCHEDULE_TELECONSULTATION",
      description: "Teleconsultation finalized using the patient's reserved slot.",
      targetId: appointmentId,
      targetType: "appointment",
    });

    await notifyPatient(
      appointment.patientId,
      appointmentId,
      "teleconsultation_scheduled",
      "Teleconsultation Confirmed",
      `Your GCash payment has been verified and your teleconsultation is confirmed for ${slot.consultationDate} at ${slot.consultationTime}.\n\nGoogle Meet: ${trimmedMeetingLink}\n\nPlease use this link to join at the scheduled time.`
    );

    return { success: true, appointment: updated };
  } catch (error: any) {
    throw new Error(error?.message || "Failed to verify payment and finalize the teleconsultation.");
  }
}
