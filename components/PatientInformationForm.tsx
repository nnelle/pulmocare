"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Cookies from "js-cookie";
import en from "@/lib/i18n/en";
import tl from "@/lib/i18n/tl";
import ceb from "@/lib/i18n/ceb";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  FileHeart,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react";

import {
  savePatientInformation,
  saveAdditionalPatient,
} from "@/lib/actions/auth.actions";
import Navbar from "./navbar";
import PatientTopbar from "./PatientTopbar";
import Footer from "./Footer";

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

type PatientInformationFormProps = {
  user: {
    name: string;
    email: string;
  };

  profile: PatientProfile | null;
};

const translations = {
  en: {
    badge: "PulmoCare Patient Portal",
    title: "Patient Information",
    subtitle:
      "Complete your information before scheduling an appointment.",
    signedInAs: "Signed in as",

    schedulingForSelf: "Scheduling for myself",
    schedulingForOther: "Scheduling for someone else",

    personalTitle: "Personal Information",
    personalDescription:
      "Basic information used to create and maintain your patient record.",

    firstName: "First Name",
    middleName: "Middle Name",
    lastName: "Last Name",
    suffix: "Suffix",
    dateOfBirth: "Date of Birth",
    gender: "Gender",
    civilStatus: "Civil Status",
    nationality: "Nationality",
    phone: "Phone Number",
    address: "Address",

    relationshipTitle: "Relationship to Account",
    relationshipPlaceholder:
      "e.g. Child, parent, spouse, sibling",

    selectGender: "Select gender",
    selectCivilStatus: "Select civil status",
    selectSuffix: "Select suffix",

    male: "Male",
    female: "Female",
    other: "Other",
    preferNotToSay: "Prefer not to say",

    single: "Single",
    married: "Married",
    widowed: "Widowed",
    separated: "Separated",
    divorced: "Divorced",

    none: "None",

    emergencyTitle: "Emergency Contact",
    emergencyDescription:
      "A person we can contact if immediate assistance is needed.",
    emergencyName: "Contact Name",
    emergencyRelationship: "Relationship",
    emergencyPhone: "Contact Phone",
    emergencyPlaceholder:
      "e.g. Parent, spouse, sibling",

    insuranceTitle: "Insurance",
    insuranceDescription:
      "Optional information about your health insurance.",
    insurance: "Insurance Provider",
    insurancePlaceholder:
      "Enter insurance provider",

    medicalTitle: "Medical History",
    medicalDescription:
      "Share relevant information that may help healthcare staff understand your medical background.",
    conditions: "Medical Conditions",
    conditionsPlaceholder:
      "List any current or previous medical conditions",
    allergies: "Allergies",
    allergiesPlaceholder:
      "List medicine, food, or other allergies",
    medications: "Current Medications",
    medicationsPlaceholder:
      "List medicines you are currently taking",
    hospitalization: "Previous Hospitalization",
    hospitalizationPlaceholder:
      "Describe previous hospitalization if applicable",
    familyHistory: "Family Medical History",
    familyHistoryPlaceholder:
      "Relevant medical history in your family",
    additionalInformation: "Additional Information",
    additionalInformationPlaceholder:
      "Anything else you would like healthcare staff to know",

    consentTitle: "Consent & Confirmation",
    consentDescription:
      "Please confirm the following statements before continuing.",

    privacyConsent:
      "I agree to the collection and processing of my personal information for healthcare-related services.",
    healthInformationConsent:
      "I consent to the collection and use of my health information for pre-diagnosis and appointment-related purposes.",
    informationAccuracy:
      "I confirm that the information I provided is accurate and complete to the best of my knowledge.",

    requiredConsent:
      "Please agree to all consent and confirmation statements before continuing.",

    relationshipRequired:
      "Please provide the relationship of the patient to your account.",

    back: "Back",
    save: "Save and Continue",
    saving: "Saving...",

    saveError: "Failed to save patient information.",

    required: "Required",
    secure: "Your information is handled securely.",
    nextStep: "Next",
    nextStepDescription:
      "Continue to appointment scheduling after saving your information.",
  },

  tl: {
    badge: "PulmoCare Patient Portal",
    title: "Impormasyon ng Pasyente",
    subtitle:
      "Kumpletuhin ang iyong impormasyon bago magtakda ng appointment.",
    signedInAs: "Naka-sign in bilang",

    schedulingForSelf: "Mag-schedule para sa sarili",
    schedulingForOther:
      "Mag-schedule para sa ibang tao",

    personalTitle: "Personal na Impormasyon",
    personalDescription:
      "Pangunahing impormasyon para sa iyong patient record.",

    firstName: "Pangalan",
    middleName: "Gitnang Pangalan",
    lastName: "Apelyido",
    suffix: "Suffix",
    dateOfBirth: "Petsa ng Kapanganakan",
    gender: "Kasarian",
    civilStatus: "Katayuang Sibil",
    nationality: "Nasyonalidad",
    phone: "Numero ng Telepono",
    address: "Address",

    relationshipTitle: "Relasyon sa Account",
    relationshipPlaceholder:
      "hal. Anak, magulang, asawa, kapatid",

    selectGender: "Piliin ang kasarian",
    selectCivilStatus: "Piliin ang katayuang sibil",
    selectSuffix: "Piliin ang suffix",

    male: "Lalaki",
    female: "Babae",
    other: "Iba pa",
    preferNotToSay: "Mas gustong hindi sabihin",

    single: "Walang asawa",
    married: "May asawa",
    widowed: "Balo",
    separated: "Hiwalay",
    divorced: "Diborsiyado",

    none: "Wala",

    emergencyTitle: "Emergency Contact",
    emergencyDescription:
      "Taong maaaring kontakin kung kailangan ng agarang tulong.",
    emergencyName: "Pangalan ng Contact",
    emergencyRelationship: "Relasyon",
    emergencyPhone: "Numero ng Contact",
    emergencyPlaceholder:
      "hal. Magulang, asawa, kapatid",

    insuranceTitle: "Insurance",
    insuranceDescription:
      "Opsyonal na impormasyon tungkol sa iyong health insurance.",
    insurance: "Insurance Provider",
    insurancePlaceholder:
      "Ilagay ang insurance provider",

    medicalTitle: "Medical History",
    medicalDescription:
      "Ibigay ang impormasyong maaaring makatulong sa healthcare staff.",
    conditions: "Mga Kondisyong Medikal",
    conditionsPlaceholder:
      "Ilista ang kasalukuyan o dating mga kondisyong medikal",
    allergies: "Mga Allergy",
    allergiesPlaceholder:
      "Ilista ang allergy sa gamot, pagkain, o iba pa",
    medications: "Mga Kasalukuyang Gamot",
    medicationsPlaceholder:
      "Ilista ang mga gamot na kasalukuyan mong iniinom",
    hospitalization: "Nakaraang Pagkakaospital",
    hospitalizationPlaceholder:
      "Ilarawan ang nakaraang pagkakaospital kung mayroon",
    familyHistory: "Medical History ng Pamilya",
    familyHistoryPlaceholder:
      "Mahahalagang medical history ng pamilya",
    additionalInformation: "Karagdagang Impormasyon",
    additionalInformationPlaceholder:
      "Iba pang impormasyon na nais mong malaman ng healthcare staff",

    consentTitle: "Pahintulot at Kumpirmasyon",
    consentDescription:
      "Kumpirmahin ang mga sumusunod bago magpatuloy.",

    privacyConsent:
      "Sumasang-ayon ako sa pagkolekta at pagproseso ng aking personal na impormasyon para sa mga serbisyong pangkalusugan.",
    healthInformationConsent:
      "Sumasang-ayon ako sa pagkolekta at paggamit ng aking health information para sa pre-diagnosis at appointment.",
    informationAccuracy:
      "Kinukumpirma ko na tama at kumpleto ang impormasyong aking ibinigay ayon sa aking pagkakaalam.",

    requiredConsent:
      "Mangyaring sumang-ayon sa lahat ng consent at confirmation bago magpatuloy.",

    relationshipRequired:
      "Mangyaring ilagay ang relasyon ng pasyente sa iyong account.",

    back: "Bumalik",
    save: "I-save at Magpatuloy",
    saving: "Sine-save...",

    saveError: "Hindi ma-save ang impormasyon ng pasyente.",

    required: "Kailangan",
    secure: "Ligtas na pinangangasiwaan ang iyong impormasyon.",
    nextStep: "Susunod",
    nextStepDescription:
      "Magpatuloy sa appointment scheduling pagkatapos i-save ang iyong impormasyon.",
  },

  ceb: {
    badge: "PulmoCare Patient Portal",
    title: "Impormasyon sa Pasyente",
    subtitle:
      "Kompletoha ang imong impormasyon sa dili pa mag-schedule og appointment.",
    signedInAs: "Naka-sign in isip",

    schedulingForSelf:
      "Nag-schedule para sa kaugalingon",
    schedulingForOther:
      "Nag-schedule para sa laing tawo",

    personalTitle: "Personal nga Impormasyon",
    personalDescription:
      "Pangunang impormasyon para sa imong patient record.",

    firstName: "Unang Ngalan",
    middleName: "Tungang Ngalan",
    lastName: "Apelyido",
    suffix: "Suffix",
    dateOfBirth: "Petsa sa Pagkatawo",
    gender: "Gender",
    civilStatus: "Civil Status",
    nationality: "Nasyonalidad",
    phone: "Numero sa Telepono",
    address: "Address",

    relationshipTitle: "Relasyon sa Account",
    relationshipPlaceholder:
      "pananglitan: Anak, ginikanan, asawa, igsoon",

    selectGender: "Pilia ang gender",
    selectCivilStatus: "Pilia ang civil status",
    selectSuffix: "Pilia ang suffix",

    male: "Lalaki",
    female: "Babaye",
    other: "Uban pa",
    preferNotToSay: "Mas gusto nga dili isulti",

    single: "Single",
    married: "Minyo",
    widowed: "Balo",
    separated: "Bulag",
    divorced: "Diborsiyado",

    none: "Wala",

    emergencyTitle: "Emergency Contact",
    emergencyDescription:
      "Tawo nga mahimong kontakon kung kinahanglan og dali nga tabang.",
    emergencyName: "Ngalan sa Contact",
    emergencyRelationship: "Relasyon",
    emergencyPhone: "Numero sa Contact",
    emergencyPlaceholder:
      "pananglitan: Ginikanan, asawa, igsoon",

    insuranceTitle: "Insurance",
    insuranceDescription:
      "Opsyonal nga impormasyon bahin sa imong health insurance.",
    insurancePlaceholder:
      "Ibutang ang insurance provider",
    insurance: "Insurance Provider",

    medicalTitle: "Medical History",
    medicalDescription:
      "Ihatag ang impormasyon nga makatabang sa healthcare staff.",
    conditions: "Mga Kondisyong Medikal",
    conditionsPlaceholder:
      "Ilista ang kasamtangan o nangaging medical conditions",
    allergies: "Mga Allergy",
    allergiesPlaceholder:
      "Ilista ang allergy sa tambal, pagkaon, o uban pa",
    medications: "Mga Tambal nga Gamit Karon",
    medicationsPlaceholder:
      "Ilista ang mga tambal nga imong ginainom karon",
    hospitalization: "Nangaging Pagkaospital",
    hospitalizationPlaceholder:
      "Ihulagway ang nangaging pagkaospital kung adunay",
    familyHistory: "Medical History sa Pamilya",
    familyHistoryPlaceholder:
      "Importante nga medical history sa pamilya",
    additionalInformation: "Dugang nga Impormasyon",
    additionalInformationPlaceholder:
      "Uban pang impormasyon nga gusto nimong mahibaloan sa healthcare staff",

    consentTitle: "Pagtugot ug Kumpirmasyon",
    consentDescription:
      "Palihog kumpirmaha ang mosunod sa dili pa mopadayon.",

    privacyConsent:
      "Mouyon ko sa pagkolekta ug pagproseso sa akong personal nga impormasyon alang sa mga serbisyo sa healthcare.",
    healthInformationConsent:
      "Mouyon ko sa pagkolekta ug paggamit sa akong health information alang sa pre-diagnosis ug appointment.",
    informationAccuracy:
      "Gikumpirma nako nga husto ug kompleto ang impormasyon nga akong gihatag kutob sa akong nahibaloan.",

    requiredConsent:
      "Palihog mouyon sa tanang consent ug confirmation sa dili pa mopadayon.",

    relationshipRequired:
      "Palihog ibutang ang relasyon sa pasyente ngadto sa imong account.",

    back: "Balik",
    save: "I-save ug Mopadayon",
    saving: "Gina-save...",

    saveError:
      "Napakyas sa pag-save sa impormasyon sa pasyente.",

    required: "Kinahanglan",
    secure: "Luwas nga gipangdumala ang imong impormasyon.",
    nextStep: "Sunod",
    nextStepDescription:
      "Mopadayon sa appointment scheduling human ma-save ang imong impormasyon.",
  },
};
const footerTranslations = {
  en,
  tl,
  ceb,
};

