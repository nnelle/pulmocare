"use server";

import {
  ID,
  Account,
  Client,
  Databases,
  Query,
  Permission,
  Role,
} from "node-appwrite";

import { cookies } from "next/headers";

// ======================================================
// ENVIRONMENT VARIABLES
// ======================================================

const PROJECT_ID = process.env.PROJECT_ID!;
const API_KEY = process.env.API_KEY!;
const ENDPOINT = process.env.NEXT_PUBLIC_ENDPOINT!;

const DATABASE_ID = 
  process.env.DATABASE_ID!;

const PROFILE_INFO_TABLE_ID =
  process.env.PROFILE_INFO_TABLE_ID!;

const PREDICTION_HISTORY_TABLE_ID =
  process.env.PREDICTION_HISTORY_TABLE_ID!;

const APPOINTMENT_TABLE_ID =
  process.env.APPOINTMENT_TABLE_ID!;

const PATIENTS_TABLE_ID =
  process.env.PATIENTS_TABLE_ID!;

const NOTIFICATIONS_TABLE_ID =
  process.env.NOTIFICATIONS_TABLE_ID!;

const ACTIVITY_LOGS_TABLE_ID =
  process.env.ACTIVITY_LOGS_TABLE_ID!;

const CLINIC_RESERVATIONS_TABLE_ID =
  process.env.CLINIC_RESERVATIONS_TABLE_ID!;


console.log("APPWRITE ENVIRONMENT CHECK:", {
  databaseId: !!DATABASE_ID,
  appointmentTableId: !!APPOINTMENT_TABLE_ID,
  clinicReservationsTableId: !!CLINIC_RESERVATIONS_TABLE_ID,
});

// ======================================================
// CREATE APPWRITE ADMIN CLIENT
// ======================================================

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

// ======================================================
// SESSION COOKIE
// ======================================================

const setSessionCookie = async (
  sessionSecret: string,
  expire: string
) => {
  const cookieStore = await cookies();

  cookieStore.set(`a_session_${PROJECT_ID}`, sessionSecret, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    expires: new Date(expire),
  });
};


// ======================================================
// REGISTER
// ======================================================

export const registerAccount = async ({
  name,
  email,
  password,
}: {
  name: string;
  email: string;
  password: string;
}) => {
  try {
    // ==========================================
    // 1. VERIFY STAFF AUTHORIZATION
    // ==========================================

    const { user: staffUser, profile } =
      await requireDashboardAccess();

    if (
      profile.role !== "admin" &&
      profile.role !== "doctor"
    ) {
      throw new Error(
        "FORBIDDEN: Only admins and doctors can register patients."
      );
    }

    // ==========================================
    // 2. VALIDATE INPUT
    // ==========================================

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName || !normalizedEmail || !password) {
      throw new Error(
        "Name, email, and password are required."
      );
    }

    // ==========================================
    // 3. CREATE PATIENT APPWRITE ACCOUNT
    // ==========================================

    const { account } = createAdminClient();

    const newPatient = await account.create(
      ID.unique(),
      normalizedEmail,
      password,
      trimmedName
    );

    // ==========================================
    // 4. RECORD STAFF REGISTRATION ACTIVITY
    // ==========================================

    try {
      await writeActivityLog({
        actorId: staffUser.$id,
        actorName:
          staffUser.name || staffUser.email,
        actorRole: profile.role as "admin" | "doctor",
        action: "REGISTER",
        description:
          `Registered a new patient account for ${trimmedName}.`,
        targetId: newPatient.$id,
        targetType: "account",
      });
    } catch (logError) {
      console.error(
        "FAILED TO RECORD REGISTRATION ACTIVITY:",
        logError
      );
    }

    // ==========================================
    // 5. RETURN SUCCESS
    // ==========================================

    return {
      success: true,
      userId: newPatient.$id,
    };

  } catch (error: any) {
    console.error(
      "REGISTRATION ERROR:",
      error
    );

    if (error?.code === 409) {
      throw new Error(
        "An account with this email already exists."
      );
    }

    throw new Error(
      error?.message ||
        "Failed to create patient account."
    );
  }
};



// ======================================================
// LOGIN
// ======================================================


export const loginAccount = async ({
  email,
  password,
}: {
  email: string;
  password: string;
}) => {
  try {
    const { account } = createAdminClient();

    const session = await account.createEmailPasswordSession(
      email,
      password
    );

    await setSessionCookie(
      session.secret,
      session.expire
    );

    // Record activity after the session is created.
    try {
      const user = await getCurrentUser();

      if (!user) {
        throw new Error(
          "Login succeeded, but the current user could not be retrieved."
        );
      }

      const role = await getCurrentUserRole();

      // Only record staff activity.
      if (role === "admin" || role === "doctor") {
        await writeActivityLog({
          actorId: user.$id,
          actorName: user.name || user.email,
          actorRole: role,
          action: "LOGIN",
          description: "User signed in successfully.",
        });

        console.log(
          "LOGIN ACTIVITY RECORDED:",
          user.$id,
          role
        );
      } else {
        console.log(
          "LOGIN ACTIVITY NOT RECORDED: No admin or doctor role found."
        );
      }
    } catch (logError: any) {
      console.error(
        "FAILED TO RECORD LOGIN ACTIVITY:",
        logError?.message,
        logError?.code,
        logError?.type,
        logError?.response
      );
    }

    return { success: true };
  } catch (error: any) {
    console.error("Login error:", error);

    if (error?.code === 401) {
      throw new Error("Invalid email or password.");
    }

    throw new Error(
      error?.message || "Failed to log in."
    );
  }
};


// ======================================================
// LOGOUT
// ======================================================

export const logoutAccount = async () => {
  try {
    const user = await getCurrentUser();

    if (user) {
      const role = await getCurrentUserRole();

      if (role === "admin" || role === "doctor") {
        try {
          await writeActivityLog({
            actorId: user.$id,
            actorName: user.name || user.email,
            actorRole: role,
            action: "LOGOUT",
            description: "User signed out successfully.",
          });
        } catch (logError) {
          console.error(
            "FAILED TO RECORD LOGOUT ACTIVITY:",
            logError
          );
        }
      }
    }

    const cookieStore = await cookies();

  cookieStore.delete(`a_session_${PROJECT_ID}`);

    return { success: true };
  } catch (error) {
    console.error("Logout error:", error);

    throw new Error("Failed to log out.");
  }
};

// ======================================================
// GET CURRENT USER
// ======================================================

export const getCurrentUser =
  async () => {
    try {
      const cookieStore = await cookies();

const session = cookieStore.get(
  `a_session_${PROJECT_ID}`
);

      if (!session?.value) {
        return null;
      }

      const client =
        new Client()
          .setEndpoint(ENDPOINT)
          .setProject(PROJECT_ID)
          .setSession(
            session.value
          );

      const account =
        new Account(client);

      const user =
        await account.get();

      return user;

    } catch (error) {
      console.error(
        "Get current user error:",
        error
      );

      return null;
    }
  };


export const getCurrentUserRole = async (): Promise<
  "admin" | "doctor" | "patient" | null
> => {
  try {
    const user = await getCurrentUser();

    if (!user) return null;

    const { databases } = createAdminClient();

    const result = await databases.listDocuments(
      DATABASE_ID,
      PROFILE_INFO_TABLE_ID,
      [
        Query.equal("userId", [user.$id]),
        Query.limit(1),
      ]
    );

    const profile = result.documents[0] as
      | { role?: string }
      | undefined;

    if (!profile) return null;

    if (profile.role === "admin" || profile.role === "doctor") {
      return profile.role;
    }

    return "patient";
  } catch (error) {
    console.error("GET CURRENT USER ROLE ERROR:", error);
    return null;
  }
};



type ActivityAction =
  | "LOGIN"
  | "LOGOUT"
  | "REGISTER"
  | "VIEW_PATIENT"
  | "UPDATE_PATIENT_PROFILE"
  | "CREATE_PATIENT"
  | "CREATE_APPOINTMENT"
  | "UPDATE_APPOINTMENT_STATUS"
  | "UPDATE_APPOINTMENT_VISIBILITY"
  | "SUBMIT_PAYMENT"
  | "VERIFY_PAYMENT"
  | "SCHEDULE_TELECONSULTATION"
  | "SAVE_DOCTOR_FINDINGS"
  | "CREATE_CLINIC_RESERVATION"
  | "DELETE_CLINIC_RESERVATION";


type ActivityLogInput = {
  actorId: string;
  actorName: string;
  actorRole: "admin" | "doctor" | "patient";
  action: ActivityAction;
  targetId?: string;
  targetType?: string;
  description: string;
};

const writeActivityLog = async ({
  actorId,
  actorName,
  actorRole,
  action,
  targetId,
  targetType,
  description,
}: ActivityLogInput) => {
  const { databases } = createAdminClient();

  const logData = {
    actorId,
    actorName,
    actorRole,
    action,
    description,
    ...(targetId ? { targetId } : {}),
    ...(targetType ? { targetType } : {}),
  };

  return databases.createDocument(
    DATABASE_ID,
    ACTIVITY_LOGS_TABLE_ID,
    ID.unique(),
    logData
  );
};


const logStaffActivity = async ({
  action,
  description,
  targetId,
  targetType,
}: {
  action: ActivityAction;
  description: string;
  targetId?: string;
  targetType?: string;
}) => {
  try {
    const user = await getCurrentUser();

    if (!user) return;

    const role = await getCurrentUserRole();

    if (role !== "admin" && role !== "doctor") {
      return;
    }

    await writeActivityLog({
      actorId: user.$id,
      actorName: user.name || user.email,
      actorRole: role,
      action,
      description,
      targetId,
      targetType,
    });
  } catch (error) {
    console.error("FAILED TO RECORD ACTIVITY:", error);
  }
};



// ======================================================
// GET PATIENT PROFILE
// ======================================================

export const getPatientProfile =
  async (
    userId: string
  ) => {
    try {
      const {
        databases,
      } = createAdminClient();

      const result =
        await databases.listDocuments(
          DATABASE_ID,
          PROFILE_INFO_TABLE_ID,
          [
            Query.equal(
              "userId",
              [userId]
            ),
          ]
        );

      return (
        result.documents[0] ??
        null
      );

    } catch (error) {
      console.error(
        "Get patient profile error:",
        error
      );

      return null;
    }
  };


// ======================================================
// CHECK IF CURRENT USER IS ADMIN
// ======================================================

