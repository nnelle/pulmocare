"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import PatientTopbar from "./PatientTopbar";

import {
  logoutAccount,
  updatePatientProfile,
  getPredictionHistory,
  deletePredictionHistory,
  getAppointmentHistory,
} from "@/lib/actions/auth.actions";

import en from "@/lib/i18n/en";
import tl from "@/lib/i18n/tl";
import ceb from "@/lib/i18n/ceb";
import Navbar from "./navbar";
import Footer from "./Footer";

type Language = "en" | "tl" | "ceb";

const translations = {
  en,
  tl,
  ceb,
};

type Profile = {
  $id?: string;
  $createdAt?: string;
  $updatedAt?: string;

  userId?: string;

  phone?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  address?: string | null;
};

type AppointmentHistory = {
  $id: string;
  $createdAt: string;

  patientId?: string;

  service?: string | null;
  appointmentDate?: string | null;
  reason?: string | null;
  prediagnosisResultId?: string | null;
  status?: string | null;

    // Doctor's findings saved in Appwrite
  finalFindings?: string | null;
  treatment?: string | null;
  recommendations?: string | null;
};

type ProfileContentProps = {
  user: {
    $id?: string;
    name?: string;
    email?: string;
  };

  profile: Profile | null;
};

type PredictionHistory = {
  $id: string;
  $createdAt: string;

  prediction?: string | null;
  confidence?: number | null;

  status?: string | null;

  triageLevel?: string | null;

  redFlag?: boolean;
  respiratorySymptoms?: boolean;

  symptoms?: string | null;

  redFlagMatches?: string | null;

  message?: string | null;

  probabilities?: string | null;
};