type Translation = (typeof translations)["en"];

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition-all placeholder:text-gray-400 focus:border-red-400 focus:ring-4 focus:ring-red-100 dark:border-dark-500 dark:bg-dark-300 dark:text-white dark:placeholder:text-gray-500 dark:focus:border-red-500 dark:focus:ring-red-900/30";

const textareaClass =
  "w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition-all placeholder:text-gray-400 focus:border-red-400 focus:ring-4 focus:ring-red-100 dark:border-dark-500 dark:bg-dark-300 dark:text-white dark:placeholder:text-gray-500 dark:focus:border-red-500 dark:focus:ring-red-900/30";

const labelClass =
  "mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400";

const PatientInformationForm = ({
  user,
  profile,
}: PatientInformationFormProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const patientType =
    searchParams.get("patientType") === "other"
      ? "other"
      : "self";

  const appointmentType =
    searchParams.get("appointmentType") === "teleconsultation"
      ? "teleconsultation"
      : "clinic";

  const isSchedulingForOther =
    patientType === "other";

  const [language, setLanguage] =
    useState<Language>("en");

  useEffect(() => {
    const savedLanguage =
      Cookies.get("pulmocare-language");

    if (
      savedLanguage === "en" ||
      savedLanguage === "tl" ||
      savedLanguage === "ceb"
    ) {
      setLanguage(savedLanguage);
    }

    const handleLanguageChange = () => {
      const currentLanguage =
        Cookies.get("pulmocare-language");

      if (
        currentLanguage === "en" ||
        currentLanguage === "tl" ||
        currentLanguage === "ceb"
      ) {
        setLanguage(currentLanguage);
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

 const t = {
    ...translations[language],
    ...footerTranslations[language],
  };

  // =====================================================
  // PERSONAL INFORMATION
  // =====================================================

  const [firstName, setFirstName] =
    useState(
      patientType === "self"
        ? profile?.firstName || ""
        : ""
    );

  const [middleName, setMiddleName] =
    useState(
      patientType === "self"
        ? profile?.middleName || ""
        : ""
    );

  const [lastName, setLastName] =
    useState(
      patientType === "self"
        ? profile?.lastName || ""
        : ""
    );

  const [suffix, setSuffix] =
    useState(
      patientType === "self"
        ? profile?.suffix || ""
        : ""
    );

  const [phone, setPhone] =
    useState(
      patientType === "self"
        ? profile?.phone || ""
        : ""
    );

  const [dateOfBirth, setDateOfBirth] =
    useState(
      patientType === "self"
        ? profile?.dateOfBirth || ""
        : ""
    );

  const [gender, setGender] =
    useState(
      patientType === "self"
        ? profile?.gender || ""
        : ""
    );

  const [civilStatus, setCivilStatus] =
    useState(
      patientType === "self"
        ? profile?.civilStatus || ""
        : ""
    );

  const [nationality, setNationality] =
    useState(
      patientType === "self"
        ? profile?.nationality || ""
        : ""
    );

  const [address, setAddress] =
    useState(
      patientType === "self"
        ? profile?.address || ""
        : ""
    );

  // =====================================================
  // RELATIONSHIP
  // =====================================================

  const [
    relationshipToAccount,
    setRelationshipToAccount,
  ] = useState("");

  // =====================================================
  // EMERGENCY CONTACT
  // =====================================================

  const [
    emergencyContactName,
    setEmergencyContactName,
  ] = useState(
    patientType === "self"
      ? profile?.emergencyContactName || ""
      : ""
  );

  const [
    emergencyContactRelationship,
    setEmergencyContactRelationship,
  ] = useState(
    patientType === "self"
      ? profile?.emergencyContactRelationship || ""
      : ""
  );

  const [
    emergencyContactPhone,
    setEmergencyContactPhone,
  ] = useState(
    patientType === "self"
      ? profile?.emergencyContactPhone || ""
      : ""
  );

  // =====================================================
  // INSURANCE
  // =====================================================

  const [insurance, setInsurance] =
    useState(
      patientType === "self"
        ? profile?.insurance || ""
        : ""
    );

  // =====================================================
  // MEDICAL HISTORY
  // =====================================================

  const [conditions, setConditions] =
    useState(
      patientType === "self"
        ? profile?.conditions || ""
        : ""
    );

  const [allergies, setAllergies] =
    useState(
      patientType === "self"
        ? profile?.allergies || ""
        : ""
    );

  const [medications, setMedications] =
    useState(
      patientType === "self"
        ? profile?.medications || ""
        : ""
    );

  const [
    previousHospitalization,
    setPreviousHospitalization,
  ] = useState(
    patientType === "self"
      ? profile?.previousHospitalization || ""
      : ""
  );

  const [
    familyMedicationHistory,
    setFamilyMedicationHistory,
  ] = useState(
    patientType === "self"
      ? profile?.familyMedicationHistory || ""
      : ""
  );

  const [
    additionalInformation,
    setAdditionalInformation,
  ] = useState(
    patientType === "self"
      ? profile?.additionalInformation || ""
      : ""
  );

  // =====================================================
  // CONSENT
  // =====================================================

  const [privacyConsent, setPrivacyConsent] =
    useState(
      patientType === "self"
        ? profile?.privacyConsent || false
        : false
    );

  const [
    healthInformationConsent,
    setHealthInformationConsent,
  ] = useState(
    patientType === "self"
      ? profile?.healthInformationConsent || false
      : false
  );

  const [
    informationAccuracy,
    setInformationAccuracy,
  ] = useState(
    patientType === "self"
      ? profile?.informationAccuracy || false
      : false
  );

  const [saving, setSaving] =
  useState(false);

// =====================================================
// SYNC FORM WHEN APPOINTMENT TYPE CHANGES
// =====================================================

useEffect(() => {
  if (patientType === "self") {
    // Load the logged-in user's saved information
    setFirstName(profile?.firstName || "");
    setMiddleName(profile?.middleName || "");
    setLastName(profile?.lastName || "");
    setSuffix(profile?.suffix || "");
    setPhone(profile?.phone || "");
    setDateOfBirth(profile?.dateOfBirth || "");
    setGender(profile?.gender || "");
    setCivilStatus(profile?.civilStatus || "");
    setNationality(profile?.nationality || "");
    setAddress(profile?.address || "");

    setEmergencyContactName(
      profile?.emergencyContactName || ""
    );

    setEmergencyContactRelationship(
      profile?.emergencyContactRelationship || ""
    );

    setEmergencyContactPhone(
      profile?.emergencyContactPhone || ""
    );

    setInsurance(profile?.insurance || "");

    setConditions(profile?.conditions || "");
    setAllergies(profile?.allergies || "");
    setMedications(profile?.medications || "");

    setPreviousHospitalization(
      profile?.previousHospitalization || ""
    );

    setFamilyMedicationHistory(
      profile?.familyMedicationHistory || ""
    );

    setAdditionalInformation(
      profile?.additionalInformation || ""
    );

    setPrivacyConsent(
      profile?.privacyConsent || false
    );

    setHealthInformationConsent(
      profile?.healthInformationConsent || false
    );

    setInformationAccuracy(
      profile?.informationAccuracy || false
    );

    // Relationship is only needed for someone else
    setRelationshipToAccount("");
  } else {
    // Clear the form when scheduling for someone else
    setFirstName("");
    setMiddleName("");
    setLastName("");
    setSuffix("");
    setPhone("");
    setDateOfBirth("");
    setGender("");
    setCivilStatus("");
    setNationality("");
    setAddress("");

    setRelationshipToAccount("");

    setEmergencyContactName("");
    setEmergencyContactRelationship("");
    setEmergencyContactPhone("");

    setInsurance("");

    setConditions("");
    setAllergies("");
    setMedications("");
    setPreviousHospitalization("");
    setFamilyMedicationHistory("");
    setAdditionalInformation("");

    setPrivacyConsent(false);
    setHealthInformationConsent(false);
    setInformationAccuracy(false);
  }
}, [patientType, profile]);

// =====================================================
// SUBMIT
// =====================================================

const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      !privacyConsent ||
      !healthInformationConsent ||
      !informationAccuracy
    ) {
      alert(t.requiredConsent);
      return;
    }

    if (
      isSchedulingForOther &&
      !relationshipToAccount.trim()
    ) {
      alert(t.relationshipRequired);
      return;
    }

    try {
      setSaving(true);

      // ==================================================
      // SOMEONE ELSE
      // ==================================================

      if (isSchedulingForOther) {
        const result =
          await saveAdditionalPatient({
            firstName,
            middleName,
            lastName,
            dateOfBirth,
            gender,
            phone,
            address,
            relationshipToAccount:
              relationshipToAccount.trim(),
          });

        const patientId =
          result.patient.$id;

        router.push(
          `/appointment/schedule?patientId=${encodeURIComponent(
            patientId
          )}&patientType=other&appointmentType=${appointmentType}`
        );

        return;
      }

      // ==================================================
      // MYSELF
      // ==================================================

      await savePatientInformation({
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
      });

      router.push(
        `/appointment/schedule?patientType=self&appointmentType=${appointmentType}`
      );

      router.refresh();
    } catch (error: any) {
      console.error(
        "Patient information save error:",
        error
      );

      alert(
        error?.message ||
          t.saveError
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // OPTIONS
  // =====================================================

  const genderOptions = [
    {
      value: "male",
      label: t.male,
    },
    {
      value: "female",
      label: t.female,
    },
    {
      value: "other",
      label: t.other,
    },
    {
      value: "prefer_not_to_say",
      label: t.preferNotToSay,
    },
  ];

  const civilStatusOptions = [
    {
      value: "single",
      label: t.single,
    },
    {
      value: "married",
      label: t.married,
    },
    {
      value: "widowed",
      label: t.widowed,
    },
    {
      value: "separated",
      label: t.separated,
    },
    {
      value: "divorced",
      label: t.divorced,
    },
  ];

  return (
  <div className="pulmocare-background">
    <Navbar />  
      <main className="flex min-h-screen flex-col md:pl-31 md:pr-31">  
        {/* TOPBAR */}
        <PatientTopbar user={user} />
          {/* PAGE CONTENT */}
          <section className="flex-1 px-4 pb-10 pt-6 sm:px-8 sm:pb-14 lg:px-12">
            <div className="mx-auto w-full max-w-5xl">
              {/* HEADER */}
              <div className="mb-7">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                  <div className="min-w-0">
                    <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl dark:text-white">
                      {t.title}
                    </h1>

                    <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600 dark:text-gray-300">
                      {t.subtitle}
                    </p>

              {/* APPOINTMENT TYPE */}
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-red-100 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400">
                {isSchedulingForOther ? (
                  <UsersRound className="h-3.5 w-3.5" />
                ) : (
                  <UserRound className="h-3.5 w-3.5" />
                )}

                <span>
                  {isSchedulingForOther
                    ? t.schedulingForOther
                    : t.schedulingForSelf}
                </span>
              </div>
            </div>

            {/* USER */}
            <div className="flex w-full items-center gap-3 rounded-2xl border border-gray-200 bg-white/80 px-3.5 py-3 shadow-sm backdrop-blur sm:w-auto sm:min-w-[240px] dark:border-dark-500 dark:bg-dark-400/70">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-yellow-400 text-white">
                <UserRound className="h-4 w-4" />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                  {t.signedInAs}
                </p>

                <p className="truncate text-sm font-bold text-gray-800 dark:text-white">
                  {user.name || user.email}
                </p>
                  </div>
                </div>
              </div>
            </div>

            {/* FORM */}
            <form onSubmit={handleSubmit}>
              <div className="overflow-hidden rounded-[1.75rem] border border-gray-200/80 bg-white shadow-xl shadow-gray-200/30 dark:border-dark-500 dark:bg-dark-400 dark:shadow-black/10">
                {/* TOP ACCENT */}
                <div className="h-1 bg-gradient-to-r from-red-600 via-red-500 to-yellow-400" />

                {/* ================= PERSONAL ================= */}
                <section className="border-b border-gray-100 px-5 py-7 sm:px-7 dark:border-dark-500">
                  <div className="mb-6 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
                        <UserRound className="h-4 w-4" />
                      </div>

                      <div>
                        <h2 className="font-bold text-gray-900 dark:text-white">
                          {t.personalTitle}
                        </h2>

                        <p className="mt-1 max-w-xl text-xs leading-5 text-gray-500 dark:text-gray-400">
                          {t.personalDescription}
                        </p>
                      </div>
                    </div>

                    <span className="hidden shrink-0 rounded-full bg-red-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-red-600 sm:block dark:bg-red-950/30 dark:text-red-400">
                      {t.required}
                    </span>
                  </div>

                  <div className="grid gap-x-4 gap-y-5 sm:grid-cols-6 lg:grid-cols-12">
                    {/* FIRST NAME */}
                    <div className="sm:col-span-3 lg:col-span-4">
                      <label className={labelClass}>
                        {t.firstName}
                        <span className="ml-1 text-red-500">
                          *
                        </span>
                      </label>

                      <input
                        value={firstName}
                        onChange={(e) =>
                          setFirstName(
                            e.target.value
                          )
                        }
                        required
                        className={inputClass}
                      />
                    </div>

                    {/* MIDDLE NAME */}
                    <div className="sm:col-span-3 lg:col-span-3">
                      <label className={labelClass}>
                        {t.middleName}
                      </label>

                      <input
                        value={middleName}
                        onChange={(e) =>
                          setMiddleName(
                            e.target.value
                          )
                        }
                        className={inputClass}
                      />
                    </div>

                    {/* LAST NAME */}
                    <div className="sm:col-span-4 lg:col-span-3">
                      <label className={labelClass}>
                        {t.lastName}
                        <span className="ml-1 text-red-500">
                          *
                        </span>
                      </label>

                      <input
                        value={lastName}
                        onChange={(e) =>
                          setLastName(
                            e.target.value
                          )
                        }
                        required
                        className={inputClass}
                      />
                    </div>

                    {/* SUFFIX */}
                    <div className="sm:col-span-2 lg:col-span-2">
                      <label className={labelClass}>
                        {t.suffix}
                      </label>

                      <select
                        value={suffix}
                        onChange={(e) =>
                          setSuffix(
                            e.target.value
                          )
                        }
                        className={inputClass}
                      >
                        <option value="">
                          {t.none}
                        </option>
                        <option value="Jr.">
                          Jr.
                        </option>
                        <option value="Sr.">
                          Sr.
                        </option>
                        <option value="II">
                          II
                        </option>
                        <option value="III">
                          III
                        </option>
                        <option value="IV">
                          IV
                        </option>
                      </select>
                    </div>

                    {/* DATE OF BIRTH */}
                    <div className="sm:col-span-3 lg:col-span-3">
                      <label className={labelClass}>
                        {t.dateOfBirth}
                        <span className="ml-1 text-red-500">
                          *
                        </span>
                      </label>

                      <div className="relative">
                        <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                        <input
                          type="date"
                          value={dateOfBirth}
                          onChange={(e) =>
                            setDateOfBirth(
                              e.target.value
                            )
                          }
                          required
                          className={`${inputClass} pl-10`}
                        />
                      </div>
                    </div>

                  {/* GENDER */}
                  <div className="sm:col-span-3 lg:col-span-3">
                    <label className={labelClass}>
                      {t.gender}
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <select
                      value={gender}
                      onChange={(e) =>
                        setGender(
                          e.target.value
                        )
                      }
                      required
                      className={inputClass}
                    >
                      <option value="">
                        {t.selectGender}
                      </option>

                      {genderOptions.map(
                        (option) => (
                          <option
                            key={option.value}
                            value={
                              option.value
                            }
                          >
                            {option.label}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  {/* CIVIL STATUS */}
                  <div className="sm:col-span-3 lg:col-span-3">
                    <label className={labelClass}>
                      {t.civilStatus}
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <select
                      value={civilStatus}
                      onChange={(e) =>
                        setCivilStatus(
                          e.target.value
                        )
                      }
                      required
                      className={inputClass}
                    >
                      <option value="">
                        {t.selectCivilStatus}
                      </option>

                      {civilStatusOptions.map(
                        (option) => (
                          <option
                            key={option.value}
                            value={
                              option.value
                            }
                          >
                            {option.label}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  {/* NATIONALITY */}
                  <div className="sm:col-span-3 lg:col-span-3">
                    <label className={labelClass}>
                      {t.nationality}
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <input
                      value={nationality}
                      onChange={(e) =>
                        setNationality(
                          e.target.value
                        )
                      }
                      required
                      className={inputClass}
                    />
                  </div>

                  {/* CONTACT PHONE */}
                  <div className="sm:col-span-3 lg:col-span-4">
                    <label className={labelClass}>
                      {t.phone}
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) =>
                          setPhone(
                            e.target.value
                          )
                        }
                        required
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>

                  {/* ADDRESS */}
                  <div className="sm:col-span-3 lg:col-span-8">
                    <label className={labelClass}>
                      {t.address}
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                      <input
                        value={address}
                        onChange={(e) =>
                          setAddress(
                            e.target.value
                          )
                        }
                        required
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>

                  {/* RELATIONSHIP - ONLY FOR SOMEONE ELSE */}
                  {isSchedulingForOther && (
                    <div className="sm:col-span-3 lg:col-span-4">
                      <label className={labelClass}>
                        {t.relationshipTitle}
                        <span className="ml-1 text-red-500">
                          *
                        </span>
                      </label>

                      <input
                        value={
                          relationshipToAccount
                        }
                        onChange={(e) =>
                          setRelationshipToAccount(
                            e.target.value
                          )
                        }
                        placeholder={
                          t.relationshipPlaceholder
                        }
                        required
                        className={inputClass}
                      />
                    </div>
                  )}
                </div>
              </section>

              {/* ================= CONTACT / INSURANCE ================= */}
              <section className="border-b border-gray-100 px-5 py-7 sm:px-7 dark:border-dark-500">
                <div className="grid gap-8 lg:grid-cols-12">
                  {/* EMERGENCY */}
                  <div className="lg:col-span-7">
                    <div className="mb-5 flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-yellow-50 text-yellow-600 dark:bg-yellow-950/30 dark:text-yellow-400">
                        <UsersRound className="h-4 w-4" />
                      </div>

                      <div>
                        <h2 className="font-bold text-gray-900 dark:text-white">
                          {t.emergencyTitle}
                        </h2>

                        <p className="mt-1 max-w-lg text-xs leading-5 text-gray-500 dark:text-gray-400">
                          {t.emergencyDescription}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-6">
                      <div className="sm:col-span-4">
                        <label className={labelClass}>
                          {t.emergencyName}
                          <span className="ml-1 text-red-500">
                            *
                          </span>
                        </label>

                        <input
                          value={
                            emergencyContactName
                          }
                          onChange={(e) =>
                            setEmergencyContactName(
                              e.target.value
                            )
                          }
                          required
                          className={inputClass}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className={labelClass}>
                          {t.emergencyRelationship}
                          <span className="ml-1 text-red-500">
                            *
                          </span>
                        </label>

                        <input
                          value={
                            emergencyContactRelationship
                          }
                          onChange={(e) =>
                            setEmergencyContactRelationship(
                              e.target.value
                            )
                          }
                          placeholder={
                            t.emergencyPlaceholder
                          }
                          required
                          className={inputClass}
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className={labelClass}>
                          {t.emergencyPhone}
                          <span className="ml-1 text-red-500">
                            *
                          </span>
                        </label>

                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                          <input
                            type="tel"
                            value={
                              emergencyContactPhone
                            }
                            onChange={(e) =>
                              setEmergencyContactPhone(
                                e.target.value
                              )
                            }
                            required
                            className={`${inputClass} pl-10`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* INSURANCE */}
                  <div className="border-t border-gray-100 pt-7 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0 dark:border-dark-500">
                    <div className="mb-5 flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
                        <ShieldCheck className="h-4 w-4" />
                      </div>

                      <div>
                        <h2 className="font-bold text-gray-900 dark:text-white">
                          {t.insuranceTitle}
                        </h2>

                        <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                          {t.insuranceDescription}
                        </p>
                      </div>
                    </div>

                    <label className={labelClass}>
                      {t.insurance}
                    </label>

                    <input
                      value={insurance}
                      onChange={(e) =>
                        setInsurance(
                          e.target.value
                        )
                      }
                      placeholder={
                        t.insurancePlaceholder
                      }
                      className={inputClass}
                    />

                    <div className="mt-4 flex gap-2 rounded-xl bg-gradient-to-r from-red-50 to-yellow-50 p-3 text-xs leading-5 text-gray-600 dark:from-red-950/20 dark:to-yellow-950/10 dark:text-gray-300">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />

                      <span>{t.secure}</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* ================= MEDICAL ================= */}
              <section className="border-b border-gray-100 px-5 py-7 sm:px-7 dark:border-dark-500">
                <div className="mb-6 flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
                    <FileHeart className="h-4 w-4" />
                  </div>

                  <div>
                    <h2 className="font-bold text-gray-900 dark:text-white">
                      {t.medicalTitle}
                    </h2>

                    <p className="mt-1 max-w-xl text-xs leading-5 text-gray-500 dark:text-gray-400">
                      {t.medicalDescription}
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <label className={labelClass}>
                      {t.conditions}
                    </label>

                    <textarea
                      rows={4}
                      value={conditions}
                      onChange={(e) =>
                        setConditions(
                          e.target.value
                        )
                      }
                      placeholder={
                        t.conditionsPlaceholder
                      }
                      className={textareaClass}
                    />
                  </div>

                  <div className="lg:col-span-5">
                    <label className={labelClass}>
                      {t.allergies}
                    </label>

                    <textarea
                      rows={4}
                      value={allergies}
                      onChange={(e) =>
                        setAllergies(
                          e.target.value
                        )
                      }
                      placeholder={
                        t.allergiesPlaceholder
                      }
                      className={textareaClass}
                    />
                  </div>

                  <div className="lg:col-span-4">
                    <label className={labelClass}>
                      {t.medications}
                    </label>

                    <textarea
                      rows={4}
                      value={medications}
                      onChange={(e) =>
                        setMedications(
                          e.target.value
                        )
                      }
                      placeholder={
                        t.medicationsPlaceholder
                      }
                      className={textareaClass}
                    />
                  </div>

                  <div className="lg:col-span-4">
                    <label className={labelClass}>
                      {t.hospitalization}
                    </label>

                    <textarea
                      rows={4}
                      value={
                        previousHospitalization
                      }
                      onChange={(e) =>
                        setPreviousHospitalization(
                          e.target.value
                        )
                      }
                      placeholder={
                        t.hospitalizationPlaceholder
                      }
                      className={textareaClass}
                    />
                  </div>

                  <div className="lg:col-span-4">
                    <label className={labelClass}>
                      {t.familyHistory}
                    </label>

                    <textarea
                      rows={4}
                      value={
                        familyMedicationHistory
                      }
                      onChange={(e) =>
                        setFamilyMedicationHistory(
                          e.target.value
                        )
                      }
                      placeholder={
                        t.familyHistoryPlaceholder
                      }
                      className={textareaClass}
                    />
                  </div>

                  <div className="lg:col-span-12">
                    <label className={labelClass}>
                      {t.additionalInformation}
                    </label>

                    <textarea
                      rows={3}
                      value={
                        additionalInformation
                      }
                      onChange={(e) =>
                        setAdditionalInformation(
                          e.target.value
                        )
                      }
                      placeholder={
                        t.additionalInformationPlaceholder
                      }
                      className={textareaClass}
                    />
                  </div>
                </div>
              </section>

              {/* ================= CONSENT ================= */}
              <section className="bg-gray-50/70 px-5 py-7 sm:px-7 dark:bg-dark-300/40">
                <div className="max-w-3xl">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-yellow-400 text-white shadow-md">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>

                    <div>
                      <h2 className="font-bold text-gray-900 dark:text-white">
                        {t.consentTitle}
                      </h2>

                      <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                        {t.consentDescription}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-4">
                    {/* PRIVACY */}
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={
                          privacyConsent
                        }
                        onChange={(e) =>
                          setPrivacyConsent(
                            e.target.checked
                          )
                        }
                        className="mt-1 h-4 w-4 shrink-0 accent-red-500"
                      />

                      <span className="text-xs leading-5 text-gray-600 dark:text-gray-300">
                        {t.privacyConsent}
                      </span>
                    </label>

                    {/* HEALTH INFORMATION */}
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={
                          healthInformationConsent
                        }
                        onChange={(e) =>
                          setHealthInformationConsent(
                            e.target.checked
                          )
                        }
                        className="mt-1 h-4 w-4 shrink-0 accent-red-500"
                      />

                      <span className="text-xs leading-5 text-gray-600 dark:text-gray-300">
                        {
                          t.healthInformationConsent
                        }
                      </span>
                    </label>

                    {/* ACCURACY */}
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={
                          informationAccuracy
                        }
                        onChange={(e) =>
                          setInformationAccuracy(
                            e.target.checked
                          )
                        }
                        className="mt-1 h-4 w-4 shrink-0 accent-red-500"
                      />

                      <span className="text-xs leading-5 text-gray-600 dark:text-gray-300">
                        {t.informationAccuracy}
                      </span>
                    </label>
                  </div>
                </div>
              </section>

              {/* ================= ACTIONS ================= */}
              <div className="flex flex-col-reverse gap-4 border-t border-gray-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7 dark:border-dark-500 dark:bg-dark-400">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-dark-500 dark:text-gray-200 dark:hover:border-red-900 dark:hover:bg-red-950/20 dark:hover:text-red-400"
                >
                  {t.back}
                </button>

                <div className="flex items-center justify-end gap-4">
                  <div className="hidden max-w-xs text-right sm:block">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                      {t.nextStep}
                    </p>

                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                      {t.nextStepDescription}
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition duration-200 hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600 hover:shadow-xl hover:shadow-red-500/25 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                  >
                    {saving
                      ? t.saving
                      : t.save}

                    {!saving && (
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    )}
                  </button>
              </div>
            </div>
          </div>
        </form>
          </div>
        </section>
        <Footer t={t} />
      </main>
  </div>
  );
};

export default PatientInformationForm;