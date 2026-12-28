"use client";

import { philippines } from "@ianlabicani/geoph-lite";
import nationalities from "i18n-nationality";
import enLocale from "i18n-nationality/langs/en.json";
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
import React from "react";

nationalities.registerLocale(enLocale);

type Language = "en" | "tl" | "ceb";

type PSGCOption = {
  psgc_code: string;
  name: string;
  type?: "city" | "municipality";
};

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
    subtitle: "Complete your information before scheduling an appointment.",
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
    relationshipPlaceholder: "e.g. Child, parent, spouse, sibling",

    selectGender: "Select gender",
    selectCivilStatus: "Select civil status",
    selectNationality: "Select nationality",
    selectSuffix: "Select suffix",

    male: "Male",
    female: "Female",
    other: "Other",
    preferNotToSay: "Prefer not to say",

    single: "Single",
    married: "Married",
    widowed: "Widowed",
    separated: "Separated",

    none: "None",

    emergencyTitle: "Emergency Contact",
    emergencyDescription:
      "A person we can contact if immediate assistance is needed.",
    emergencyName: "Contact Name",
    emergencyRelationship: "Relationship",
    emergencyPhone: "Contact Phone",
    emergencyPlaceholder: "e.g. Parent, spouse, sibling",

    insuranceTitle: "Insurance",
    insuranceDescription: "Optional information about your health insurance.",
    insurance: "Insurance Provider",
    insurancePlaceholder: "Enter insurance provider",

    medicalTitle: "Medical History",
    medicalDescription:
      "Share relevant information that may help healthcare staff understand your medical background.",
    conditions: "Medical Conditions",
    conditionsPlaceholder: "List any current or previous medical conditions",
    allergies: "Allergies",
    allergiesPlaceholder: "List medicine, food, or other allergies",
    medications: "Current Medications",
    medicationsPlaceholder: "List medicines you are currently taking",
    hospitalization: "Previous Hospitalization",
    hospitalizationPlaceholder:
      "Describe previous hospitalization if applicable",
    familyHistory: "Family Medical History",
    familyHistoryPlaceholder: "Relevant medical history in your family",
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
    subtitle: "Kumpletuhin ang iyong impormasyon bago magtakda ng appointment.",
    signedInAs: "Naka-sign in bilang",

    schedulingForSelf: "Mag-schedule para sa sarili",
    schedulingForOther: "Mag-schedule para sa ibang tao",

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
    selectNationality: "Piliin ang nasyonalidad",
    nationality: "Nasyonalidad",
    phone: "Numero ng Telepono",
    address: "Address",

    relationshipTitle: "Relasyon sa Account",
    relationshipPlaceholder: "hal. Anak, magulang, asawa, kapatid",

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
    emergencyPlaceholder: "hal. Magulang, asawa, kapatid",

    insuranceTitle: "Insurance",
    insuranceDescription:
      "Opsyonal na impormasyon tungkol sa iyong health insurance.",
    insurance: "Insurance Provider",
    insurancePlaceholder: "Ilagay ang insurance provider",

    medicalTitle: "Medical History",
    medicalDescription:
      "Ibigay ang impormasyong maaaring makatulong sa healthcare staff.",
    conditions: "Mga Kondisyong Medikal",
    conditionsPlaceholder:
      "Ilista ang kasalukuyan o dating mga kondisyong medikal",
    allergies: "Mga Allergy",
    allergiesPlaceholder: "Ilista ang allergy sa gamot, pagkain, o iba pa",
    medications: "Mga Kasalukuyang Gamot",
    medicationsPlaceholder: "Ilista ang mga gamot na kasalukuyan mong iniinom",
    hospitalization: "Nakaraang Pagkakaospital",
    hospitalizationPlaceholder:
      "Ilarawan ang nakaraang pagkakaospital kung mayroon",
    familyHistory: "Medical History ng Pamilya",
    familyHistoryPlaceholder: "Mahahalagang medical history ng pamilya",
    additionalInformation: "Karagdagang Impormasyon",
    additionalInformationPlaceholder:
      "Iba pang impormasyon na nais mong malaman ng healthcare staff",

    consentTitle: "Pahintulot at Kumpirmasyon",
    consentDescription: "Kumpirmahin ang mga sumusunod bago magpatuloy.",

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

    schedulingForSelf: "Nag-schedule para sa kaugalingon",
    schedulingForOther: "Nag-schedule para sa laing tawo",

    personalTitle: "Personal nga Impormasyon",
    personalDescription: "Pangunang impormasyon para sa imong patient record.",

    firstName: "Unang Ngalan",
    middleName: "Tungang Ngalan",
    lastName: "Apelyido",
    suffix: "Suffix",
    dateOfBirth: "Petsa sa Pagkatawo",
    gender: "Gender",
    civilStatus: "Civil Status",
    selectNationality: "Pilia ang nasyonalidad",
    nationality: "Nasyonalidad",
    phone: "Numero sa Telepono",
    address: "Address",

    relationshipTitle: "Relasyon sa Account",
    relationshipPlaceholder: "pananglitan: Anak, ginikanan, asawa, igsoon",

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
    emergencyPlaceholder: "pananglitan: Ginikanan, asawa, igsoon",

    insuranceTitle: "Insurance",
    insuranceDescription:
      "Opsyonal nga impormasyon bahin sa imong health insurance.",
    insurancePlaceholder: "Ibutang ang insurance provider",
    insurance: "Insurance Provider",

    medicalTitle: "Medical History",
    medicalDescription:
      "Ihatag ang impormasyon nga makatabang sa healthcare staff.",
    conditions: "Mga Kondisyong Medikal",
    conditionsPlaceholder:
      "Ilista ang kasamtangan o nangaging medical conditions",
    allergies: "Mga Allergy",
    allergiesPlaceholder: "Ilista ang allergy sa tambal, pagkaon, o uban pa",
    medications: "Mga Tambal nga Gamit Karon",
    medicationsPlaceholder: "Ilista ang mga tambal nga imong ginainom karon",
    hospitalization: "Nangaging Pagkaospital",
    hospitalizationPlaceholder:
      "Ihulagway ang nangaging pagkaospital kung adunay",
    familyHistory: "Medical History sa Pamilya",
    familyHistoryPlaceholder: "Importante nga medical history sa pamilya",
    additionalInformation: "Dugang nga Impormasyon",
    additionalInformationPlaceholder:
      "Uban pang impormasyon nga gusto nimong mahibaloan sa healthcare staff",

    consentTitle: "Pagtugot ug Kumpirmasyon",
    consentDescription: "Palihog kumpirmaha ang mosunod sa dili pa mopadayon.",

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

    saveError: "Napakyas sa pag-save sa impormasyon sa pasyente.",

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