export const isCurrentUserAdmin = async () => {
  try {
    const user = await getCurrentUser();

    // Not logged in
    if (!user) {
      return false;
    }

    const { databases } = createAdminClient();

    const result = await databases.listDocuments(
      DATABASE_ID,
      PROFILE_INFO_TABLE_ID,
      [
        Query.equal("userId", [user.$id]),
      ]
    );

    // No profile found
    if (result.documents.length === 0) {
      return false;
    }

    const profile = result.documents[0] as any;

    // Only users with role "admin" are admins
    return profile.role === "admin";

  } catch (error) {
    console.error(
      "CHECK ADMIN ROLE ERROR:",
      error
    );

    return false;
  }
};

// ======================================================
// REQUIRE ADMIN ACCESS
// ======================================================

export const requireAdmin = async () => {
  try {
    const user = await getCurrentUser();

    // User is not logged in
    if (!user) {
      throw new Error("UNAUTHORIZED");
    }

    const { databases } = createAdminClient();

    const result =
      await databases.listDocuments(
        DATABASE_ID,
        PROFILE_INFO_TABLE_ID,
        [
          Query.equal(
            "userId",
            [user.$id]
          ),
        ]
      );

    // No profile found
    if (result.documents.length === 0) {
      throw new Error("FORBIDDEN");
    }

    const profile =
      result.documents[0] as any;

    // User is not an admin
    if (profile.role !== "admin") {
      throw new Error("FORBIDDEN");
    }

    // User is an admin
    return {
      success: true,
      user,
      profile,
    };

  } catch (error) {
    console.error(
      "REQUIRE ADMIN ERROR:",
      error
    );

    throw error;
  }
};


/**
 * REQUIRE SHARED DASHBOARD ACCESS
 * Both Staff Admin and Doctor can access the shared dashboard.
 */
export const requireDashboardAccess = async () => {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  const { databases } = createAdminClient();

  const result = await databases.listDocuments(
    DATABASE_ID,
    PROFILE_INFO_TABLE_ID,
    [
      Query.equal("userId", [user.$id]),
      Query.limit(1),
    ]
  );

  const profile = result.documents[0] as any;

  if (!profile || !["admin", "doctor"].includes(profile.role)) {
    throw new Error("FORBIDDEN");
  }

  return {
    success: true,
    user,
    profile,
  };
};


// ======================================================
// GET CURRENT DASHBOARD ROLE
// ======================================================

  export const getCurrentDashboardRole = async () => {
    const { user, profile } = await requireDashboardAccess();

    return profile.role as "admin" | "doctor";
  };


  /**
   * GET ACTIVITY LOGS
   * Only authenticated doctors can view activity logs.
   */
  export const getActivityLogs = async () => {
    const { profile } = await requireDashboardAccess();

    if (profile.role !== "doctor") {
      throw new Error(
        "FORBIDDEN: Only doctors can view activity logs."
      );
    }

    const { databases } = createAdminClient();

    const result = await databases.listDocuments(
      DATABASE_ID,
      ACTIVITY_LOGS_TABLE_ID,
      [
        Query.orderDesc("$createdAt"),
        Query.limit(100),
      ]
    );

    // Return only the fields required by the Activity Logs page.
    return result.documents.map((document: any) => ({
      id: document.$id,
      actorName: document.actorName || "Unknown user",
      actorRole: document.actorRole || "Unknown",
      action: document.action || "UNKNOWN",
      description: document.description || "",
      createdAt: document.$createdAt,
    }));
  };


// ======================================================
// UPDATE PATIENT PROFILE
// ======================================================

export const updatePatientProfile = async ({
  phone,
  dateOfBirth,
  gender,
  address,
}: {
  phone: string;
  dateOfBirth: string;
  gender: string;
  address: string;
}) => {
  try {
    console.log("UPDATE PATIENT PROFILE");

    // ==========================================
    // GET CURRENT LOGGED-IN USER
    // ==========================================

    const currentUser = await getCurrentUser();

    if (!currentUser) {
      throw new Error("You must be logged in.");
    }

    console.log(
      "CURRENT USER ID:",
      currentUser.$id
    );

    console.log(
      "CURRENT USER NAME:",
      currentUser.name
    );

    // ==========================================
    // ADMIN CLIENT FOR DATABASE OPERATIONS
    // ==========================================

    const { databases } = createAdminClient();

    // ==========================================
    // FIND PATIENT PROFILE
    // ==========================================

    const profileResults =
      await databases.listDocuments(
        DATABASE_ID,
        PROFILE_INFO_TABLE_ID,
        [
          Query.equal(
            "userId",
            [currentUser.$id]
          ),
        ]
      );

    console.log(
      "PROFILE RESULTS:",
      profileResults.documents
    );

    // ==========================================
    // MAKE SURE PROFILE EXISTS
    // ==========================================

    if (
      profileResults.documents.length === 0
    ) {
      throw new Error(
        "Patient information must be completed before updating the profile."
      );
    }

    const profile =
      profileResults.documents[0] as any;

    // ==========================================
    // PRESERVE EXISTING REQUIRED ATTRIBUTES
    // ==========================================

    const updatedProfile =
      await databases.updateDocument(
        DATABASE_ID,
        PROFILE_INFO_TABLE_ID,
        profile.$id,
        {
          phone,
          dateOfBirth,
          gender,
          address,

          // Required consent fields
          // Preserve whatever is already stored.
          privacyConsent:
            profile.privacyConsent ?? false,

          healthInformationConsent:
            profile.healthInformationConsent ?? false,

          informationAccuracy:
            profile.informationAccuracy ?? false,

          consentDate:
            profile.consentDate ??
            new Date().toISOString(),
        }
      );

    console.log(
      "PROFILE UPDATED:",
      updatedProfile
    );

    return {
      success: true,
      profile: updatedProfile,
    };

  } catch (error) {
    console.error(
      "UPDATE PATIENT PROFILE ERROR:",
      error
    );

    throw error;
  }
};

// ======================================================
// RESERVED DATE
// ======================================================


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

export const createClinicReservation = async ({
  dates,
  isFullDay,
  timeSlots,
  confirmConflicts = false,
}: {
  dates: string[];
  isFullDay: boolean;
  timeSlots: string[];
  confirmConflicts?: boolean;
}) => {
  try {
    const access = await requireDashboardAccess();

    if (!access.success) {
      return {
        success: false,
        message: "Unauthorized access.",
      };
    }

    if (!dates.length) {
      return {
        success: false,
        message: "Please select at least one date.",
      };
    }

    const selectedTimes = isFullDay
      ? CLINIC_TIME_SLOTS
      : [...new Set(timeSlots)];

    if (!isFullDay && selectedTimes.length === 0) {
      return {
        success: false,
        message: "Please select at least one time slot.",
      };
    }

    if (
      selectedTimes.some(
        (time) => !CLINIC_TIME_SLOTS.includes(time)
      )
    ) {
      return {
        success: false,
        message: "One or more selected time slots are invalid.",
      };
    }

    const { databases } = createAdminClient();

    const staffRole = String(access.profile.role).toLowerCase();
    const staffName = access.user.name || "Staff";

    // Check existing patient appointments before saving reservations.
    const conflicts: { date: string; time: string }[] = [];

    for (const date of dates) {
      const [spaceResults, isoResults] = await Promise.all([
        databases.listDocuments(
          DATABASE_ID,
          APPOINTMENT_TABLE_ID,
          [
            Query.startsWith("appointmentDate", `${date} `),
            Query.limit(100),
          ]
        ),
        databases.listDocuments(
          DATABASE_ID,
          APPOINTMENT_TABLE_ID,
          [
            Query.startsWith("appointmentDate", `${date}T`),
            Query.limit(100),
          ]
        ),
      ]);

      const appointments = [
        ...spaceResults.documents,
        ...isoResults.documents,
      ] as unknown as Array<{
        service?: string;
        isRemoved?: boolean;
        status?: string;
        appointmentDate?: string;
      }>;

      for (const appointment of appointments) {
        if (
          appointment.service === "Teleconsultation" ||
          appointment.isRemoved === true ||
          ["disapproved", "cancelled", "canceled"].includes(
            String(appointment.status).toLowerCase()
          )
        ) {
          continue;
        }

        const appointmentDate = String(appointment.appointmentDate);
        const appointmentTime = appointmentDate.includes("T")
          ? new Date(appointmentDate).toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
            })
          : appointmentDate.slice(11);

        if (selectedTimes.includes(appointmentTime)) {
          conflicts.push({
            date,
            time: appointmentTime,
          });
        }
      }
    }

    const uniqueConflicts = Array.from(
      new Map(
        conflicts.map((conflict) => [
          `${conflict.date}-${conflict.time}`,
          conflict,
        ])
      ).values()
    );

    if (uniqueConflicts.length > 0 && !confirmConflicts) {
      return {
        success: false,
        requiresConfirmation: true,
        conflicts: uniqueConflicts,
        message:
          "Some selected time slots already have patient appointments. Confirm if you still want to reserve these slots.",
      };
    }

    // Create or update one reservation document per date.
    for (const date of [...new Set(dates)]) {
      const existing = await databases.listDocuments(
        DATABASE_ID,
        CLINIC_RESERVATIONS_TABLE_ID,
        [
          Query.equal("date", [date]),
          Query.limit(1),
        ]
      );

      let finalIsFullDay = isFullDay;
      let finalTimeSlots = selectedTimes;

      if (existing.documents.length > 0) {
        const previous = existing.documents[0] as unknown as {
        $id: string;
        isFullDay: boolean;
        timeSlots?: string | null;
      };

        if (previous.isFullDay) {
          finalIsFullDay = true;
          finalTimeSlots = CLINIC_TIME_SLOTS;
        } else if (!isFullDay) {
          const previousTimes = JSON.parse(
            String(previous.timeSlots || "[]")
          ) as string[];

          finalTimeSlots = [
            ...new Set([...previousTimes, ...selectedTimes]),
          ];
        }
      }
      const reservationData = {
        date,
        isFullDay: finalIsFullDay,
        timeSlots: JSON.stringify(
          finalIsFullDay ? [] : finalTimeSlots
        ),
        reservedBy: access.user.$id,
        reservedByName: staffName,
        reservedByRole: staffRole,
      };

      if (existing.documents.length > 0) {
        await databases.updateDocument(
          DATABASE_ID,
          CLINIC_RESERVATIONS_TABLE_ID,
          existing.documents[0].$id,
          reservationData
        );
      } else {
        await databases.createDocument(
          DATABASE_ID,
          CLINIC_RESERVATIONS_TABLE_ID,
          ID.unique(),
          reservationData
        );
      }
    }

    await logStaffActivity({
      action: "CREATE_CLINIC_RESERVATION",
     description: `Reserved clinic availability for ${dates.length} date(s).`,
      targetType: "clinic_reservation",
    });

    return {
      success: true,
      message: "Clinic availability successfully reserved.",
      dates: [...new Set(dates)],
      conflicts: uniqueConflicts,
    };
  } catch (error) {
    console.error("Create clinic reservation error:", error);

    return {
      success: false,
      message: "Failed to create clinic reservation.",
    };
  }
};

