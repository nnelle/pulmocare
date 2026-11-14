import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  getCurrentUser,
  getPatientProfile,
} from "@/lib/actions/auth.actions";

import Navbar from "@/components/navbar";
import Footer from "@/components/Footer";
import PatientInformationForm from "@/components/PatientInformationForm";

import en from "@/lib/i18n/en";
import tl from "@/lib/i18n/tl";
import ceb from "@/lib/i18n/ceb";

export const dynamic = "force-dynamic";

type Language = "en" | "tl" | "ceb";

type PatientProfile = {
  $id: string;
  userId: string;

  firstName?: string;
  middleName?: string;
  lastName?: string;
  suffix?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  civilStatus?: string;
  nationality?: string;
  address?: string;

  emergencyContactName?: string;
  emergencyContactRelationship?: string;
  emergencyContactPhone?: string;

  insurance?: string;

  privacyConsent?: boolean;
  healthInformationConsent?: boolean;
  informationAccuracy?: boolean;
  consentDate?: string;

  conditions?: string;
  allergies?: string;
  medications?: string;
  previousHospitalization?: string;
  familyMedicationHistory?: string;
  additionalInformation?: string;
};

const PatientInformationPage = async () => {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const profileData = await getPatientProfile(user.$id);
  const profile = profileData as PatientProfile | null;

  const cookieStore = await cookies();

  const savedLanguage = cookieStore.get(
    "pulmocare-language"
  )?.value;

  const language: Language =
    savedLanguage === "tl" || savedLanguage === "ceb"
      ? savedLanguage
      : "en";

  const translations = {
    en,
    tl,
    ceb,
  };

  const t = translations[language];

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-yellow-50 text-[#27313A] dark:bg-dark-300 dark:bg-none">
    

      {/* Patient Information */}
      <section className="relative overflow-hidden px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
        {/* Background glow */}
        <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-red-200/30 blur-3xl dark:bg-red-900/10" />

        <div className="pointer-events-none absolute -right-24 top-72 h-80 w-80 rounded-full bg-yellow-200/30 blur-3xl dark:bg-yellow-900/10" />

        {/* Form content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <PatientInformationForm
            user={{
              name: user.name || "",
              email: user.email || "",
            }}
            profile={profile}
          />
        </div>
      </section>

    </div>
  );
};

export default PatientInformationPage;