const medicalConditionOptions = [
  "Asthma",
  "Tuberculosis (TB)",
  "Chronic Obstructive Pulmonary Disease (COPD)",
  "Hypertension",
  "Diabetes",
  "Heart Disease",
  "Previous Pneumonia",
  "Chronic Respiratory Disease",
  "Kidney Disease",
  "Liver Disease",
  "Cancer",
];

const allergyOptions = [
  "Medication Allergy",
  "Food Allergy",
  "Environmental Allergy",
  "Latex Allergy",
];

const familyHistoryOptions = [
  "Asthma",
  "Tuberculosis (TB)",
  "Hypertension",
  "Diabetes",
  "Heart Disease",
  "Cancer",
  "Chronic Respiratory Disease",
];

const nationalityOptions = [
  ...Object.values(nationalities.getNames("en")),
  "Other",
].sort((a, b) => a.localeCompare(b));

// Reads both the new structured format and old plain-text records.
const parseStructuredHistory = (value: string) => {
  if (!value) {
    return { selections: [] as string[], details: "" };
  }

  const selectionsMatch = value.match(/^Selections:\s*(.*)$/m);
  const detailsMatch = value.match(/^Details:\s*([\s\S]*)$/m);

  if (!selectionsMatch) {
    return {
      selections: [] as string[],
      details: value,
    };
  }

  return {
    selections: selectionsMatch[1]
      .split(";")
      .map((item) => item.trim())
      .filter(Boolean),
    details: detailsMatch?.[1]?.trim() || "",
  };
};

const formatStructuredHistory = (
  selections: string[],
  details: string,
) => {
  const selectedText = selections.join("; ");
  const cleanDetails = details.trim();

  if (!selectedText && !cleanDetails) return "";

  return [
    `Selections: ${selectedText}`,
    cleanDetails ? `Details: ${cleanDetails}` : "",
  ]
    .filter(Boolean)
    .join("\n");
};

// Supports both old free-text hospitalization records and new Yes/No values.
const parseHospitalization = (value: string) => {
  if (!value) {
    return { answer: "", details: "" };
  }

  if (value.trim().toLowerCase() === "no") {
    return { answer: "No", details: "" };
  }

  if (value.trim().toLowerCase().startsWith("yes")) {
    return {
      answer: "Yes",
      details: value
        .replace(/^yes\s*/i, "")
        .replace(/^details:\s*/i, "")
        .trim(),
    };
  }

  return {
    answer: "Yes",
    details: value,
  };
};

const formatHospitalization = (
  answer: string,
  details: string,
) => {
  if (answer === "No") return "No";
  if (answer === "Yes") {
    return details.trim()
      ? `Yes\nDetails: ${details.trim()}`
      : "Yes";
  }
  return "";
};

type InsuranceCategory =
  | "government"
  | "private_hmo"
  | "private_insurance"
  | "none"
  | "other";

const getInsuranceCategory = (value: string): InsuranceCategory => {
  if (value.startsWith("PhilHealth")) return "government";

  if (
    ["Maxicare", "Intellicare", "Medicard", "PhilCare", "iCare", "Avega"].includes(value) ||
    value.startsWith("Other HMO:")
  ) {
    return "private_hmo";
  }

  if (
    ["Pacific Cross", "Manulife", "Sun Life"].includes(value) ||
    value.startsWith("Other Private Insurance:")
  ) {
    return "private_insurance";
  }

  if (value === "No Insurance / Self-Pay") return "none";

  return value ? "other" : "government";
};