export const getClinicReservations = async () => {
  try {
    const access = await requireDashboardAccess();

    if (!access.success) {
      return {
        success: false,
        reservations: [],
        message: "Unauthorized access.",
      };
    }

    const { databases } = createAdminClient();

    const result = await databases.listDocuments(
      DATABASE_ID,
      CLINIC_RESERVATIONS_TABLE_ID,
      [
        Query.orderAsc("date"),
        Query.limit(500),
      ]
    );

    return {
      success: true,
      reservations: result.documents,
    };
  } catch (error) {
    console.error("Get clinic reservations error:", error);

    return {
      success: false,
      reservations: [],
      message: "Failed to retrieve clinic reservations.",
    };
  }
};

export const deleteClinicReservation = async (
  reservationId: string
) => {
  try {
    const access = await requireDashboardAccess();

    if (!access.success) {
      return {
        success: false,
        message: "Unauthorized access.",
      };
    }

    const { databases } = createAdminClient();

    const reservation = (await databases.getDocument(
      DATABASE_ID,
      CLINIC_RESERVATIONS_TABLE_ID,
      reservationId
    )) as unknown as {
      date: string;
    };

    await databases.deleteDocument(
      DATABASE_ID,
      CLINIC_RESERVATIONS_TABLE_ID,
      reservationId
    );

    await logStaffActivity({
      action: "DELETE_CLINIC_RESERVATION",
      description: `Removed clinic reservation for ${reservation.date}.`,
      targetId: reservationId,
      targetType: "clinic_reservation",
    });

    return {
      success: true,
      message: "Clinic reservation successfully removed.",
    };
  } catch (error) {
    console.error("Delete clinic reservation error:", error);

    return {
      success: false,
      message: "Failed to remove clinic reservation.",
    };
  }
};


// ======================================================
// CREATE APPOINTMENT
// ======================================================

export const createAppointment = async ({
  service,
  appointmentDate,
  reason,
  prediagnosisResultId,
  patientRecordId,
}: {
  service: string;
  appointmentDate: string;
  reason: string;
  prediagnosisResultId?: string | null;
  patientRecordId?: string | null;
}) => {
  try {
    const { databases } = createAdminClient();

    // ==========================================
    // GET CURRENT USER
    // ==========================================

    const user = await getCurrentUser();

    if (!user) {
      throw new Error("You must be logged in.");
    }

    // ==========================================
    // DETERMINE APPOINTMENT TYPE
    // ==========================================

    const isTeleconsultation =
      service === "Teleconsultation";

    // ==========================================
    // VALIDATE APPOINTMENT DATE
    // ==========================================
    // Normal appointments require a date.
    // Teleconsultation requests do not require
    // a date because the admin will schedule
    // the consultation later.

    if (
      !isTeleconsultation &&
      !appointmentDate
    ) {
      throw new Error(
        "Appointment date is required."
      );
    }

    // ==========================================
    // PREVENT WEEKEND APPOINTMENTS
    // ==========================================
    // Only normal appointments have a
    // patient-selected clinic date.

    if (
      !isTeleconsultation &&
      appointmentDate
    ) {
      const appointmentDateOnly =
        appointmentDate.split("T")[0];

      const [year, month, day] =
        appointmentDateOnly
          .split("-")
          .map(Number);

      const appointmentDay =
        new Date(
          year,
          month - 1,
          day
        ).getDay();

      if (
        appointmentDay === 0 ||
        appointmentDay === 6
      ) {
        return {
          success: false,
          message:
            "The clinic is closed on Saturdays and Sundays. Please select a weekday.",
        };
      }
    }

    
    // ==========================================
    // CHECK CLINIC RESERVATIONS AND BOOKINGS
    // ==========================================
    // Only normal clinic appointments are checked.
    // Teleconsultation remains unaffected.

    if (!isTeleconsultation) {
      // Extract the date and time.
      // Supports:
      // 2026-09-25 2:00 PM
      // 2026-09-25T14:00:00

      const appointmentDateOnly =
        appointmentDate.split(/[T ]/)[0];

      const appointmentTime =
        appointmentDate.includes("T")
          ? new Date(
              appointmentDate
            ).toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
            })
          : appointmentDate
              .slice(appointmentDateOnly.length)
              .trim();

      // ========================================
      // CHECK STAFF-RESERVED CLINIC SLOTS
      // ========================================

      const reservationResult =
        await databases.listDocuments(
          DATABASE_ID,
          CLINIC_RESERVATIONS_TABLE_ID,
          [
            Query.equal(
              "date",
              [appointmentDateOnly]
            ),
            Query.limit(1),
          ]
        );

      if (
        reservationResult.documents.length > 0
      ) {
        const reservation =
          reservationResult.documents[0] as unknown as {
            isFullDay: boolean;
            timeSlots?: string | null;
          };

        const reservedTimes: string[] =
          reservation.isFullDay
            ? CLINIC_TIME_SLOTS
            : JSON.parse(
                reservation.timeSlots || "[]"
              );

        if (
          reservedTimes.includes(appointmentTime)
        ) {
          return {
            success: false,
            message:
              "This clinic appointment date and time is unavailable because it has been reserved by the clinic. Please select another time.",
          };
        }
      }

      // ========================================
      // CHECK IF TIME SLOT IS ALREADY BOOKED
      // ========================================

      const existingAppointments =
        await databases.listDocuments(
          DATABASE_ID,
          APPOINTMENT_TABLE_ID,
          [
            Query.equal(
              "appointmentDate",
              [appointmentDate]
            ),
          ]
        );

      if (
        existingAppointments.documents.length > 0
      ) {
        return {
          success: false,
          message:
            "This time slot is already booked. Please select another available time.",
        };
      }
    }


    // ==========================================
    // CREATE APPOINTMENT
    // ==========================================

    const appointment =
      await databases.createDocument(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        ID.unique(),
        {
          // Account that owns the appointment
          patientId: user.$id,

          // Actual patient record when
          // scheduling for someone else
          patientRecordId:
            patientRecordId || null,

          service,

          // Normal appointment:
          //     2026-09-25 2:00 PM
          //
          // Teleconsultation:
          //     ""
          //
          // The admin will later assign the
          // consultation date and time.
          appointmentDate:
            isTeleconsultation
              ? ""
              : appointmentDate,

          reason,

          prediagnosisResultId:
            prediagnosisResultId || null,

          // Every newly submitted request
          // starts as Pending.
          status: "Pending",

          // Keep the existing soft-delete flag.
          isRemoved: false,
          isViewed: false,

          // ========================================
          // TELECONSULTATION FIELDS
          // ========================================
          // These are initially empty.
          // They will be updated later after
          // approval and payment.

          paymentStatus:
            isTeleconsultation
              ? "Pending"
              : "",

          consultationDate: "",

          consultationTime: "",

          meetingLink: "",

          paymentReference: "",
        }
      );

    console.log(
      "================================="
    );

    console.log(
      "APPOINTMENT CREATED"
    );

    console.log(
      "APPOINTMENT TYPE:",
      isTeleconsultation
        ? "Teleconsultation"
        : "Normal Appointment"
    );

    console.log(
      "APPOINTMENT:",
      appointment
    );

    console.log(
      "================================="
    );

    await logStaffActivity({
      action: "CREATE_APPOINTMENT",
      description: "Staff created an appointment.",
      targetId: appointment.$id,
      targetType: "appointment",
    });

    return {
      success: true,
      appointment,
    };

  } catch (error: any) {
    console.error(
      "CREATE APPOINTMENT ERROR:",
      error
    );

    throw new Error(
      error?.message ||
        "Failed to create appointment."
    );
  }
};

// ======================================================
// GET BOOKED APPOINTMENT TIMES
// ======================================================