const ProfileContent = ({
  user,
  profile,
}: ProfileContentProps) => {
  const router = useRouter();

  const [language, setLanguage] =
    useState<Language>("en");

  const [isSaving, setIsSaving] =
    useState(false);

  const [isEditing, setIsEditing] =
    useState(false);

  const [
    predictionHistory,
    setPredictionHistory,
  ] = useState<PredictionHistory[]>([]);

  const [
    appointmentHistory,
    setAppointmentHistory,
  ] = useState<AppointmentHistory[]>([]);

  const [
    isLoadingAppointments,
    setIsLoadingAppointments,
  ] = useState(true);

  const [
    isLoadingHistory,
    setIsLoadingHistory,
  ] = useState(true);

  // =====================================================
  // PERSONAL INFORMATION
  // =====================================================

  const [phone, setPhone] = useState(
    profile?.phone || ""
  );

  const [dateOfBirth, setDateOfBirth] =
    useState(
      profile?.dateOfBirth || ""
    );

  const [gender, setGender] = useState(
    profile?.gender || ""
  );

  const [address, setAddress] = useState(
    profile?.address || ""
  );

  // =====================================================
  // LOAD SAVED LANGUAGE
  // =====================================================

  useEffect(() => {
    const savedLanguage =
      Cookies.get(
        "pulmocare-language"
      ) as Language;

    if (
      savedLanguage === "en" ||
      savedLanguage === "tl" ||
      savedLanguage === "ceb"
    ) {
      setLanguage(savedLanguage);
    }
  }, []);

  // =====================================================
  // LISTEN FOR LANGUAGE CHANGES
  // =====================================================

  useEffect(() => {
    const handleLanguageChange = () => {
      const savedLanguage =
        Cookies.get(
          "pulmocare-language"
        ) as Language;

      if (
        savedLanguage === "en" ||
        savedLanguage === "tl" ||
        savedLanguage === "ceb"
      ) {
        setLanguage(savedLanguage);
      }
    };

    window.addEventListener(
      "pulmocare-language-change",
      handleLanguageChange
    );

    return () => {
      window.removeEventListener(
        "pulmocare-language-change",
        handleLanguageChange
      );
    };
  }, []);

  // =====================================================
  // LOAD PRE-DIAGNOSIS HISTORY
  // =====================================================

  useEffect(() => {
    const loadPredictionHistory = async () => {
      try {
        setIsLoadingHistory(true);

        const history =
          await getPredictionHistory();

        setPredictionHistory(
          history as unknown as PredictionHistory[]
        );
      } catch (error) {
        console.error(
          "Failed to load pre-diagnosis history:",
          error
        );

        setPredictionHistory([]);
      } finally {
        setIsLoadingHistory(false);
      }
    };

    loadPredictionHistory();
  }, []);

  const t = translations[language];

  // =====================================================
  // LOAD APPOINTMENT HISTORY
  // =====================================================

  useEffect(() => {
    const loadAppointmentHistory = async () => {
      try {
        setIsLoadingAppointments(true);

        const history =
          await getAppointmentHistory();

        setAppointmentHistory(
          history as unknown as AppointmentHistory[]
        );
      } catch (error) {
        console.error(
          "Failed to load appointment history:",
          error
        );

        setAppointmentHistory([]);
      } finally {
        setIsLoadingAppointments(false);
      }
    };

    loadAppointmentHistory();
  }, []);

  // =====================================================
  // LOGOUT
  // =====================================================

  const logoutAction = async () => {
    try {
      await logoutAccount();

      router.replace("/login");

      router.refresh();
    } catch (error) {
      console.error(
        "Logout error:",
        error
      );
    }
  };

  // =====================================================
  // SAVE PROFILE
  // =====================================================

  const handleSave = async () => {
    try {
      setIsSaving(true);

      console.log(
        "================================="
      );

      console.log(
        "SAVE PROFILE"
      );

      console.log(
        "PROFILE DATA:",
        {
          phone,
          dateOfBirth,
          gender,
          address,
        }
      );

      // ==========================================
      // SAVE PROFILE TO APPWRITE
      // ==========================================

      const result =
        await updatePatientProfile({
          phone,
          dateOfBirth,
          gender,
          address,
        });

      console.log(
        "PROFILE SAVE RESULT:",
        result
      );

      // ==========================================
      // UPDATE UI
      // ==========================================

      setIsEditing(false);

      alert(
        "Profile saved successfully."
      );

      console.log(
        "================================="
      );
    } catch (error: any) {
      console.error(
        "================================="
      );

      console.error(
        "Save profile error:",
        error
      );

      console.error(
        "================================="
      );

      alert(
        error?.message ||
          "Failed to save profile."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // =====================================================
  // CANCEL EDIT
  // =====================================================

  const handleCancel = () => {
    setPhone(
      profile?.phone || ""
    );

    setDateOfBirth(
      profile?.dateOfBirth || ""
    );

    setGender(
      profile?.gender || ""
    );

    setAddress(
      profile?.address || ""
    );

    setIsEditing(false);
  };

  // =====================================================
  // DELETE PRE-DIAGNOSIS HISTORY
  // =====================================================

  const handleDeleteHistory = async (
    documentId: string
  ) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this pre-diagnosis history?"
      );

    if (!confirmed) {
      return;
    }

    try {
      await deletePredictionHistory(
        documentId
      );

      setPredictionHistory((prev) =>
        prev.filter(
          (item) =>
            item.$id !== documentId
        )
      );
    } catch (error: any) {
      console.error(
        "Delete history error:",
        error
      );

      alert(
        error?.message ||
          "Failed to delete pre-diagnosis history."
      );
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (
  <div className="pulmocare-background">
  <Navbar />

  <main className="flex min-h-screen flex-col md:pl-31 md:pr-31">  
    <PatientTopbar user={user} />

      <section className="relative mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">

        <div
          className="
            pointer-events-none
            absolute
            -right-20
            top-72
            h-72
            w-72
            rounded-full
            bg-red-500/5
            blur-3xl
          "
        />

        <div
          className="
            pointer-events-none
            absolute
            -left-20
            top-[42rem]
            h-72
            w-72
            rounded-full
            bg-yellow-400/5
            blur-3xl
          "
        />

        {/* =====================================================
            HEADER
        ===================================================== */}

       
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
              -bottom-24
              left-1/3
              h-48
              w-48
              rounded-full
              bg-yellow-400/10
              blur-3xl
            "
          />

          <div
            className="
              relative
              flex
              flex-col
              gap-6
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                {t.profile}
              </h1>

             <br></br>
            </div>


           
          </div>
        

        {/* =====================================================
            PROFILE + RIGHT SIDE
        ===================================================== */}

        <div className="grid gap-6 lg:grid-cols-3">

          {/* ===================================================
              PROFILE
          =================================================== */}

          <section
            className="
              rounded-3xl
              border
              border-gray-200
              bg-white/90
              p-6
              shadow-sm
              transition
              duration-300
              hover:shadow-md
              dark:border-dark-500
              dark:bg-dark-400
            "
          >

            {/* USER INFORMATION */}

            <div className="text-center">

      

              <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
                {user.name || "—"}
              </h2>

              <p className="mt-1 break-all text-sm text-gray-500 dark:text-gray-400">
                {user.email || "—"}
              </p>

            </div>

            {/* PERSONAL INFORMATION */}

            <div
              className="
                mt-8
                border-t
                border-gray-200
                pt-6
                text-center
                dark:border-dark-500
              "
            >

              <h2 className="mb-5 text-lg font-bold text-gray-900 dark:text-white">
                Personal Information
              </h2>

              <div className="space-y-5">

                {/* PHONE */}

                <div>

                  <label className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                    Phone
                  </label>

                  {isEditing ? (
                    <input
                      value={phone}
                      onChange={(e) =>
                        setPhone(
                          e.target.value
                        )
                      }
                      placeholder="Enter phone number"
                      className="
                        mt-1.5
                        w-full
                        rounded-lg
                        border
                        border-gray-300
                        bg-white
                        px-3
                        py-2.5
                        text-sm
                        text-gray-900
                        outline-none
                        focus:border-red-500
                        focus:ring-2
                        focus:ring-red-500/10
                        dark:border-dark-500
                        dark:bg-dark-500
                        dark:text-white
                      "
                    />
                  ) : (
                    <p className="mt-1.5 text-sm font-medium text-gray-900 dark:text-white">
                      {phone || "—"}
                    </p>
                  )}

                </div>

                {/* DATE OF BIRTH */}

                <div>

                  <label className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                    Date of Birth
                  </label>

                  {isEditing ? (
                    <input
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) =>
                        setDateOfBirth(
                          e.target.value
                        )
                      }
                      className="
                        mt-1.5
                        w-full
                        rounded-lg
                        border
                        border-gray-300
                        bg-white
                        px-3
                        py-2.5
                        text-sm
                        text-gray-900
                        outline-none
                        focus:border-red-500
                        focus:ring-2
                        focus:ring-red-500/10
                        dark:border-dark-500
                        dark:bg-dark-500
                        dark:text-white
                      "
                    />
                  ) : (
                    <p className="mt-1.5 text-sm font-medium text-gray-900 dark:text-white">
                      {dateOfBirth || "—"}
                    </p>
                  )}

                </div>

                {/* GENDER */}

                <div>

                  <label className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                    Gender
                  </label>

                  {isEditing ? (
                    <select
                      value={gender}
                      onChange={(e) =>
                        setGender(
                          e.target.value
                        )
                      }
                      className="
                        mt-1.5
                        w-full
                        rounded-lg
                        border
                        border-gray-300
                        bg-white
                        px-3
                        py-2.5
                        text-sm
                        text-gray-900
                        outline-none
                        focus:border-red-500
                        focus:ring-2
                        focus:ring-red-500/10
                        dark:border-dark-500
                        dark:bg-dark-500
                        dark:text-white
                      "
                    >
                      <option value="">
                        Select gender
                      </option>

                      <option value="Male">
                        Male
                      </option>

                      <option value="Female">
                        Female
                      </option>

                      <option value="Other">
                        Other
                      </option>
                    </select>
                  ) : (
                    <p className="mt-1.5 text-sm font-medium text-gray-900 dark:text-white">
                      {gender || "—"}
                    </p>
                  )}

                </div>

                {/* ADDRESS */}

                <div>

                  <label className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                    Address
                  </label>

                  {isEditing ? (
                    <textarea
                      value={address}
                      onChange={(e) =>
                        setAddress(
                          e.target.value
                        )
                      }
                      placeholder="Enter your address"
                      rows={3}
                      className="
                        mt-1.5
                        w-full
                        resize-none
                        rounded-lg
                        border
                        border-gray-300
                        bg-white
                        px-3
                        py-2.5
                        text-sm
                        text-gray-900
                        outline-none
                        focus:border-red-500
                        focus:ring-2
                        focus:ring-red-500/10
                        dark:border-dark-500
                        dark:bg-dark-500
                        dark:text-white
                      "
                    />
                  ) : (
                    <p className="mt-1.5 whitespace-pre-line text-sm font-medium text-gray-900 dark:text-white">
                      {address || "—"}
                    </p>
                  )}

                </div>

              </div>
            </div>

            {/* EDIT / SAVE */}

            <div className="mt-6">

              {!isEditing ? (
                <button
                  type="button"
                  onClick={() =>
                    setIsEditing(true)
                  }
                  className="
                    w-full
                    rounded-xl
                    bg-gradient-to-r
                    from-red-600
                    to-red-500
                    px-5
                    py-3
                    text-sm
                    font-medium
                    text-white
                    transition
                    hover:from-red-700
                    hover:to-red-600
                  "
                >
                  Edit Profile
                </button>
              ) : (
                <div className="flex gap-3">

                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={isSaving}
                    className="
                      flex-1
                      rounded-xl
                      border
                      border-gray-200
                      bg-yellow-100
                      px-5
                      py-3
                      text-sm
                      font-semibold
                      text-gray-700
                      shadow-sm
                      transition
                      duration-200
                      hover:-translate-y-0.5
                      hover:border-red-200
                      hover:bg-red-50
                      hover:text-red-700
                      hover:shadow-md
                      disabled:opacity-50
                      dark:border-dark-500
                      dark:bg-dark-400
                      dark:text-white
                      dark:hover:border-red-500/40
                      dark:hover:bg-red-500/10
                      dark:hover:text-red-300
                    "
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="
                      flex-1
                      rounded-xl
                      bg-gradient-to-r
                      from-red-600
                      to-red-500
                      px-5
                      py-3
                      text-sm
                      font-semibold
                      text-white
                      shadow-md
                      shadow-red-500/15
                      transition
                      duration-200
                      hover:-translate-y-0.5
                      hover:from-red-700
                      hover:to-red-600
                      hover:shadow-lg
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >
                    {isSaving
                      ? "Saving..."
                      : "Save"}
                  </button>

                </div>
              )}

            </div>

          </section>

          {/* ===================================================
              RIGHT SIDE
          =================================================== */}

          <div className="space-y-6 lg:col-span-2">

            {/* =================================================
                APPOINTMENT HISTORY
            ================================================= */}

            <section
              className="
                rounded-3xl
                border
                border-gray-200
                bg-white/90
                p-6
                shadow-sm
                transition
                duration-300
                hover:shadow-md
                dark:border-dark-500
                dark:bg-dark-400
              "
            >

              <h2 className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
                {t.appointmentHistory}
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {t.appointmentHistoryDescription}
              </p>

              {/* APPOINTMENT LIST */}

              <div
                className="
                  mt-5
                  h-[150px]
                  space-y-4
                  overflow-y-auto
                  pr-2
                "
              >

                {/* LOADING */}

                {isLoadingAppointments ? (
                  <div
                    className="
                      rounded-xl
                      border
                      border-gray-200
                      bg-white/60
                      p-6
                      text-center
                      dark:border-dark-500
                      dark:bg-dark-400
                    "
                  >
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Loading appointment history...
                    </p>
                  </div>
                ) : appointmentHistory.length === 0 ? (

                  /* NO APPOINTMENTS */

                  <div
                    className="
                      rounded-xl
                      border
                      border-dashed
                      border-gray-300
                      bg-white/60
                      p-6
                      text-center
                      dark:border-dark-500
                      dark:bg-dark-400
                    "
                  >
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {t.noAppointmentHistory}
                    </p>
                  </div>

                ) : (

                  /* APPOINTMENTS */

                  appointmentHistory.map(
                    (appointment) => {

                      const status =
                        appointment.status ||
                        "Pending";

                      const formattedDate =
                        appointment.appointmentDate
                          ? new Date(
                              appointment.appointmentDate
                            ).toLocaleString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "numeric",
                                minute: "2-digit",
                              }
                            )
                          : "—";

                      return (
                        <div
                          key={appointment.$id}
                          className="
                            rounded-2xl
                            border
                            border-gray-200
                            bg-gradient-to-br
                            from-red-50/70
                            via-white
                            to-yellow-50/70
                            p-5
                            shadow-sm
                            transition
                            duration-300
                            hover:-translate-y-0.5
                            hover:shadow-md
                            dark:border-dark-500
                            dark:bg-dark-400
                            dark:bg-none
                          "
                        >

                          {/* 4 COLUMN LAYOUT */}

                          <div
                            className="
                              grid
                              grid-cols-1
                              gap-x-8
                              gap-y-5
                              sm:grid-cols-2
                              lg:grid-cols-[1fr_1fr_1fr_8px]
                            "
                          >

                            {/* SERVICE */}

                            <div>
                              <p
                                className="
                                  text-xs
                                  font-medium
                                  uppercase
                                  tracking-wide
                                  text-gray-500
                                  dark:text-gray-400
                                "
                              >
                                Service
                              </p>

                              <h3
                                className="
                                  mt-1
                                  text-lg
                                  font-bold
                                  text-gray-900
                                  dark:text-white
                                "
                              >
                                {appointment.service ||
                                  "—"}
                              </h3>
                            </div>

                            {/* APPOINTMENT DATE */}

                            <div>
                              <p
                                className="
                                  text-xs
                                  font-medium
                                  uppercase
                                  tracking-wide
                                  text-gray-500
                                  dark:text-gray-400
                                "
                              >
                                Appointment Date
                              </p>

                              <p
                                className="
                                  mt-1
                                  text-sm
                                  font-semibold
                                  text-gray-900
                                  dark:text-white
                                "
                              >
                                {formattedDate}
                              </p>
                            </div>

                            {/* STATUS */}

                            <div>
                              <p
                                className="
                                  text-xs
                                  font-medium
                                  uppercase
                                  tracking-wide
                                  text-gray-500
                                  dark:text-gray-400
                                "
                              >
                                Status
                              </p>

                              <span
                                className={`
                                  mt-1
                                  inline-flex
                                  w-fit
                                  rounded-full
                                  px-3
                                  py-1
                                  text-xs
                                  font-semibold
                                  ${
                                    status.toLowerCase() ===
                                    "approved"
                                      ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300"
                                      : status.toLowerCase() ===
                                        "disapproved"
                                      ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
                                      : "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-300"
                                  }
                                `}
                              >
                                {status}
                              </span>
                            </div>

                            {/* DELETE */}

                            <div
                              className="
                                flex
                                items-center
                                justify-end
                              "
                            >
                              <button
                                type="button"
                                className="
                                  rounded-lg
                                  p-2
                                  text-red-500
                                  transition
                                  hover:bg-red-100
                                  hover:text-red-700
                                  dark:text-red-400
                                  dark:hover:bg-red-500/20
                                  dark:hover:text-red-300
                                "
                                title="Delete appointment"
                                onClick={() => {
                                  const confirmed =
                                    window.confirm(
                                      "Are you sure you want to remove this appointment from your history?"
                                    );

                                  if (!confirmed) {
                                    return;
                                  }

                                  setAppointmentHistory(
                                    (prev) =>
                                      prev.filter(
                                        (item) =>
                                          item.$id !==
                                          appointment.$id
                                      )
                                  );
                                }}
                              >
                                ❌
                              </button>
                            </div>

                            {/* REASON */}

                            <div>
                              <p
                                className="
                                  text-xs
                                  font-medium
                                  uppercase
                                  tracking-wide
                                  text-gray-500
                                  dark:text-gray-400
                                "
                              >
                                Reason
                              </p>

                              <p
                                className="
                                  mt-1
                                  text-sm
                                  leading-6
                                  text-gray-700
                                  dark:text-gray-300
                                "
                              >
                                {appointment.reason ||
                                  "—"}
                              </p>
                            </div>

                            {/* PRE-DIAGNOSIS */}

                            <div>
                              <p
                                className="
                                  text-xs
                                  font-medium
                                  uppercase
                                  tracking-wide
                                  text-gray-500
                                  dark:text-gray-400
                                "
                              >
                                Pre-diagnosis
                              </p>

                              <p
                                className="
                                  mt-1
                                  text-sm
                                  font-medium
                                  text-gray-900
                                  dark:text-white
                                "
                              >
                                {appointment.prediagnosisResultId
                                  ? "Associated pre-diagnosis result"
                                  : "—"}
                              </p>
                            </div>

                          </div>
                        </div>
                      );
                    }
                  )
                )}

              </div>

            </section>

            {/* =================================================
                PRE-DIAGNOSIS HISTORY
            ================================================= */}

            <section
              className="
                rounded-3xl
                border
                border-gray-200
                bg-white/90
                p-6
                shadow-sm
                transition
                duration-300
                hover:shadow-md
                dark:border-dark-500
                dark:bg-dark-400
              "
            >

              <h2 className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
                {t.preDiagnosisHistory}
              </h2>

              {/* HISTORY LIST */}

              <div
                className="
                  mt-5
                  max-h-[150px]
                  space-y-4
                  overflow-y-auto
                  pr-2
                "
              >

                {/* LOADING */}

                {isLoadingHistory ? (
                  <div
                    className="
                      rounded-xl
                      border
                      border-gray-200
                      bg-white/60
                      p-6
                      text-center
                      dark:border-dark-500
                      dark:bg-dark-400
                    "
                  >
                    <p className="text-gray-500 dark:text-gray-400">
                      Loading pre-diagnosis history...
                    </p>
                  </div>
                ) : predictionHistory.length === 0 ? (

                  /* NO HISTORY */

                  <div
                    className="
                      rounded-xl
                      border
                      border-dashed
                      border-gray-300
                      bg-white/60
                      p-6
                      text-center
                      dark:border-dark-500
                      dark:bg-dark-400
                    "
                  >
                    <p className="text-gray-500 dark:text-gray-400">
                      {t.noPreDiagnosisHistory}
                    </p>
                  </div>

                ) : (

                  /* HISTORY RESULTS */

                  predictionHistory.map(
                    (item) => (
                      <div
                        key={item.$id}
                        className="
                          rounded-2xl
                          border
                          border-gray-200
                          bg-gradient-to-br
                          from-red-50/70
                          via-white
                          to-yellow-50/70
                          p-5
                          shadow-sm
                          transition
                          duration-300
                          hover:-translate-y-0.5
                          hover:shadow-md
                          dark:border-dark-500
                          dark:bg-dark-400
                          dark:bg-none
                        "
                      >

                        {/* 4 COLUMN LAYOUT */}

                        <div
                          className="
                            grid
                            grid-cols-1
                            gap-x-8
                            gap-y-5
                            sm:grid-cols-2
                            lg:grid-cols-[1fr_1fr_1fr_8px]
                          "
                        >

                          {/* PRE-DIAGNOSIS */}

                          <div>
                            <p
                              className="
                                text-xs
                                font-medium
                                uppercase
                                tracking-wide
                                text-gray-500
                                dark:text-gray-400
                              "
                            >
                              Pre-Diagnosis
                            </p>

                            <h3
                              className="
                                mt-1
                                text-lg
                                font-bold
                                text-gray-900
                                dark:text-white
                              "
                            >
                              {item.prediction
                                ? item.prediction
                                    .replaceAll(
                                      "_",
                                      " "
                                    )
                                    .replace(
                                      /\b\w/g,
                                      (letter) =>
                                        letter.toUpperCase()
                                    )
                                : "No prediction"}
                            </h3>
                          </div>

                          {/* CONFIDENCE */}

                          <div>
                            <p
                              className="
                                text-xs
                                font-medium
                                uppercase
                                tracking-wide
                                text-gray-500
                                dark:text-gray-400
                              "
                            >
                              Confidence
                            </p>

                            <span
                              className="
                                mt-1
                                inline-flex
                                w-fit
                                rounded-full
                                bg-green-100
                                px-3
                                py-1
                                text-sm
                                font-semibold
                                text-green-700
                                dark:bg-green-500/20
                                dark:text-green-300
                              "
                            >
                              {item.confidence ?? 0}%
                            </span>
                          </div>

                          {/* STATUS */}

                          <div>
                            <p
                              className="
                                text-xs
                                font-medium
                                uppercase
                                tracking-wide
                                text-gray-500
                                dark:text-gray-400
                              "
                            >
                              Status
                            </p>

                            <p
                              className="
                                mt-1
                                text-sm
                                font-medium
                                text-gray-900
                                dark:text-white
                              "
                            >
                              {item.status || "—"}
                            </p>
                          </div>

                          {/* DELETE */}

                          <div className="flex items-center justify-end">

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteHistory(
                                  item.$id
                                )
                              }
                              className="
                                rounded-lg
                                p-2
                                text-red-500
                                transition
                                hover:bg-red-100
                                hover:text-red-700
                                dark:text-red-400
                                dark:hover:bg-red-500/20
                                dark:hover:text-red-300
                              "
                              title="Delete pre-diagnosis history"
                            >
                              ❌
                            </button>

                          </div>

                          {/* TRIAGE */}

                          <div>
                            <p
                              className="
                                text-xs
                                font-medium
                                uppercase
                                tracking-wide
                                text-gray-500
                                dark:text-gray-400
                              "
                            >
                              Triage
                            </p>

                            <p
                              className="
                                mt-1
                                text-sm
                                font-medium
                                text-gray-900
                                dark:text-white
                              "
                            >
                              {item.triageLevel || "—"}
                            </p>
                          </div>

                          {/* SYMPTOMS */}

                          <div>
                            <p
                              className="
                                text-xs
                                font-medium
                                uppercase
                                tracking-wide
                                text-gray-500
                                dark:text-gray-400
                              "
                            >
                              Symptoms
                            </p>

                            <p
                              className="
                                mt-1
                                text-sm
                                leading-6
                                text-gray-700
                                dark:text-gray-300
                              "
                            >
                              {item.symptoms || "—"}
                            </p>
                          </div>

                          {/* DATE */}

                          <div>
                            <p
                              className="
                                text-xs
                                font-medium
                                uppercase
                                tracking-wide
                                text-gray-500
                                dark:text-gray-400
                              "
                            >
                              Date
                            </p>

                            <p
                              className="
                                mt-1
                                text-sm
                                font-medium
                                text-gray-900
                                dark:text-white
                              "
                            >
                              {item.$createdAt
                                ? new Date(
                                    item.$createdAt
                                  ).toLocaleString()
                                : "—"}
                            </p>
                          </div>

                        </div>

                      </div>
                    )
                  )
                )}

              </div>

            </section>
            
          </div>

        </div>  
          
          {/* =================================================
              DOCTOR'S DIAGNOSIS RECORDS
          ================================================= */}

          <section className="mt-7 rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-sm dark:border-dark-500 dark:bg-dark-400">

            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Doctor&apos;s Diagnosis Records
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              View your doctor&apos;s clinical findings, treatment, and recommendations.
            </p>

            {/* FIXED HEIGHT SCROLLABLE CONTAINER */}
            <div className="mt-5 h-[420px] space-y-4 overflow-y-auto overscroll-contain pr-3">

              {isLoadingAppointments ? (
                <div className="rounded-xl border border-gray-200 p-6 text-center dark:border-dark-500">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Loading doctor&apos;s diagnosis records...
                  </p>
                </div>
              ) : (
                <>
                  {appointmentHistory.filter(
                    (appointment) =>
                      appointment.finalFindings?.trim() ||
                      appointment.treatment?.trim() ||
                      appointment.recommendations?.trim()
                  ).length === 0 ? (
                    <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 px-5 py-10 text-center dark:border-dark-500">
                      <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                        No Doctor&apos;s Diagnosis Records Yet
                      </h3>

                      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500 dark:text-gray-400">
                        Your doctor&apos;s clinical findings, treatment, and recommendations will appear here after they have been saved to your appointment record.
                      </p>
                    </div>
                  ) : (
                    appointmentHistory
                      .filter(
                        (appointment) =>
                          appointment.finalFindings?.trim() ||
                          appointment.treatment?.trim() ||
                          appointment.recommendations?.trim()
                      )
                      .map((appointment) => (
                        <article
                          key={appointment.$id}
                          className="rounded-2xl border border-gray-200 bg-white/80 p-5 shadow-sm dark:border-dark-500 dark:bg-dark-400 sm:p-6"
                        >
                          {/* RECORD HEADER */}
                          <div className="mb-5 flex flex-col gap-3 border-b border-gray-100 pb-4 dark:border-dark-500 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="text-xs font-medium uppercase tracking-wide text-red-600 dark:text-red-400">
                              Doctor&apos;s Diagnosis
                              </p>

                              <h3 className="mt-1 text-base font-bold text-gray-900 dark:text-white">
                                {appointment.service || "Medical Consultation"}
                              </h3>
                            </div>

                            <div className="text-sm text-gray-500 dark:text-gray-400 sm:text-right">
                              <p className="font-medium">
                                Consultation Date
                              </p>

                              <p>
                                {appointment.appointmentDate
                                  ? new Date(
                                      appointment.appointmentDate
                                    ).toLocaleString("en-PH", {
                                      timeZone: "Asia/Manila",
                                      year: "numeric",
                                      month: "long",
                                      day: "numeric",
                                      hour: "numeric",
                                      minute: "2-digit",
                                      hour12: true,
                                    })
                                  : new Date(
                                      appointment.$createdAt
                                    ).toLocaleDateString("en-PH", {
                                      timeZone: "Asia/Manila",
                                      year: "numeric",
                                      month: "long",
                                      day: "numeric",
                                    })}
                              </p>
                            </div>
                          </div>

                          {/* CLINICAL DETAILS */}
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                            {/* FINAL CLINICAL FINDINGS */}
                            {appointment.finalFindings?.trim() && (
                              <div className="min-w-0 rounded-xl border border-red-100 bg-red-50/70 p-4 dark:border-red-500/20 dark:bg-red-500/5">
                                <h4 className="text-sm font-semibold text-red-700 dark:text-red-400">
                                  Final Clinical Findings
                                </h4>

                                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700 dark:text-gray-300">
                                  {appointment.finalFindings}
                                </p>
                              </div>
                            )}

                            {/* TREATMENT */}
                            {appointment.treatment?.trim() && (
                              <div className="min-w-0 rounded-xl border border-blue-100 bg-blue-50/70 p-4 dark:border-blue-500/20 dark:bg-blue-500/5">
                                <h4 className="text-sm font-semibold text-blue-700 dark:text-blue-400">
                                  Treatment
                                </h4>

                                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700 dark:text-gray-300">
                                  {appointment.treatment}
                                </p>
                              </div>
                            )}

                            {/* RECOMMENDATIONS */}
                            {appointment.recommendations?.trim() && (
                              <div className="min-w-0 rounded-xl border border-green-100 bg-green-50/70 p-4 dark:border-green-500/20 dark:bg-green-500/5">
                                <h4 className="text-sm font-semibold text-green-700 dark:text-green-400">
                                  Recommendations
                                </h4>

                                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700 dark:text-gray-300">
                                  {appointment.recommendations}
                                </p>
                              </div>
                            )}

                          </div>
                        </article>
                      ))
                  )}
                </>
              )}

            </div>
          </section>

       
      </section>
           <Footer t={t} />
    </main>
  </div>
  );
};

export default ProfileContent;