const PatientInformationForm = ({
  user,
  profile,
}: PatientInformationFormProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const patientType =
    searchParams.get("patientType") === "other" ? "other" : "self";

  const appointmentType =
    searchParams.get("appointmentType") === "teleconsultation"
      ? "teleconsultation"
      : "clinic";

  const isSchedulingForOther = patientType === "other";

  const [language, setLanguage] = useState<Language>("en");

  useEffect(() => {
    const savedLanguage = Cookies.get("pulmocare-language");

    if (
      savedLanguage === "en" ||
      savedLanguage === "tl" ||
      savedLanguage === "ceb"
    ) {
      setLanguage(savedLanguage);
    }

    const handleLanguageChange = () => {
      const currentLanguage = Cookies.get("pulmocare-language");

      if (
        currentLanguage === "en" ||
        currentLanguage === "tl" ||
        currentLanguage === "ceb"
      ) {
        setLanguage(currentLanguage);
      }
    };

    window.addEventListener("pulmocare-language-change", handleLanguageChange);

    return () => {
      window.removeEventListener(
        "pulmocare-language-change",
        handleLanguageChange,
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

  const [firstName, setFirstName] = useState(
    patientType === "self" ? profile?.firstName || "" : "",
  );

  const [middleName, setMiddleName] = useState(
    patientType === "self" ? profile?.middleName || "" : "",
  );

  const [lastName, setLastName] = useState(
    patientType === "self" ? profile?.lastName || "" : "",
  );

  const [suffix, setSuffix] = useState(
    patientType === "self" ? profile?.suffix || "" : "",
  );

  const [phone, setPhone] = useState(
    patientType === "self" ? profile?.phone || "" : "",
  );

  const [dateOfBirth, setDateOfBirth] = useState(
    patientType === "self" ? profile?.dateOfBirth || "" : "",
  );

  const [gender, setGender] = useState(
    patientType === "self" ? profile?.gender || "" : "",
  );

  const [civilStatus, setCivilStatus] = useState(
    patientType === "self" ? profile?.civilStatus || "" : "",
  );

  const [nationality, setNationality] = useState(
    patientType === "self" ? profile?.nationality || "" : "",
  );

  // =====================================================
// PHILIPPINE ADDRESS
// =====================================================

  const [regionOptions, setRegionOptions] = useState<PSGCOption[]>([]);
  const [provinceOptions, setProvinceOptions] = useState<PSGCOption[]>([]);
  const [localityOptions, setLocalityOptions] = useState<PSGCOption[]>([]);
  const [barangayOptions, setBarangayOptions] = useState<PSGCOption[]>([]);

  const [regionCode, setRegionCode] = useState("");
  const [provinceCode, setProvinceCode] = useState("");
  const [localityCode, setLocalityCode] = useState("");
  const [barangayCode, setBarangayCode] = useState("");

  const NO_PROVINCE = "__NO_PROVINCE__";

useEffect(() => {
  setRegionOptions([...philippines.regions()]);
}, []);

const handleRegionChange = async (code: string) => {
  setRegionCode(code);
  setProvinceCode("");
  setLocalityCode("");
  setBarangayCode("");

  setProvinceOptions([]);
  setLocalityOptions([]);
  setBarangayOptions([]);

  if (!code) return;

  try {
    const [provinces, regionLocalities] = await Promise.all([
      philippines.provinces(code),
      philippines.localities(code),
    ]);

    const options: PSGCOption[] = [...provinces];

    // Include cities and municipalities directly under the region.
    if (regionLocalities.length > 0) {
      options.unshift({
        psgc_code: NO_PROVINCE,
        name: "Independent City / Municipality (No Province)",
      });
    }

    setProvinceOptions(options);

    // If the region has no provinces, automatically select
    // the no-province option and display its localities.
    if (provinces.length === 0) {
      setProvinceCode(NO_PROVINCE);
      setLocalityOptions(regionLocalities);
    }
  } catch (error) {
    console.error("Failed to load region information:", error);
  }
};

const handleProvinceChange = async (code: string) => {
  setProvinceCode(code);
  setLocalityCode("");
  setBarangayCode("");

  setLocalityOptions([]);
  setBarangayOptions([]);

  if (!code) return;

  try {
    const parentCode = code === NO_PROVINCE ? regionCode : code;
    const localities = await philippines.localities(parentCode);

    setLocalityOptions(localities);
  } catch (error) {
    console.error("Failed to load cities and municipalities:", error);
  }
};

const handleLocalityChange = async (code: string) => {
  setLocalityCode(code);
  setBarangayCode("");
  setBarangayOptions([]);

  if (!code) return;

  try {
    const barangays = await philippines.barangays(code);
    setBarangayOptions(barangays);
  } catch (error) {
    console.error("Failed to load barangays:", error);
  }
};

  // =====================================================
  // RELATIONSHIP
  // =====================================================

  const [relationshipToAccount, setRelationshipToAccount] = useState("");

  // =====================================================
  // EMERGENCY CONTACT
  // =====================================================

  const [emergencyContactName, setEmergencyContactName] = useState(
    patientType === "self" ? profile?.emergencyContactName || "" : "",
  );

  const [emergencyContactRelationship, setEmergencyContactRelationship] =
    useState(
      patientType === "self" ? profile?.emergencyContactRelationship || "" : "",
    );

  const [emergencyContactPhone, setEmergencyContactPhone] = useState(
    patientType === "self" ? profile?.emergencyContactPhone || "" : "",
  );

  // =====================================================
  // INSURANCE
  // =====================================================

  const [insurance, setInsurance] = useState(
    patientType === "self" ? profile?.insurance || "" : "",
  );


const [insuranceCategory, setInsuranceCategory] =
  useState<InsuranceCategory>(() =>
    getInsuranceCategory(
      patientType === "self" ? profile?.insurance || "" : "",
    ),
  );

const [insuranceOther, setInsuranceOther] = useState("");


  // =====================================================
  // MEDICAL HISTORY
  // =====================================================

  const [conditionSelections, setConditionSelections] = useState<string[]>([]);
  const [conditionDetails, setConditionDetails] = useState("");

  const [allergySelections, setAllergySelections] = useState<string[]>([]);
  const [allergyDetails, setAllergyDetails] = useState("");

  const [medications, setMedications] = useState(
    patientType === "self" ? profile?.medications || "" : "",
  );

  const [hospitalizationAnswer, setHospitalizationAnswer] = useState("");
  const [hospitalizationDetails, setHospitalizationDetails] = useState("");

  const [familyHistorySelections, setFamilyHistorySelections] = useState<string[]>([]);
  const [familyHistoryDetails, setFamilyHistoryDetails] = useState("");

  const [additionalInformation, setAdditionalInformation] = useState(
    patientType === "self" ? profile?.additionalInformation || "" : "",
  );


  // =====================================================
  // CONSENT
  // =====================================================

  const [privacyConsent, setPrivacyConsent] = useState(
    patientType === "self" ? profile?.privacyConsent || false : false,
  );

  const [healthInformationConsent, setHealthInformationConsent] = useState(
    patientType === "self" ? profile?.healthInformationConsent || false : false,
  );

  const [informationAccuracy, setInformationAccuracy] = useState(
    patientType === "self" ? profile?.informationAccuracy || false : false,
  );

  const [saving, setSaving] = useState(false);

  // =====================================================
  // SYNC FORM WHEN APPOINTMENT TYPE CHANGES
  // =====================================================

  
useEffect(() => {
  if (patientType === "self") {
    // =========================================
    // LOAD PERSONAL INFORMATION
    // =========================================
    setFirstName(profile?.firstName || "");
    setMiddleName(profile?.middleName || "");
    setLastName(profile?.lastName || "");
    setSuffix(profile?.suffix || "");
    setPhone(profile?.phone || "");
    setDateOfBirth(profile?.dateOfBirth || "");
    setGender(profile?.gender || "");
    setCivilStatus(profile?.civilStatus || "");
    setNationality(profile?.nationality || "");

    // =========================================
    // LOAD EMERGENCY CONTACT
    // =========================================
    setEmergencyContactName(profile?.emergencyContactName || "");
    setEmergencyContactRelationship(
      profile?.emergencyContactRelationship || "",
    );
    setEmergencyContactPhone(profile?.emergencyContactPhone || "");

    // =========================================
    // LOAD INSURANCE
    // =========================================
    setInsurance(profile?.insurance || "");
    setInsuranceCategory(
      getInsuranceCategory(profile?.insurance || ""),
    );
    setInsuranceOther("");

    // =========================================
    // LOAD MEDICAL CONDITIONS
    // =========================================
    const savedConditions = parseStructuredHistory(
      profile?.conditions || "",
    );

    setConditionSelections(savedConditions.selections);
    setConditionDetails(savedConditions.details);

    // =========================================
    // LOAD ALLERGIES
    // =========================================
    const savedAllergies = parseStructuredHistory(
      profile?.allergies || "",
    );

    setAllergySelections(savedAllergies.selections);
    setAllergyDetails(savedAllergies.details);

    // =========================================
    // LOAD CURRENT MEDICATIONS
    // =========================================
    setMedications(profile?.medications || "");

    // =========================================
    // LOAD PREVIOUS HOSPITALIZATION
    // =========================================
    const savedHospitalization = parseHospitalization(
      profile?.previousHospitalization || "",
    );

    setHospitalizationAnswer(savedHospitalization.answer);
    setHospitalizationDetails(savedHospitalization.details);

    // =========================================
    // LOAD FAMILY MEDICAL HISTORY
    // =========================================
    const savedFamilyHistory = parseStructuredHistory(
      profile?.familyMedicationHistory || "",
    );

    setFamilyHistorySelections(savedFamilyHistory.selections);
    setFamilyHistoryDetails(savedFamilyHistory.details);

    // =========================================
    // LOAD ADDITIONAL INFORMATION
    // =========================================
    setAdditionalInformation(profile?.additionalInformation || "");

    // =========================================
    // LOAD CONSENTS
    // =========================================
    setPrivacyConsent(profile?.privacyConsent || false);
    setHealthInformationConsent(
      profile?.healthInformationConsent || false,
    );
    setInformationAccuracy(profile?.informationAccuracy || false);

    // Relationship is only needed for someone else.
    setRelationshipToAccount("");
  } else {
    // =========================================
    // CLEAR PERSONAL INFORMATION
    // =========================================
    setFirstName("");
    setMiddleName("");
    setLastName("");
    setSuffix("");
    setPhone("");
    setDateOfBirth("");
    setGender("");
    setCivilStatus("");
    setNationality("");

    // =========================================
    // CLEAR RELATIONSHIP
    // =========================================
    setRelationshipToAccount("");

    // =========================================
    // CLEAR EMERGENCY CONTACT
    // =========================================
    setEmergencyContactName("");
    setEmergencyContactRelationship("");
    setEmergencyContactPhone("");

    // =========================================
    // CLEAR INSURANCE
    // =========================================
    setInsurance("");
    setInsuranceCategory("government");
    setInsuranceOther("");

    // =========================================
    // CLEAR MEDICAL HISTORY
    // =========================================
    setConditionSelections([]);
    setConditionDetails("");

    setAllergySelections([]);
    setAllergyDetails("");

    setMedications("");

    setHospitalizationAnswer("");
    setHospitalizationDetails("");

    setFamilyHistorySelections([]);
    setFamilyHistoryDetails("");

    setAdditionalInformation("");

    // =========================================
    // CLEAR CONSENTS
    // =========================================
    setPrivacyConsent(false);
    setHealthInformationConsent(false);
    setInformationAccuracy(false);
  }
}, [patientType, profile]);


  // =====================================================
  // SUBMIT
  // =====================================================

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!privacyConsent || !healthInformationConsent || !informationAccuracy) {
      alert(t.requiredConsent);
      return;
    }

    if (isSchedulingForOther && !relationshipToAccount.trim()) {
      alert(t.relationshipRequired);
      return;
    }

    const selectedRegion = regionOptions.find(
  (item) => item.psgc_code === regionCode,
);

const selectedProvince = provinceOptions.find(
  (item) => item.psgc_code === provinceCode,
);

const selectedLocality = localityOptions.find(
  (item) => item.psgc_code === localityCode,
);

const selectedBarangay = barangayOptions.find(
  (item) => item.psgc_code === barangayCode,
);

if (
  !selectedRegion ||
  !selectedProvince ||
  !selectedLocality ||
  !selectedBarangay
) {
  alert("Please complete all four address fields.");
  return;
}

const formattedAddress = [
  selectedRegion.name,
  selectedProvince.psgc_code === NO_PROVINCE
    ? ""
    : selectedProvince.name,
  selectedLocality.name,
  selectedBarangay.name,
]
  .filter(Boolean)
  .join(", ");

    try {
      setSaving(true);

      // ==================================================
      // SOMEONE ELSE
      // ==================================================

      
        if (isSchedulingForOther) {
          const result = await saveAdditionalPatient({
            // PERSONAL INFORMATION
            firstName,
            middleName,
            lastName,
            suffix,
            dateOfBirth,
            gender,
            civilStatus,
            nationality,
            phone,
            address: formattedAddress,

            // RELATIONSHIP
            relationshipToAccount: relationshipToAccount.trim(),

            // EMERGENCY CONTACT
            emergencyContactName,
            emergencyContactRelationship,
            emergencyContactPhone,

            // INSURANCE
            insurance,

            // MEDICAL HISTORY
            conditions: formatStructuredHistory(
              conditionSelections,
              conditionDetails,
            ),

            allergies: formatStructuredHistory(
              allergySelections,
              allergyDetails,
            ),

            medications,

            previousHospitalization: formatHospitalization(
              hospitalizationAnswer,
              hospitalizationDetails,
            ),

            familyMedicationHistory: formatStructuredHistory(
              familyHistorySelections,
              familyHistoryDetails,
            ),

            additionalInformation,

            // CONSENT
            privacyConsent,
            healthInformationConsent,
            informationAccuracy,
          });

          const patientId = result.patient.$id;

          router.push(
            `/appointment/schedule?patientId=${encodeURIComponent(
              patientId,
            )}&patientType=other&appointmentType=${appointmentType}`,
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
        address: formattedAddress,

        emergencyContactName,
        emergencyContactRelationship,
        emergencyContactPhone,

        insurance,

        conditions: formatStructuredHistory(
        conditionSelections,
        conditionDetails,
      ),

      allergies: formatStructuredHistory(
        allergySelections,
        allergyDetails,
      ),

      medications,

      previousHospitalization: formatHospitalization(
        hospitalizationAnswer,
        hospitalizationDetails,
      ),

      familyMedicationHistory: formatStructuredHistory(
        familyHistorySelections,
        familyHistoryDetails,
      ),

      additionalInformation,

        privacyConsent,
        healthInformationConsent,
        informationAccuracy,
      });

      router.push(
        `/appointment/schedule?patientType=self&appointmentType=${appointmentType}`,
      );

      router.refresh();
    } catch (error: any) {
      console.error("Patient information save error:", error);

      alert(error?.message || t.saveError);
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
                        <span className="ml-1 text-red-500">*</span>
                      </label>

                      <input
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                        className={inputClass}
                      />
                    </div>

                    {/* MIDDLE NAME */}
                    <div className="sm:col-span-3 lg:col-span-3">
                      <label className={labelClass}>{t.middleName}</label>

                      <input
                        value={middleName}
                        onChange={(e) => setMiddleName(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    {/* LAST NAME */}
                    <div className="sm:col-span-4 lg:col-span-3">
                      <label className={labelClass}>
                        {t.lastName}
                        <span className="ml-1 text-red-500">*</span>
                      </label>

                      <input
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                        className={inputClass}
                      />
                    </div>

                    {/* SUFFIX */}
                    <div className="sm:col-span-2 lg:col-span-2">
                      <label className={labelClass}>{t.suffix}</label>

                      <select
                        value={suffix}
                        onChange={(e) => setSuffix(e.target.value)}
                        className={inputClass}
                      >
                        <option value="">{t.none}</option>
                        <option value="Jr.">Jr.</option>
                        <option value="Sr.">Sr.</option>
                        <option value="II">II</option>
                        <option value="III">III</option>
                        <option value="IV">IV</option>
                      </select>
                    </div>

                    {/* DATE OF BIRTH */}
                    <div className="sm:col-span-3 lg:col-span-3">
                      <label className={labelClass}>
                        {t.dateOfBirth}
                        <span className="ml-1 text-red-500">*</span>
                      </label>

                      <div className="relative">
                        <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                        <input
                          type="date"
                          value={dateOfBirth}
                          onChange={(e) => setDateOfBirth(e.target.value)}
                          required
                          className={`${inputClass} pl-10`}
                        />
                      </div>
                    </div>

                    {/* GENDER */}
                    <div className="sm:col-span-3 lg:col-span-3">
                      <label className={labelClass}>
                        {t.gender}
                        <span className="ml-1 text-red-500">*</span>
                      </label>

                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        required
                        className={inputClass}
                      >
                        <option value="">{t.selectGender}</option>

                        {genderOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* CIVIL STATUS */}
                    <div className="sm:col-span-3 lg:col-span-3">
                      <label className={labelClass}>
                        {t.civilStatus}
                        <span className="ml-1 text-red-500">*</span>
                      </label>

                      <select
                        value={civilStatus}
                        onChange={(e) => setCivilStatus(e.target.value)}
                        required
                        className={inputClass}
                      >
                        <option value="">{t.selectCivilStatus}</option>

                        {civilStatusOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* NATIONALITY */}
                    <div className="sm:col-span-3 lg:col-span-3">
                      <label className={labelClass}>
                        {t.nationality}
                        <span className="ml-1 text-red-500">*</span>
                      </label>

                      <select
                        value={nationality}
                        onChange={(e) => setNationality(e.target.value)}
                        required
                        className={inputClass}
                      >
                        <option value="">{t.selectNationality}</option>

                        {nationalityOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* PHONE NUMBER AND RELATIONSHIP */}
                    <div className="sm:col-span-3 lg:col-span-4 space-y-5">
                      {/* CONTACT PHONE */}
                      <div>
                        <label className={labelClass}>
                          {t.phone}
                          <span className="ml-1 text-red-500">*</span>
                        </label>

                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            required
                            className={`${inputClass} pl-10`}
                          />
                        </div>
                      </div>

                      {/* RELATIONSHIP - ONLY FOR SOMEONE ELSE */}
                      {isSchedulingForOther && (
                        <div>
                          <label className={labelClass}>
                            {t.relationshipTitle}
                            <span className="ml-1 text-red-500">*</span>
                          </label>

                          <select
                            value={relationshipToAccount}
                            onChange={(e) => setRelationshipToAccount(e.target.value)}
                            required
                            className={inputClass}
                          >
                            <option value="">Select relationship</option>
                            <option value="parent">Parent</option>
                            <option value="spouse">Spouse</option>
                            <option value="son">Son</option>
                            <option value="daughter">Daughter</option>
                            <option value="sibling">Sibling</option>
                            <option value="guardian">Guardian</option>
                            <option value="grandparent">Grandparent</option>
                            <option value="grandchild">Grandchild</option>
                            <option value="relative">Other Relative</option>
                            <option value="friend">Friend</option>
                          </select>
                        </div>
                      )}
                    </div>

                    {/* ADDRESS */}
                    {/* PHILIPPINE ADDRESS */}
                    <div className="sm:col-span-6 lg:col-span-8">
                      <label className={labelClass}>
                        {t.address}
                        <span className="ml-1 text-red-500">*</span>
                      </label>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                        {/* REGION */}
                        <select
                          value={regionCode}
                          onChange={(e) => handleRegionChange(e.target.value)}
                          required
                          className={inputClass}
                        >
                          <option value="">Select Region</option>

                          {regionOptions.map((region) => (
                            <option key={region.psgc_code} value={region.psgc_code}>
                              {region.name}
                            </option>
                          ))}
                        </select>

                        {/* PROVINCE */}
                        <select
                          value={provinceCode}
                          onChange={(e) => handleProvinceChange(e.target.value)}
                          disabled={!regionCode}
                          required
                          className={inputClass}
                        >
                          <option value="">Select Province</option>

                          {provinceOptions.map((province) => (
                            <option key={province.psgc_code} value={province.psgc_code}>
                              {province.name}
                            </option>
                          ))}
                        </select>

                        {/* CITY / MUNICIPALITY */}
                        <select
                          value={localityCode}
                          onChange={(e) => handleLocalityChange(e.target.value)}
                          disabled={!provinceCode}
                          required
                          className={inputClass}
                        >
                          <option value="">Select City / Municipality</option>

                          {localityOptions.map((locality) => (
                            <option key={locality.psgc_code} value={locality.psgc_code}>
                              {locality.name}
                            </option>
                          ))}
                        </select>

                        {/* BARANGAY */}
                        <select
                          value={barangayCode}
                          onChange={(e) => setBarangayCode(e.target.value)}
                          disabled={!localityCode}
                          required
                          className={inputClass}
                        >
                          <option value="">Select Barangay</option>

                          {barangayOptions.map((barangay) => (
                            <option key={barangay.psgc_code} value={barangay.psgc_code}>
                              {barangay.name}
                            </option>
                          ))}
                        </select>

                      </div>
                    </div>
                   

                    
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
                      {/* CONTACT NAME - FULL WIDTH */}
                      <div className="sm:col-span-6">
                        <label className={labelClass}>
                          {t.emergencyName}
                          <span className="ml-1 text-red-500">*</span>
                        </label>

                        <input
                          value={emergencyContactName}
                          onChange={(e) => setEmergencyContactName(e.target.value)}
                          required
                          className={inputClass}
                        />
                      </div>

                      {/* CONTACT PHONE - LEFT */}
                      <div className="sm:col-span-3">
                        <label className={labelClass}>
                          {t.emergencyPhone}
                          <span className="ml-1 text-red-500">*</span>
                        </label>

                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                          <input
                            type="tel"
                            value={emergencyContactPhone}
                            onChange={(e) => setEmergencyContactPhone(e.target.value)}
                            required
                            className={`${inputClass} pl-10`}
                          />
                        </div>
                      </div>

                      {/* RELATIONSHIP - RIGHT */}
                      <div className="sm:col-span-3">
                        <label className={labelClass}>
                          {t.emergencyRelationship}
                          <span className="ml-1 text-red-500">*</span>
                        </label>

                        <select
                          value={emergencyContactRelationship}
                          onChange={(e) => setEmergencyContactRelationship(e.target.value)}
                          required
                          className={inputClass}
                        >
                          <option value="">Select relationship</option>
                          <option value="parent">Parent</option>
                          <option value="spouse">Spouse</option>
                          <option value="son">Son</option>
                          <option value="daughter">Daughter</option>
                          <option value="sibling">Sibling</option>
                          <option value="guardian">Guardian</option>
                          <option value="grandparent">Grandparent</option>
                          <option value="grandchild">Grandchild</option>
                          <option value="relative">Other Relative</option>
                          <option value="friend">Friend</option>
                          
                        </select>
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

                      
                        <div className="space-y-4">
                          {/* COVERAGE CATEGORY */}
                          <div>
                            <label className={labelClass}>
                              Insurance / Healthcare Coverage
                            </label>

                            <select
                              value={insuranceCategory}
                              onChange={(e) => {
                                const category = e.target.value as InsuranceCategory;

                                setInsuranceCategory(category);
                                setInsuranceOther("");

                                setInsurance(
                                  category === "none" ? "No Insurance / Self-Pay" : "",
                                );
                              }}
                              className={inputClass}
                            >
                              <option value="government">Government Program</option>
                              <option value="private_hmo">Private HMO</option>
                              <option value="private_insurance">Private Health Insurance</option>
                              <option value="none">No Insurance / Self-Pay</option>
                              <option value="other">Other</option>
                            </select>
                          </div>

                          {/* GOVERNMENT PROGRAM */}
                          {insuranceCategory === "government" && (
                            <div>
                              <label className={labelClass}>Government Coverage</label>

                              <select
                                value={insurance}
                                onChange={(e) => setInsurance(e.target.value)}
                                className={inputClass}
                              >
                                <option value="">Select government coverage</option>
                                <option value="PhilHealth – YAKAP (Naval Doctors)">
                                  PhilHealth – YAKAP (Naval Doctors)
                                </option>
                                <option value="PhilHealth – YAKAP (Other Healthcare Provider)">
                                  PhilHealth – YAKAP (Other Healthcare Provider)
                                </option>
                                <option value="PhilHealth – Not Yet Registered in YAKAP">
                                  PhilHealth – Not Yet Registered in YAKAP
                                </option>
                              </select>
                            </div>
                          )}

                          {/* PRIVATE HMO */}
                          {insuranceCategory === "private_hmo" && (
                            <div>
                              <label className={labelClass}>HMO Provider</label>

                              <select
                                value={insurance}
                                onChange={(e) => {
                                  setInsurance(e.target.value);
                                  setInsuranceOther("");
                                }}
                                className={inputClass}
                              >
                                <option value="">Select HMO provider</option>
                                <option value="Maxicare">Maxicare</option>
                                <option value="Intellicare">Intellicare</option>
                                <option value="Medicard">Medicard</option>
                                <option value="PhilCare">PhilCare</option>
                                <option value="iCare">iCare</option>
                                <option value="Avega">Avega</option>
                               
                              </select>

                              {insurance === "Other HMO:" && (
                                <input
                                  value={insuranceOther}
                                  onChange={(e) => {
                                    setInsuranceOther(e.target.value);
                                    setInsurance(`Other HMO: ${e.target.value}`);
                                  }}
                                  placeholder="Enter HMO provider"
                                  className={`${inputClass} mt-3`}
                                />
                              )}
                            </div>
                          )}

                          {/* PRIVATE HEALTH INSURANCE */}
                          {insuranceCategory === "private_insurance" && (
                            <div>
                              <label className={labelClass}>Insurance Provider</label>

                              <select
                                value={insurance}
                                onChange={(e) => {
                                  setInsurance(e.target.value);
                                  setInsuranceOther("");
                                }}
                                className={inputClass}
                              >
                                <option value="">Select insurance provider</option>
                                <option value="Pacific Cross">Pacific Cross</option>
                                <option value="Manulife">Manulife</option>
                                <option value="Sun Life">Sun Life</option>
                                
                              </select>

                              {insurance === "Other Private Insurance:" && (
                                <input
                                  value={insuranceOther}
                                  onChange={(e) => {
                                    setInsuranceOther(e.target.value);
                                    setInsurance(`Other Private Insurance: ${e.target.value}`);
                                  }}
                                  placeholder="Enter insurance provider"
                                  className={`${inputClass} mt-3`}
                                />
                              )}
                            </div>
                          )}

                          {/* OTHER */}
                          {insuranceCategory === "other" && (
                            <div>
                              <label className={labelClass}>Specify Healthcare Coverage</label>

                              <input
                                value={insuranceOther}
                                onChange={(e) => {
                                  setInsuranceOther(e.target.value);
                                  setInsurance(`Other: ${e.target.value}`);
                                }}
                                placeholder="Enter insurance or healthcare coverage"
                                className={inputClass}
                              />
                            </div>
                          )}
                        </div>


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

                  
                  {/* MEDICAL CONDITIONS */}
                  <div className="mb-6">
                    <label className={labelClass}>Existing Medical Conditions</label>

                    {/* FIRST FIVE ROWS */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {medicalConditionOptions
                        .filter((condition) => condition !== "Cancer")
                        .map((condition) => (
                          <label
                            key={condition}
                            className="flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-300"
                          >
                            <input
                              type="checkbox"
                              checked={conditionSelections.includes(condition)}
                              onChange={(e) => {
                                setConditionSelections((prev) =>
                                  e.target.checked
                                    ? [...prev, condition]
                                    : prev.filter((item) => item !== condition)
                                );
                              }}
                              className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
                            />
                            <span>{condition}</span>
                          </label>
                        ))}
                    </div>

                    {/* CANCER AND MANUAL ENTRY */}
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-start">
                      {/* CANCER - LEFT COLUMN */}
                      <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <input
                          type="checkbox"
                          checked={conditionSelections.includes("Cancer")}
                          onChange={(e) => {
                            setConditionSelections((prev) =>
                              e.target.checked
                                ? [...prev, "Cancer"]
                                : prev.filter((item) => item !== "Cancer")
                            );
                          }}
                          className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
                        />
                        <span>Cancer</span>
                      </label>

                      {/* MANUAL ENTRY - RIGHT COLUMN */}
                      <textarea
                        value={conditionDetails}
                        onChange={(e) => setConditionDetails(e.target.value)}
                        placeholder="Specify other medical conditions..."
                        rows={1}
                        className="w-full resize-none rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition-all placeholder:text-gray-400 focus:border-red-400 focus:ring-2 focus:ring-red-100 dark:border-dark-500 dark:bg-dark-300 dark:text-white"
                      />
                    </div>
                  </div>


                  {/* ALLERGIES */}
                  <div className="mb-6">
                    <label className={labelClass}>Allergies</label>
                    <textarea
                      value={allergyDetails}
                      onChange={(e) => setAllergyDetails(e.target.value)}
                      placeholder="Example: Penicillin - skin rash; Seafood - difficulty breathing. Type 'N/A' if no known allergies."
                      className={textareaClass}
                      rows={3}
                    />
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      List any known allergies and the reactions experienced. If no known allergies Type &quot;N/A&quot;.
                    </p>
                  </div>

                  {/* CURRENT MEDICATIONS */}
                  <div className="mb-6">
                    <label className={labelClass}>Current Medications</label>
                    <textarea
                      value={medications}
                      onChange={(e) => setMedications(e.target.value)}
                      placeholder="Example: Losartan - 50 mg - once daily"
                      className={textareaClass}
                      rows={3}
                    />
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Include the medication name, dosage, and frequency if known.
                    </p>
                  </div>

                  {/* PREVIOUS HOSPITALIZATION */}
                  <div className="mb-6">
                    <label className={labelClass}>Previous Hospitalization</label>
                    <select
                      value={hospitalizationAnswer}
                      onChange={(e) => {
                        setHospitalizationAnswer(e.target.value);
                        if (e.target.value !== "Yes") {
                          setHospitalizationDetails("");
                        }
                      }}
                      className={inputClass}
                    >
                      <option value="">Select an answer</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>

                    {hospitalizationAnswer === "Yes" && (
                      <div className="mt-3">
                        <label className={labelClass}>Hospitalization Details</label>
                        <textarea
                          value={hospitalizationDetails}
                          onChange={(e) => setHospitalizationDetails(e.target.value)}
                          placeholder="Provide the reason, approximate date, or other relevant details..."
                          className={textareaClass}
                          rows={3}
                        />
                      </div>
                    )}
                  </div>

                  {/* FAMILY MEDICAL HISTORY */}
                  <div className="mb-6">
                    <label className={labelClass}>Family Medical History</label>
                    <textarea
                      value={familyHistoryDetails}
                      onChange={(e) => setFamilyHistoryDetails(e.target.value)}
                      placeholder="Example: Father - Hypertension; Mother - Diabetes; Grandparent - Heart Disease. Type 'N/A' if none."
                      className={textareaClass}
                      rows={3}
                    />
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      List relevant medical conditions among your family members and specify their relationship to you. If none, enter N/A.
                    </p>
                  </div>

                  {/* ADDITIONAL INFORMATION */}
                  <div>
                    <label className={labelClass}>
                      Additional Medical Information
                    </label>
                    <textarea
                      value={additionalInformation}
                      onChange={(e) => setAdditionalInformation(e.target.value)}
                      placeholder="Enter any other relevant medical information..."
                      className={textareaClass}
                      rows={4}
                    />
                  </div>
                </section>
                

                {/* ================= CONSENT ================= */}
                <section className="bg-gray-50/70 px-5 py-7 sm:px-7 dark:bg-dark-300/40">
                  <div className="max-w-3xl">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-yellow-400 text-white shadow-sm">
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
                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={privacyConsent}
                          onChange={(e) => setPrivacyConsent(e.target.checked)}
                          className="mt-1 h-4 w-4 shrink-0 accent-red-500"
                        />
                        <span className="text-xs leading-5 text-gray-600 dark:text-gray-300">
                          {t.privacyConsent}
                        </span>
                      </label>

                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={healthInformationConsent}
                          onChange={(e) => setHealthInformationConsent(e.target.checked)}
                          className="mt-1 h-4 w-4 shrink-0 accent-red-500"
                        />
                        <span className="text-xs leading-5 text-gray-600 dark:text-gray-300">
                          {t.healthInformationConsent}
                        </span>
                      </label>

                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={informationAccuracy}
                          onChange={(e) => setInformationAccuracy(e.target.checked)}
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
                      {saving ? t.saving : t.save}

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