export const getBookedAppointmentTimes = async (
  appointmentDate: string
) => {
  try {
    const { databases } = createAdminClient();

    const user = await getCurrentUser();

    if (!user) {
      throw new Error("You must be logged in.");
    }

    // ==========================================
    // GET ALL APPOINTMENTS
    // ==========================================

    const result =
      await databases.listDocuments(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        [
          Query.limit(100),
        ]
      );

    console.log(
      "================================="
    );

    console.log(
      "CHECKING BOOKED SLOTS"
    );

    console.log(
      "SELECTED DATE:",
      appointmentDate
    );

    console.log(
      "TOTAL APPOINTMENTS:",
      result.documents.length
    );

    console.log(
      "ALL APPOINTMENTS:",
      result.documents.map(
        (appointment: any) => ({
          id: appointment.$id,
          patientId: appointment.patientId,
          appointmentDate:
            appointment.appointmentDate,
          status: appointment.status,
        })
      )
    );

    // ==========================================
    // FIND APPOINTMENTS FOR SELECTED DATE
    // ==========================================

    const bookedTimes: string[] = [];

    result.documents.forEach(
      (appointment: any) => {
        const dateTime =
          appointment.appointmentDate;

        if (!dateTime) {
          return;
        }

        const value =
          String(dateTime).trim();

        console.log(
          "CHECKING APPOINTMENT:",
          value
        );

        // ======================================
        // FORMAT:
        // 2026-09-11 8:00 AM
        // ======================================

        if (
          value.startsWith(
            `${appointmentDate} `
          )
        ) {
          const bookedTime =
            value
              .substring(
                appointmentDate.length + 1
              )
              .trim();

          console.log(
            "MATCHED BOOKED TIME:",
            bookedTime
          );

          bookedTimes.push(
            bookedTime
          );

          return;
        }

        // ======================================
        // FORMAT:
        // 2026-09-11T08:00:00.000+00:00
        //
        // Do not convert timezone.
        // ======================================

        if (
          value.startsWith(
            `${appointmentDate}T`
          )
        ) {
          const timePart =
            value
              .substring(
                appointmentDate.length + 1
              )
              .split(":");

          const hour =
            parseInt(
              timePart[0],
              10
            );

          const minute =
            timePart[1];

          if (
            Number.isNaN(hour) ||
            !minute
          ) {
            return;
          }

          const period =
            hour >= 12
              ? "PM"
              : "AM";

          const displayHour =
            hour === 0
              ? 12
              : hour > 12
              ? hour - 12
              : hour;

          const bookedTime =
            `${displayHour}:${minute} ${period}`;

          console.log(
            "MATCHED BOOKED TIME:",
            bookedTime
          );

          bookedTimes.push(
            bookedTime
          );
        }
      }
    );

    // ==========================================
    // GET STAFF-RESERVED CLINIC SLOTS
    // ==========================================

    const reservationResult =
      await databases.listDocuments(
        DATABASE_ID,
        CLINIC_RESERVATIONS_TABLE_ID,
        [
          Query.equal(
            "date",
            [appointmentDate]
          ),
          Query.limit(1),
        ]
      );

    if (
      reservationResult.documents.length > 0
    ) {
      const reservation =
        reservationResult.documents[0] as unknown as {
          isFullDay: boolean;
          timeSlots?: string | null;
        };

      // ========================================
      // FULL-DAY RESERVATION
      // ========================================

      if (reservation.isFullDay) {
        bookedTimes.push(
          ...CLINIC_TIME_SLOTS
        );

        console.log(
          "FULL-DAY CLINIC RESERVATION FOUND"
        );
      } else {
        // ======================================
        // PARTIAL-DAY RESERVATION
        // ======================================

        const reservedTimes: string[] =
          JSON.parse(
            reservation.timeSlots || "[]"
          );

        bookedTimes.push(
          ...reservedTimes
        );

        console.log(
          "STAFF-RESERVED TIMES:",
          reservedTimes
        );
      }
    }

    // ==========================================
    // REMOVE DUPLICATES
    // ==========================================

    const uniqueBookedTimes =
      Array.from(
        new Set(bookedTimes)
      );

    console.log(
      "FINAL BOOKED TIMES:",
      uniqueBookedTimes
    );

    console.log(
      "================================="
    );

    return {
      success: true,
      bookedTimes: uniqueBookedTimes,
    };

  } catch (error: any) {
    console.error(
      "GET BOOKED APPOINTMENT TIMES ERROR:",
      error
    );

    throw new Error(
      error?.message ||
        "Failed to load available appointment times."
    );
  }
};


// ======================================================
// GET PATIENT NOTIFICATIONS
// ======================================================

export const getNotifications = async () => {
  try {
    console.log("=================================");
    console.log("GET PATIENT NOTIFICATIONS");

    const { databases } = createAdminClient();

    // ==========================================
    // GET CURRENT USER
    // ==========================================

    const user = await getCurrentUser();

    if (!user) {
      throw new Error("You must be logged in.");
    }

    console.log("CURRENT USER ID:", user.$id);

    // ==========================================
    // GET USER NOTIFICATIONS
    // ==========================================

    const result = await databases.listDocuments(
      DATABASE_ID,
      NOTIFICATIONS_TABLE_ID,
      [
        Query.equal("userId", [user.$id]),
        Query.orderDesc("$createdAt"),
        Query.limit(100),
      ]
    );

    console.log(
      "NOTIFICATIONS:",
      result.documents
    );

    console.log("=================================");

    return result.documents;

  } catch (error: any) {
    console.error("=================================");
    console.error(
      "GET NOTIFICATIONS ERROR:",
      error
    );
    console.error("=================================");

    throw new Error(
      error?.message ||
        "Failed to load notifications."
    );
  }
};


// ======================================================
// MARK NOTIFICATION AS READ
// ======================================================

export const markNotificationAsRead = async (
  notificationId: string
) => {
  try {
    console.log("=================================");
    console.log("MARK NOTIFICATION AS READ");
    console.log(
      "NOTIFICATION ID:",
      notificationId
    );

    const { databases } = createAdminClient();

    // ==========================================
    // GET CURRENT USER
    // ==========================================

    const user = await getCurrentUser();

    if (!user) {
      throw new Error("You must be logged in.");
    }

    // ==========================================
    // GET NOTIFICATION
    // ==========================================

    const notification =
      await databases.getDocument(
        DATABASE_ID,
        NOTIFICATIONS_TABLE_ID,
        notificationId
      );

    // ==========================================
    // VERIFY OWNERSHIP
    // ==========================================

    if (
      (notification as any).userId !==
      user.$id
    ) {
      throw new Error(
        "You are not authorized to update this notification."
      );
    }

    // ==========================================
    // MARK AS READ
    // ==========================================

    const updatedNotification =
      await databases.updateDocument(
        DATABASE_ID,
        NOTIFICATIONS_TABLE_ID,
        notificationId,
        {
          isRead: true,
        }
      );

    console.log(
      "NOTIFICATION MARKED AS READ:",
      notificationId
    );

    console.log("=================================");

    return {
      success: true,
      notification: updatedNotification,
    };

  } catch (error: any) {
    console.error("=================================");
    console.error(
      "MARK NOTIFICATION AS READ ERROR:",
      error
    );
    console.error("=================================");

    throw new Error(
      error?.message ||
        "Failed to mark notification as read."
    );
  }
};

// ======================================================
// GET APPOINTMENT HISTORY
// ======================================================

export const getAppointmentHistory = async () => {
  const { databases } = createAdminClient();

  const user = await getCurrentUser();

  if (!user) {
    throw new Error("You must be logged in.");
  }

  const result = await databases.listDocuments(
    DATABASE_ID,
    APPOINTMENT_TABLE_ID,
    [
      Query.equal("patientId", [user.$id]),
      Query.orderDesc("$createdAt"),
    ]
  );

  return result.documents;
};

  export const markAppointmentAsViewed = async (
    appointmentId: string
  ) => {
    try {
      await requireDashboardAccess();

      const { databases } = createAdminClient();

      await databases.updateDocument(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        appointmentId,
        { isViewed: true }
      );

      return { success: true };
    } catch (error: any) {
      console.error("MARK APPOINTMENT AS VIEWED ERROR:", error);
      throw new Error(
        error?.message || "Failed to mark appointment as viewed."
      );
    }
  };

// ======================================================
// GET ALL APPOINTMENTS FOR ADMIN DASHBOARD
// ======================================================

export const getAdminAppointments = async () => {
  try {
    // ==========================================
    // MAKE SURE CURRENT USER IS ADMIN
    // ==========================================

    // Allow Staff Admin and Doctor to access appointments.
    const { profile } = await requireDashboardAccess();
    const isDoctor = profile.role === "doctor";
    

    const { databases } = createAdminClient();

    // ==========================================
    // GET ALL APPOINTMENTS
    // ==========================================

    const appointmentResult =
      await databases.listDocuments(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        [
          // Newest submitted appointment first.
          // This is based on when the appointment
          // was created, NOT the scheduled appointment date.
          Query.orderDesc("$updatedAt"),
          Query.limit(100),
        ]
      );

    // ==========================================
    // LOAD PATIENT AND PRE-DIAGNOSIS INFORMATION
    // ==========================================

    const appointments = await Promise.all(
      appointmentResult.documents.map(
        async (appointment: any, index) => {
          // ------------------------------------------
          // GET PATIENT NAME
          // ------------------------------------------

          let patientName = "Unknown Patient";

          // ==========================================
          // APPOINTMENT FOR SOMEONE ELSE
          // ==========================================
          // If patientRecordId exists, get the actual
          // patient's information from the patients table.
          // ==========================================

          if (appointment.patientRecordId) {
            try {
              const patient =
                await databases.getDocument(
                  DATABASE_ID,
                  PATIENTS_TABLE_ID,
                  appointment.patientRecordId
                );

              const firstName =
                String((patient as any).firstName || "").trim();

              const middleName =
                String((patient as any).middleName || "").trim();

              const lastName =
                String((patient as any).lastName || "").trim();

              const middleInitial = middleName
                ? `${middleName.charAt(0).toUpperCase()}.`
                : "";

              const nameParts = [
                firstName,
                middleInitial,
                lastName,
              ].filter(Boolean);

              if (nameParts.length > 0) {
                patientName =
                  nameParts.join(" ").toUpperCase();
              }
            } catch (patientError) {
              console.error(
                "Failed to load additional patient:",
                appointment.patientRecordId,
                patientError
              );

              // Keep Unknown Patient instead of
              // breaking the entire admin appointment list.
              patientName = "Unknown Patient";
            }
          }

          // ==========================================
          // APPOINTMENT FOR ACCOUNT HOLDER
          // ==========================================
          // If there is no patientRecordId, this is
          // a normal "Myself" appointment.
          // Continue getting the name from profile_info.
          // ==========================================

          else {
            try {
              const profileResult =
                await databases.listDocuments(
                  DATABASE_ID,
                  PROFILE_INFO_TABLE_ID,
                  [
                    Query.equal(
                      "userId",
                      [appointment.patientId]
                    ),
                    Query.limit(1),
                  ]
                );

              const profile =
                profileResult.documents[0] as any;

              if (profile) {
                const firstName =
                String(profile.firstName || "").trim();

              const middleName =
                String(profile.middleName || "").trim();

              const lastName =
                String(profile.lastName || "").trim();

              const suffix =
                String(profile.suffix || "").trim();

              const middleInitial = middleName
                ? `${middleName.charAt(0).toUpperCase()}.`
                : "";

              const nameParts = [
                firstName,
                middleInitial,
                lastName,
                suffix,
              ].filter(Boolean);

              if (nameParts.length > 0) {
                patientName =
                  nameParts.join(" ").toUpperCase();
              }
                            }
            } catch (profileError) {
              console.error(
                "Failed to load patient profile:",
                appointment.patientId,
                profileError
              );
            }
          }

          // ------------------------------------------
          // GET PRE-DIAGNOSIS RESULT
          // ------------------------------------------

          let preDiagnosis =
            "No pre-diagnosis result";

          if (
            appointment.prediagnosisResultId
          ) {
            try {
              const prediction =
                await databases.getDocument(
                  DATABASE_ID,
                  PREDICTION_HISTORY_TABLE_ID,
                  appointment.prediagnosisResultId
                );

              if (
                prediction &&
                (prediction as any).prediction
              ) {
                preDiagnosis = String(
                  (prediction as any).prediction
                )
                  .replaceAll("_", " ")
                  .replace(
                    /\b\w/g,
                    (letter) =>
                      letter.toUpperCase()
                  );
              }
            } catch (predictionError) {
              console.error(
                "Failed to load pre-diagnosis:",
                appointment.prediagnosisResultId,
                predictionError
              );

              preDiagnosis =
                "No pre-diagnosis result";
            }
          }

          // ------------------------------------------
          // RETURN ADMIN APPOINTMENT
          // ------------------------------------------

          return {
            id: appointment.$id,

            number: index + 1,

            patient: patientName,

            patientId:
              appointment.patientId,

            patientRecordId:
              appointment.patientRecordId || null,

            service:
              appointment.service,

            appointment:
              appointment.appointmentDate,

            status:
              appointment.status,

            reason:
              appointment.reason,

            preDiagnosis,

            prediagnosisResultId:
              appointment.prediagnosisResultId || null,

            // ==========================================
            // TELECONSULTATION PAYMENT INFORMATION
            // ==========================================

            paymentStatus:
              appointment.paymentStatus || null,

            paymentReference:
              appointment.paymentReference || null,

            gcashNumber:
              appointment.gcashNumber || null,

            consultationFee:
              appointment.consultationFee ?? null,

            // ==========================================
            // TELECONSULTATION SCHEDULE INFORMATION
            // ==========================================

            consultationDate:
              appointment.consultationDate || null,

            consultationTime:
              appointment.consultationTime || null,

            meetingLink:
              appointment.meetingLink || null,
                      
            createdAt:
              appointment.$createdAt,

            updatedAt: appointment.$updatedAt,
            isViewed: appointment.isViewed ?? false,


            // Doctor's findings — Doctor only
            ...(isDoctor
              ? {
                  finalFindings: appointment.finalFindings || "",
                  treatment: appointment.treatment || "",
                  recommendations: appointment.recommendations || "",
                }
              : {}),

            isRemoved:
              appointment.isRemoved ?? false,

          };
        }
      )
    );

    return appointments;

  } catch (error: any) {
    console.error(
      "GET ADMIN APPOINTMENTS ERROR:",
      error
    );

    throw new Error(
      error?.message ||
        "Failed to load appointments."
    );
  }
};


// ======================================================
// GET PATIENT APPOINTMENT DETAILS
// ======================================================

export const getAdminPatientDetails = async ({
  patientId,
  patientRecordId,
  prediagnosisResultId,
  appointmentId,
}: {
  patientId: string;
  patientRecordId?: string | null;
  prediagnosisResultId?: string | null;
  appointmentId?: string;
}) => {
  try {
    // Allow Staff Admin and Doctor to view patient information.
    const { user, profile } = await requireDashboardAccess();
    const isDoctor = profile.role === "doctor";

    const { databases } = createAdminClient();

    // ==================================================
    // 1. GET ACCOUNT OWNER PROFILE
    // ==================================================

    const accountOwnerResult = await databases.listDocuments(
      DATABASE_ID,
      PROFILE_INFO_TABLE_ID,
      [
        Query.equal("userId", [patientId]),
        Query.limit(1),
      ]
    );

    if (accountOwnerResult.documents.length === 0) {
      throw new Error("Account owner profile not found.");
    }

   const accountOwner: Record<string, any> =
    accountOwnerResult.documents[0] as Record<string, any>;

  const accountOwnerName = [
    accountOwner["firstName"],
    accountOwner["middleName"],
    accountOwner["lastName"],
    accountOwner["suffix"],
  ]
    .filter(Boolean)
    .join(" ") || accountOwner["name"] || "N/A";

    console.log("ACCOUNT OWNER:", accountOwnerName);

    // ==================================================
    // 2. GET ACTUAL PATIENT INFORMATION
    // ==================================================

    let patient: any = null;

    // --------------------------------------------------
    // SOMEONE ELSE
    // patientId = account owner
    // patientRecordId = actual patient
    // --------------------------------------------------

    if (patientRecordId) {
      try {
        patient = await databases.getDocument(
          DATABASE_ID,
          PATIENTS_TABLE_ID,
          patientRecordId
        );

        console.log("ADMIN PATIENT SOURCE: patients TABLE");
        console.log("PATIENT RECORD ID:", patientRecordId);

      } catch (error) {
        console.error("ADDITIONAL PATIENT LOOKUP ERROR:", error);

        throw new Error("The patient record could not be found.");
      }
    }

    // --------------------------------------------------
    // MYSELF
    // No patientRecordId means the account owner is
    // also the actual patient.
    // --------------------------------------------------

    else {
      patient = accountOwner;

      console.log("ADMIN PATIENT SOURCE: profile_info");
      console.log("ACCOUNT ID:", patientId);
    }

    // ==================================================
    // 3. GET PRE-DIAGNOSIS RESULT
    // ==================================================

    let preDiagnosis = null;

    if (prediagnosisResultId) {
      try {
        preDiagnosis = await databases.getDocument(
          DATABASE_ID,
          PREDICTION_HISTORY_TABLE_ID,
          prediagnosisResultId
        );

      } catch (error) {
        console.error("PRE-DIAGNOSIS RESULT ERROR:", error);
        preDiagnosis = null;
      }
    }

    // ==================================================
    // 4. GET CURRENT APPOINTMENT
    // ==================================================

    let appointment = null;

    if (appointmentId) {
      try {
        appointment = await databases.getDocument(
          DATABASE_ID,
          APPOINTMENT_TABLE_ID,
          appointmentId
        );

      } catch (error) {
        console.error("APPOINTMENT DETAILS ERROR:", error);
        appointment = null;
      }
    }

    // ==================================================
    // 5. RECORD PATIENT VIEW ACTIVITY
    // ==================================================

    try {
      await writeActivityLog({
        actorId: user.$id,
        actorName: user.name || user.email,
        actorRole: profile.role as "admin" | "doctor",
        action: "VIEW_PATIENT",
        targetId: patientRecordId || patientId,
        targetType: "patient",
        description: "Viewed patient details.",
      });

    } catch (error) {
      console.error("FAILED TO RECORD PATIENT VIEW:", error);
    }

    // ==================================================
    // 6. RETURN PATIENT DETAILS
    // ==================================================

    return {
      success: true,

      // Account owner's name
      accountOwnerName,

      patient: {
        firstName: patient.firstName || "",
        middleName: patient.middleName || "",
        lastName: patient.lastName || "",
        suffix: patient.suffix || "",

        phone:
          patient.phone ||
          patient.contactNumber ||
          "",

        dateOfBirth: patient.dateOfBirth || "",

        gender:
          patient.gender ||
          patient.sex ||
          "",

        civilStatus: patient.civilStatus || "",
        nationality: patient.nationality || "",
        address: patient.address || "",

        emergencyContactName:
          patient.emergencyContactName || "",

        emergencyContactRelationship:
          patient.emergencyContactRelationship || "",

        emergencyContactPhone:
          patient.emergencyContactPhone || "",

        insurance: patient.insurance || "",
        conditions: patient.conditions || "",
        allergies: patient.allergies || "",
        medications: patient.medications || "",

        previousHospitalization:
          patient.previousHospitalization || "",

        familyMedicationHistory:
          patient.familyMedicationHistory || "",

        additionalInformation:
          patient.additionalInformation || "",

        relationshipToAccount:
          patient.relationshipToAccount || "",
      },

      preDiagnosis,

      appointment: appointment
        ? (() => {
            const {
              finalFindings,
              treatment,
              recommendations,
              ...appointmentDetails
            } = appointment as any;

            return isDoctor
              ? {
                  ...appointmentDetails,
                  finalFindings: finalFindings || "",
                  treatment: treatment || "",
                  recommendations: recommendations || "",
                }
              : appointmentDetails;
          })()
        : null,
    };

  } catch (error: any) {
    console.error("GET ADMIN PATIENT DETAILS ERROR:", error);

    throw new Error(
      error?.message ||
        "Failed to retrieve patient details."
    );
  }
};


// ======================================================
// UPDATE APPOINTMENT STATUS
// ======================================================

export const updateAppointmentStatus = async ({
  appointmentId,
  status,
  disapprovalReason,
}: {
  appointmentId: string;
  status: "Approved" | "Disapproved";
  disapprovalReason?: string;
  isViewed: false,
}) => {
  try {
    console.log("=================================");
    console.log("UPDATE APPOINTMENT STATUS");
    console.log("APPOINTMENT ID:", appointmentId);
    console.log("STATUS:", status);

    const { databases } = createAdminClient();

    // ==================================================
    // 1. MAKE SURE CURRENT USER IS ADMIN
    // ==================================================

    await requireDashboardAccess();

    // ==================================================
    // 2. GET EXISTING APPOINTMENT
    // ==================================================

    type AppointmentDocument = {
      $id: string;
      patientId: string;
      patientRecordId?: string | null;
      service: string;
      appointmentDate: string;
      reason: string;
      prediagnosisResultId?: string | null;
      status: string;
      paymentStatus?: string | null;
      consultationDate?: string | null;
      consultationTime?: string | null;
      meetingLink?: string | null;
      paymentReference?: string | null;
      $createdAt: string;
      $updatedAt: string;
    };

    const appointment =
      await databases.getDocument(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        appointmentId
      ) as unknown as AppointmentDocument;

    if (!appointment) {
      throw new Error(
        "Appointment not found."
      );
    }

    // ==================================================
    // 3. PREVENT STATUS FROM BEING CHANGED AGAIN
    // ==================================================

    if (
      appointment.status !== "Pending"
    ) {
      throw new Error(
        `This appointment has already been ${appointment.status.toLowerCase()} and cannot be changed.`
      );
    }

    // ==================================================
    // 4. VALIDATE DISAPPROVAL REASON
    // ==================================================

    const trimmedReason =
      disapprovalReason?.trim() || "";

    if (
      status === "Disapproved" &&
      !trimmedReason
    ) {
      throw new Error(
        "Please provide a reason for disapproving the appointment."
      );
    }

    // ==================================================
    // 5. DETERMINE APPOINTMENT TYPE
    // ==================================================

    const isTeleconsultation =
      appointment.service ===
      "Teleconsultation";

    console.log(
      "APPOINTMENT TYPE:",
      isTeleconsultation
        ? "Teleconsultation"
        : "Normal Appointment"
    );

    // ==================================================
    // 6. PREPARE UPDATE DATA
    // ==================================================

    const updateData: {
      status: "Approved" | "Disapproved";
      disapprovalReason?: string;
      paymentStatus?: string;
    } = {
      status,
    };

    // --------------------------------------------------
    // DISAPPROVED
    // --------------------------------------------------

    if (
      status === "Disapproved"
    ) {
      updateData.disapprovalReason =
        trimmedReason;
    }

    // --------------------------------------------------
    // TELECONSULTATION APPROVED
    // --------------------------------------------------
    // Approval does NOT schedule the consultation.
    //
    // The request becomes:
    //
    // Pending
    //    ↓
    // Approved
    //    ↓
    // Payment Pending
    //
    // The admin will schedule the consultation
    // only after payment has been verified.

    if (
      status === "Approved" &&
      isTeleconsultation
    ) {
      updateData.paymentStatus =
        "Pending";
    }

    // ==================================================
    // 7. UPDATE APPOINTMENT
    // ==================================================

    const updatedAppointment =
      await databases.updateDocument(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        appointmentId,
        updateData
      );

    console.log(
      "APPOINTMENT UPDATED:",
      updatedAppointment
    );
    await logStaffActivity({
      action: "UPDATE_APPOINTMENT_STATUS",
      description: `Appointment status changed to ${status}.`,
      targetId: appointmentId,
      targetType: "appointment",
    });

    // ==================================================
    // 8. CREATE NOTIFICATION
    // ==================================================

    const isApproved =
      status === "Approved";

    let notificationTitle = "";
    let notificationMessage = "";
    let notificationType = "";

    if (
      status === "Disapproved"
    ) {
      notificationTitle =
        "Appointment Disapproved";

      notificationMessage =
        `Your appointment request was not approved. Reason: ${trimmedReason}`;

      notificationType =
        "appointment_disapproved";
    }

    else if (
      isTeleconsultation
    ) {
      notificationTitle =
        "Teleconsultation Approved";

      notificationMessage =
        "Your teleconsultation request has been approved. Please proceed with the required GCash payment. Your consultation date, time, and Google Meet link will be provided after payment is verified.";

      notificationType =
        "teleconsultation_payment_pending";
    }

    else {
      notificationTitle =
        "Appointment Approved";

      notificationMessage =
        "Your appointment request has been approved.";

      notificationType =
        "appointment_approved";
    }

    await databases.createDocument(
  DATABASE_ID,
  NOTIFICATIONS_TABLE_ID,
  ID.unique(),
  {
    userId: appointment.patientId,
    appointmentId: appointment.$id,
    type: notificationType,
    title: notificationTitle,
    message: notificationMessage,
    isRead: false,
  },
  [
    Permission.read(Role.user(appointment.patientId)),
  ]
);

    console.log(
      "NOTIFICATION CREATED"
    );

    console.log(
      "================================="
    );

    // ==================================================
    // 9. RETURN RESULT
    // ==================================================

    return {
      success: true,
      appointment:
        updatedAppointment,
    };

  } catch (error: any) {
    console.error(
      "================================="
    );

    console.error(
      "UPDATE APPOINTMENT STATUS ERROR:",
      error
    );

    console.error(
      "================================="
    );

    throw new Error(
      error?.message ||
        "Failed to update appointment status."
    );
  }
};

// ======================================================
// SUBMIT TELECONSULTATION PAYMENT
// ======================================================

export const submitTeleconsultationPayment = async ({
  appointmentId,
  paymentReference,
}: {
  appointmentId: string;
  paymentReference: string;
}) => {
  try {
    console.log("=================================");
    console.log(
      "SUBMIT TELECONSULTATION PAYMENT"
    );
    console.log(
      "APPOINTMENT ID:",
      appointmentId
    );

    // ==================================================
    // 1. GET CURRENT PATIENT
    // ==================================================

    const user = await getCurrentUser();

    if (!user) {
      throw new Error(
        "You must be logged in to submit a payment."
      );
    }

    const { databases } =
      createAdminClient();

    // ==================================================
    // 2. GET APPOINTMENT
    // ==================================================

    const appointment =
      await databases.getDocument(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        appointmentId
      ) as any;

    if (!appointment) {
      throw new Error(
        "Appointment not found."
      );
    }

    // ==================================================
    // 3. MAKE SURE APPOINTMENT BELONGS TO CURRENT USER
    // ==================================================

    if (
      appointment.patientId !==
      user.$id
    ) {
      throw new Error(
        "You are not authorized to submit payment for this appointment."
      );
    }

    // ==================================================
    // 4. MAKE SURE IT IS TELECONSULTATION
    // ==================================================

    if (
      appointment.service !==
      "Teleconsultation"
    ) {
      throw new Error(
        "This appointment is not a teleconsultation request."
      );
    }

    // ==================================================
    // 5. MAKE SURE APPOINTMENT IS APPROVED
    // ==================================================

    if (
      appointment.status !==
      "Approved"
    ) {
      throw new Error(
        "The teleconsultation must be approved before payment can be submitted."
      );
    }

    // ==================================================
    // 6. MAKE SURE PAYMENT IS STILL PENDING
    // ==================================================

    if (
      appointment.paymentStatus ===
      "Submitted"
    ) {
      throw new Error(
        "A payment reference has already been submitted for this appointment."
      );
    }

    if (
      appointment.paymentStatus ===
      "Paid"
    ) {
      throw new Error(
        "This teleconsultation payment has already been verified."
      );
    }

    if (
      appointment.paymentStatus !==
      "Pending"
    ) {
      throw new Error(
        "This appointment is not currently accepting a payment submission."
      );
    }

    // ==================================================
    // 7. VALIDATE PAYMENT REFERENCE
    // ==================================================

    const trimmedReference =
      paymentReference.trim();

    if (!trimmedReference) {
      throw new Error(
        "Please enter your payment reference."
      );
    }

    // ==================================================
    // 8. SAVE PATIENT PAYMENT
    // ==================================================

    const updatedAppointment =
      await databases.updateDocument(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        appointmentId,
        {
          paymentStatus: "Submitted",
          paymentReference: trimmedReference,

          // Patient submitted new payment activity.
          // Make the appointment unseen again in the dashboard.
          isViewed: false,
        }
      );

    console.log(
      "PAYMENT SUBMITTED:",
      updatedAppointment
    );

    console.log(
      "================================="
    );

    return {
      success: true,
      appointment:
        updatedAppointment,
    };

  } catch (error: any) {
    console.error(
      "================================="
    );

    console.error(
      "SUBMIT TELECONSULTATION PAYMENT ERROR:",
      error
    );

    console.error(
      "================================="
    );

    throw new Error(
      error?.message ||
        "Failed to submit teleconsultation payment."
    );
  }
};

// ======================================================
// VERIFY TELECONSULTATION PAYMENT
// ======================================================

export const verifyTeleconsultationPayment = async ({
  appointmentId,
}: {
  appointmentId: string;
  isViewed: false,
}) => {
  try {
    console.log("=================================");
    console.log(
      "VERIFY TELECONSULTATION PAYMENT"
    );
    console.log(
      "APPOINTMENT ID:",
      appointmentId
    );

    const { databases } =
      createAdminClient();

    // ==================================================
    // 1. MAKE SURE CURRENT USER IS ADMIN
    // ==================================================

    await requireDashboardAccess();

    // ==================================================
    // 2. GET APPOINTMENT
    // ==================================================

    const appointment =
      await databases.getDocument(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        appointmentId
      ) as any;

    if (!appointment) {
      throw new Error(
        "Appointment not found."
      );
    }

    // ==================================================
    // 3. MAKE SURE IT IS TELECONSULTATION
    // ==================================================

    if (
      appointment.service !==
      "Teleconsultation"
    ) {
      throw new Error(
        "This appointment is not a teleconsultation request."
      );
    }

    // ==================================================
    // 4. MAKE SURE APPOINTMENT IS APPROVED
    // ==================================================

    if (
      appointment.status !==
      "Approved"
    ) {
      throw new Error(
        "The teleconsultation must be approved before payment can be verified."
      );
    }

    // ==================================================
    // 5. MAKE SURE PAYMENT IS SUBMITTED
    // ==================================================

    if (
      appointment.paymentStatus !==
      "Submitted"
    ) {
      if (
        appointment.paymentStatus ===
        "Paid"
      ) {
        throw new Error(
          "This teleconsultation payment has already been verified."
        );
      }

      throw new Error(
        "The patient must submit the payment reference before the payment can be verified."
      );
    }

    // ==================================================
    // 6. GET PATIENT-SUBMITTED PAYMENT REFERENCE
    // ==================================================
    // IMPORTANT:
    // The admin does NOT provide the payment reference.
    //
    // The reference must already exist in the
    // appointment because it was submitted by the patient.

    const paymentReference =
      String(
        appointment.paymentReference || ""
      ).trim();

    if (!paymentReference) {
      throw new Error(
        "The patient has not submitted a payment reference."
      );
    }

    console.log(
      "PATIENT PAYMENT REFERENCE FOUND:",
      paymentReference
    );

    // ==================================================
    // 7. UPDATE PAYMENT STATUS
    // ==================================================
    // Preserve the patient's submitted reference.
    //
    // The admin only verifies the payment.
    // The admin does NOT enter or replace the reference.

    const updatedAppointment =
      await databases.updateDocument(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        appointmentId,
        {
          paymentStatus: "Paid",

          paymentReference:
            paymentReference,
        }
      );

    console.log(
      "PAYMENT VERIFIED:",
      updatedAppointment
    );

      await logStaffActivity({
      action: "VERIFY_PAYMENT",
      description: "Teleconsultation payment verified.",
      targetId: appointmentId,
      targetType: "appointment",
    });
    // ==================================================
    // 8. CREATE NOTIFICATION
    // ==================================================

    await databases.createDocument(
      DATABASE_ID,
      NOTIFICATIONS_TABLE_ID,
      ID.unique(),
      {
        userId:
          appointment.patientId,

        appointmentId:
          appointment.$id,

        type:
          "teleconsultation_payment_verified",

        title:
          "Payment Verified",

        message:
          "Your teleconsultation payment has been verified. Clinic staff will now assign your consultation date, time, and Google Meet link.",

        isRead: false,
      }
    );

    console.log(
      "PAYMENT VERIFICATION NOTIFICATION CREATED"
    );

    console.log(
      "================================="
    );

    return {
      success: true,
      appointment:
        updatedAppointment,
    };

  } catch (error: any) {
    console.error(
      "================================="
    );

    console.error(
      "VERIFY TELECONSULTATION PAYMENT ERROR:",
      error
    );

    console.error(
      "================================="
    );

    throw new Error(
      error?.message ||
        "Failed to verify teleconsultation payment."
    );
  }
};

// ======================================================
// SCHEDULE TELECONSULTATION
// ======================================================

export const scheduleTeleconsultation = async ({
  appointmentId,
  consultationDate,
  consultationTime,
  meetingLink,
}: {
  appointmentId: string;
  consultationDate: string;
  consultationTime: string;
  meetingLink: string;
  isViewed: false,
}) => {
  try {
    console.log("=================================");
    console.log("SCHEDULE TELECONSULTATION");
    console.log(
      "APPOINTMENT ID:",
      appointmentId
    );

    const { databases } =
      createAdminClient();

    // 1. Admin only
    await requireDashboardAccess();

    // 2. Get appointment
    const appointment =
      await databases.getDocument(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        appointmentId
      ) as any;

    if (!appointment) {
      throw new Error(
        "Appointment not found."
      );
    }

    // 3. Must be teleconsultation
    if (
      appointment.service !==
      "Teleconsultation"
    ) {
      throw new Error(
        "This appointment is not a teleconsultation request."
      );
    }

    // 4. Must already be approved
    if (
      appointment.status !==
      "Approved"
    ) {
      throw new Error(
        "The teleconsultation must be approved before scheduling."
      );
    }

    // 5. Payment must be verified
    if (
      appointment.paymentStatus !==
      "Paid"
    ) {
      throw new Error(
        "Payment must be verified before scheduling the teleconsultation."
      );
    }

    // 6. Validate consultation date
    const trimmedDate =
      consultationDate.trim();

    if (!trimmedDate) {
      throw new Error(
        "Consultation date is required."
      );
    }

    // 7. Validate consultation time
    const trimmedTime =
      consultationTime.trim();

    if (!trimmedTime) {
      throw new Error(
        "Consultation time is required."
      );
    }

    // 8. Validate Google Meet link
    const trimmedMeetingLink =
      meetingLink.trim();

    if (!trimmedMeetingLink) {
      throw new Error(
        "Google Meet link is required."
      );
    }

    // 9. Basic Google Meet link validation
    if (
      !trimmedMeetingLink.startsWith(
        "https://meet.google.com/"
      )
    ) {
      throw new Error(
        "Please provide a valid Google Meet link."
      );
    }

    // 10. Update appointment
    const updatedAppointment =
      await databases.updateDocument(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        appointmentId,
        {
          status: "Scheduled",
          consultationDate:
            trimmedDate,
          consultationTime:
            trimmedTime,
          meetingLink:
            trimmedMeetingLink,
        }
      );

    console.log(
      "TELECONSULTATION SCHEDULED:",
      updatedAppointment
    );

    await logStaffActivity({
      action: "SCHEDULE_TELECONSULTATION",
      description: "Teleconsultation scheduled.",
      targetId: appointmentId,
      targetType: "appointment",
    });

    // 11. Notify patient
    await databases.createDocument(
      DATABASE_ID,
      NOTIFICATIONS_TABLE_ID,
      ID.unique(),
      {
        userId:
          appointment.patientId,
        appointmentId:
          appointment.$id,
        type:
          "teleconsultation_scheduled",
        title:
          "Teleconsultation Scheduled",
        message:
          `Your teleconsultation has been scheduled for ${trimmedDate} at ${trimmedTime}.

        Google Meet:
        ${trimmedMeetingLink}

        Please use this link to join your teleconsultation at the scheduled time.`,
        isRead: false,
      }
    );

    console.log(
      "TELECONSULTATION SCHEDULE NOTIFICATION CREATED"
    );

    console.log(
      "================================="
    );

    return {
      success: true,
      appointment:
        updatedAppointment,
    };

  } catch (error: any) {
    console.error(
      "================================="
    );

    console.error(
      "SCHEDULE TELECONSULTATION ERROR:",
      error
    );

    console.error(
      "================================="
    );

    throw new Error(
      error?.message ||
        "Failed to schedule teleconsultation."
    );
  }
};

// ======================================================
// UPDATE APPOINTMENT VISIBILITY
// ======================================================

export const updateAppointmentVisibility = async ({
  appointmentId,
  isRemoved,
}: {
  appointmentId: string;
  isRemoved: boolean;
  isViewed: false,
}) => {
  try {
    const { databases } = createAdminClient();

    // Only admin can remove/restore appointments
    await requireDashboardAccess();

    // Get appointment
    const appointment =
      await databases.getDocument(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        appointmentId
      );

    if (!appointment) {
      throw new Error(
        "Appointment not found."
      );
    }

    // Update ONLY the visibility flag
    const updatedAppointment =
      await databases.updateDocument(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        appointmentId,
        {
          isRemoved,
        }
      );

      await logStaffActivity({
        action: "UPDATE_APPOINTMENT_VISIBILITY",
        description: isRemoved
          ? "Appointment hidden from the dashboard."
          : "Appointment restored to the dashboard.",
        targetId: appointmentId,
        targetType: "appointment",
      });

    return {
      success: true,
      appointment: updatedAppointment,
    };

  } catch (error: any) {
    console.error(
      "UPDATE APPOINTMENT VISIBILITY ERROR:",
      error
    );

    throw new Error(
      error?.message ||
        "Failed to update appointment visibility."
    );
  }
};

// ======================================================
// SAVE PATIENT INFORMATION
// ======================================================

export const savePatientInformation = async ({
  // Personal Information
  firstName,
  middleName,
  lastName,
  suffix,
  phone,
  dateOfBirth,
  gender,
  civilStatus,
  nationality,
  address,

  // Emergency Contact
  emergencyContactName,
  emergencyContactRelationship,
  emergencyContactPhone,

  // Insurance
  insurance,

  // Medical History
  conditions,
  allergies,
  medications,
  previousHospitalization,
  familyMedicationHistory,
  additionalInformation,

  // Consent
  privacyConsent,
  healthInformationConsent,
  informationAccuracy,
}: {
  // Personal Information
  firstName: string;
  middleName: string;
  lastName: string;
  suffix: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  civilStatus: string;
  nationality: string;
  address: string;

  // Emergency Contact
  emergencyContactName: string;
  emergencyContactRelationship: string;
  emergencyContactPhone: string;

  // Insurance
  insurance: string;

  // Medical History
  conditions: string;
  allergies: string;
  medications: string;
  previousHospitalization: string;
  familyMedicationHistory: string;
  additionalInformation: string;

  // Consent
  privacyConsent: boolean;
  healthInformationConsent: boolean;
  informationAccuracy: boolean;
}) => {
  try {
    console.log("=================================");
    console.log("SAVE PATIENT INFORMATION");

    const {
      databases,
    } = createAdminClient();

    // ==========================================
    // GET CURRENT USER
    // ==========================================

    const user =
      await getCurrentUser();

    if (!user) {
      throw new Error(
        "You must be logged in."
      );
    }

    console.log(
      "CURRENT USER ID:",
      user.$id
    );

    // ==========================================
    // FIND EXISTING PROFILE
    // ==========================================

    const result =
      await databases.listDocuments(
        DATABASE_ID,
        PROFILE_INFO_TABLE_ID,
        [
          Query.equal(
            "userId",
            [user.$id]
          ),
        ]
      );

    console.log(
      "PATIENT PROFILE RESULTS:",
      result.documents
    );

    // ==========================================
    // PATIENT INFORMATION
    // ==========================================

    const patientInformation = {
      userId: user.$id,

      // Personal Information
      firstName,
      middleName,
      lastName,
      suffix,
      phone,
      dateOfBirth,
      gender,
      civilStatus,
      nationality,
      address,

      // Emergency Contact
      emergencyContactName,
      emergencyContactRelationship,
      emergencyContactPhone,

      // Insurance
      insurance,

      // Medical History
      conditions,
      allergies,
      medications,
      previousHospitalization,
      familyMedicationHistory,
      additionalInformation,

      // Consent
      privacyConsent,
      healthInformationConsent,
      informationAccuracy,

      // Record consent date
      consentDate: new Date().toISOString(),
    };

    let profile;

    // ==========================================
    // CREATE PROFILE
    // ==========================================

    if (result.documents.length === 0) {
      console.log(
        "NO PROFILE FOUND - CREATING PROFILE"
      );

      profile =
        await databases.createDocument(
          DATABASE_ID,
          PROFILE_INFO_TABLE_ID,
          ID.unique(),
          patientInformation
        );
    }

    // ==========================================
    // UPDATE EXISTING PROFILE
    // ==========================================

    else {
      const existingProfile =
        result.documents[0];

      console.log(
        "PROFILE FOUND - UPDATING PROFILE:",
        existingProfile.$id
      );

      profile =
        await databases.updateDocument(
          DATABASE_ID,
          PROFILE_INFO_TABLE_ID,
          existingProfile.$id,
          patientInformation
        );
    }

    console.log(
      "PATIENT INFORMATION SAVED SUCCESSFULLY"
    );

    console.log(
      "FINAL PROFILE:",
      profile
    );

    console.log(
      "================================="
    );

    return {
      success: true,
      profile,
    };

  } catch (error: any) {
    console.error(
      "================================="
    );

    console.error(
      "SAVE PATIENT INFORMATION ERROR:",
      error
    );

    console.error(
      "================================="
    );

    throw new Error(
      error?.message ||
        "Failed to save patient information."
    );
  }
};

// ======================================================
// SAVE ADDITIONAL PATIENT
// ======================================================

export const saveAdditionalPatient = async ({
  firstName,
  middleName,
  lastName,
  suffix,
  dateOfBirth,
  gender,
  civilStatus,
  nationality,
  phone,
  address,
  relationshipToAccount,

  emergencyContactName,
  emergencyContactRelationship,
  emergencyContactPhone,

  insurance,

  conditions,
  allergies,
  medications,
  previousHospitalization,
  familyMedicationHistory,
  additionalInformation,

  privacyConsent,
  healthInformationConsent,
  informationAccuracy,
}: {
  firstName: string;
  middleName: string;
  lastName: string;
  suffix: string;
  dateOfBirth: string;
  gender: string;
  civilStatus: string;
  nationality: string;
  phone: string;
  address: string;
  relationshipToAccount: string;

  emergencyContactName: string;
  emergencyContactRelationship: string;
  emergencyContactPhone: string;

  insurance: string;

  conditions: string;
  allergies: string;
  medications: string;
  previousHospitalization: string;
  familyMedicationHistory: string;
  additionalInformation: string;

  privacyConsent: boolean;
  healthInformationConsent: boolean;
  informationAccuracy: boolean;
}) => {
  try {
    const { databases } = createAdminClient();

    const user = await getCurrentUser();

    if (!user) {
      throw new Error("You must be logged in.");
    }

    const patient = await databases.createDocument(
      DATABASE_ID,
      PATIENTS_TABLE_ID,
      ID.unique(),
      {
        // ACCOUNT AND RELATIONSHIP
        accountId: user.$id,
        relationshipToAccount,

        // PERSONAL INFORMATION
        firstName,
        middleName,
        lastName,
        suffix,
        dateOfBirth,
        sex: gender,
        civilStatus,
        nationality,
        contactNumber: phone,
        address,

        // EMERGENCY CONTACT
        emergencyContactName,
        emergencyContactRelationship,
        emergencyContactPhone,

        // INSURANCE
        insurance,

        // MEDICAL HISTORY
        conditions,
        allergies,
        medications,
        previousHospitalization,
        familyMedicationHistory,
        additionalInformation,

        // CONSENT
        privacyConsent,
        healthInformationConsent,
        informationAccuracy,
        consentDate: new Date().toISOString(),
      }
    );

    console.log("ADDITIONAL PATIENT CREATED:", patient.$id);

    return {
      success: true,
      patient,
    };
  } catch (error: any) {
    console.error("SAVE ADDITIONAL PATIENT ERROR:", error);

    throw new Error(
      error?.message ||
        "Failed to save additional patient information."
    );
  }
};


// ======================================================
// GET PRE-DIAGNOSIS HISTORY
// ======================================================

export const getPredictionHistory = async () => {
  try {
    console.log(
      "================================="
    );

    console.log(
      "GET PRE-DIAGNOSIS HISTORY"
    );

    const {
      databases,
    } = createAdminClient();

    // ==========================================
    // GET CURRENT USER
    // ==========================================

    const user =
      await getCurrentUser();

    if (!user) {
      throw new Error(
        "You must be logged in."
      );
    }

    console.log(
      "CURRENT USER ID:",
      user.$id
    );

    // ==========================================
    // GET USER'S PREDICTION HISTORY
    // ==========================================

    const result =
      await databases.listDocuments(
        DATABASE_ID,
        PREDICTION_HISTORY_TABLE_ID,
        [
          Query.equal(
            "userId",
            [user.$id]
          ),
          Query.orderDesc(
            "$createdAt"
          ),
        ]
      );

    console.log(
      "PREDICTION HISTORY:",
      result.documents
    );

    console.log(
      "================================="
    );

    return result.documents;

  } catch (error: any) {
    console.error(
      "================================="
    );

    console.error(
      "GET PREDICTION HISTORY ERROR:",
      error
    );

    console.error(
      "================================="
    );

    throw new Error(
      error?.message ||
        "Failed to load pre-diagnosis history."
    );
  }
};

type SavePredictionResultResponse =
  | {
      success: true;
      resultId: string;
    }
  | {
      success: false;
      requiresLogin: true;
      message: string;
    };

export const savePredictionResult = async ({
  prediction,
  confidence,
  status,
  triageLevel,
  redFlag,
  respiratorySymptoms,
  symptoms,
  redFlagMatches,
  message,
  probabilities,
}: {
  prediction: string | null;
  confidence: number;
  status: string;
  triageLevel: string;
  redFlag: boolean;
  respiratorySymptoms: boolean;
  symptoms: string;
  redFlagMatches: string[];
  message: string;
  probabilities: Record<string, number>;
}): Promise<SavePredictionResultResponse> => {
  const user = await getCurrentUser();

  if (!user) {
    return {
      success: false,
      requiresLogin: true,
      message: "Please log in to save your assessment.",
    };
  }

  if (
    !Number.isFinite(confidence) ||
    confidence < 0 ||
    confidence > 100
  ) {
    throw new Error("Invalid assessment score.");
  }

  try {
    const { databases } = createAdminClient();

    const savedResult = await databases.createDocument(
      DATABASE_ID,
      PREDICTION_HISTORY_TABLE_ID,
      ID.unique(),
      {
        userId: user.$id,
        prediction: prediction || "",
        confidence,
        status,
        triageLevel,
        redFlag,
        respiratorySymptoms,
        symptoms,
        redFlagMatches: JSON.stringify(redFlagMatches || []),
        message,
        probabilities: JSON.stringify(probabilities || {}),
      }
    );

    return {
      success: true,
      resultId: savedResult.$id,
    };
  } catch (error: any) {
    console.error("SAVE PREDICTION RESULT ERROR:", error);
    throw new Error(
      error?.message || "Failed to save assessment."
    );
  }
};

// ======================================================
// DELETE PRE-DIAGNOSIS HISTORY
// ======================================================

export const deletePredictionHistory = async (
  documentId: string
) => {
  try {
    console.log(
      "================================="
    );

    console.log(
      "DELETE PRE-DIAGNOSIS HISTORY"
    );

    const {
      databases,
    } = createAdminClient();

    // ==========================================
    // GET CURRENT USER
    // ==========================================

    const user =
      await getCurrentUser();

    if (!user) {
      throw new Error(
        "You must be logged in."
      );
    }

    console.log(
      "CURRENT USER ID:",
      user.$id
    );

    // ==========================================
    // GET THE PREDICTION DOCUMENT
    // ==========================================

    const prediction =
      await databases.getDocument(
        DATABASE_ID,
        PREDICTION_HISTORY_TABLE_ID,
        documentId
      );

    // ==========================================
    // VERIFY OWNERSHIP
    // ==========================================

    if (
      (prediction as any). userId !== user.$id
    ) {
      throw new Error(
        "You are not authorized to delete this pre-diagnosis history."
      );
    }

    // ==========================================
    // DELETE DOCUMENT
    // ==========================================

    await databases.deleteDocument(
      DATABASE_ID,
      PREDICTION_HISTORY_TABLE_ID,
      documentId
    );

    console.log(
      "PRE-DIAGNOSIS HISTORY DELETED:",
      documentId
    );

    console.log(
      "================================="
    );

    return {
      success: true,
    };

  } catch (error: any) {
    console.error(
      "================================="
    );

    console.error(
      "DELETE PRE-DIAGNOSIS HISTORY ERROR:",
      error
    );

    console.error(
      "================================="
    );

    throw new Error(
      error?.message ||
        "Failed to delete pre-diagnosis history."
    );
  }
};


/**
 * SAVE DOCTOR'S FINDINGS
 * Only an authenticated admin can save findings.
 */
export const saveDoctorFindings = async ({
  appointmentId,
  finalFindings,
  treatment,
  recommendations,
}: {
  appointmentId: string;
  finalFindings: string;
  treatment: string;
  recommendations: string;
  isViewed: false,
}) => {
  try {
    // 1. Verify that the current user is an admin.
    
    // Only authenticated Doctors can save findings.
    const { profile } = await requireDashboardAccess();

    if (profile.role !== "doctor") {
      throw new Error(
        "FORBIDDEN: Only Doctors can save clinical findings."
      );
    }


    const { databases } = createAdminClient();

    // 2. Validate the appointment ID.
    const id = appointmentId.trim();

    if (!id) {
      throw new Error("Appointment ID is required.");
    }

    // 3. Validate and trim the doctor's findings.
    const findings = finalFindings.trim();
    const prescribedTreatment = treatment.trim();
    const advice = recommendations.trim();

    if (!findings) {
      throw new Error("Final findings are required.");
    }

    // 4. Make sure the appointment exists.
    const appointment = await databases.getDocument(
      DATABASE_ID,
      APPOINTMENT_TABLE_ID,
      id
    );

    if (!appointment) {
      throw new Error("Appointment not found.");
    }

  
    // 5. Save the findings to the existing appointment.
    const updatedAppointment =
      await databases.updateDocument(
        DATABASE_ID,
        APPOINTMENT_TABLE_ID,
        id,
        {
          finalFindings: findings,
          treatment: prescribedTreatment,
          recommendations: advice,
        }
      );

      await logStaffActivity({
        action: "SAVE_DOCTOR_FINDINGS",
        description: "Doctor saved clinical findings.",
        targetId: id,
        targetType: "appointment",
      });

    // Return explicitly typed fields instead of the
    // generic Appwrite Document object.
    return {
      success: true,
      appointment: {
        $id: updatedAppointment.$id,
        finalFindings: findings,
        treatment: prescribedTreatment,
        recommendations: advice,
      },
      message: "Doctor's findings saved successfully.",
    };

  } catch (error: any) {
    console.error("SAVE DOCTOR'S FINDINGS ERROR:", error);

    throw new Error(
      error?.message ||
        "Failed to save doctor's findings."
    );
  }
};

// ======================================================
// REQUEST PASSWORD RECOVERY
// ======================================================

export const requestPasswordRecovery = async ({
  email,
}: {
  email: string;
}) => {
  try {
    const { account } = createAdminClient();

    const appUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!appUrl) {
      throw new Error("Application URL is not configured.");
    }

    const redirectUrl = new URL(
      "/reset-password",
      appUrl
    ).toString();

    await account.createRecovery(
      email.trim().toLowerCase(),
      redirectUrl
    );

    return {
      success: true,
    };
  } catch (error: any) {
    console.error("PASSWORD RECOVERY REQUEST ERROR:", error);

    // Avoid revealing whether an email is registered.
    // Return the same success response for unknown accounts.
    if (error?.code === 404) {
      return {
        success: true,
      };
    }

    throw new Error(
      error?.message ||
        "Unable to send the password recovery email."
    );
  }
};

// ======================================================
// RESET ACCOUNT PASSWORD
// ======================================================

export const resetAccountPassword = async ({
  userId,
  secret,
  password,
  passwordAgain,
}: {
  userId: string;
  secret: string;
  password: string;
  passwordAgain: string;
}) => {
  try {
    if (!userId || !secret) {
      throw new Error(
        "The password recovery link is invalid or incomplete."
      );
    }

    if (password.length < 8) {
      throw new Error(
        "Password must contain at least 8 characters."
      );
    }

    if (password !== passwordAgain) {
      throw new Error("Passwords do not match.");
    }

    const { account } = createAdminClient();

    await account.updateRecovery(
      userId,
      secret,
      password,
    );

    return {
      success: true,
    };
  } catch (error: any) {
    console.error("PASSWORD RESET ERROR:", error);

    throw new Error(
      error?.message ||
        "Unable to reset your password. The recovery link may have expired."
    );
  }
};

