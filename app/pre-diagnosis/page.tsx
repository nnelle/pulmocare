
"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";

import en from "@/lib/i18n/en";
import tl from "@/lib/i18n/tl";
import ceb from "@/lib/i18n/ceb";

import PredictionResultModal from "@/components/PredictionResultModal";
import Navbar from "@/components/navbar";
import Footer from "@/components/Footer";
import PatientTopbar from "@/components/PatientTopbar";

import type { SymptomAnswers } from "@/lib/prediagnosis1/symptoms";
import {
  startPrediagnosis,
  updatePrediagnosisAnswers,
  completePrediagnosis,
} from "@/lib/prediagnosis1";

type Language = "en" | "tl" | "ceb";

const translations = { en, tl, ceb };

type PredictionResult = {
  success: boolean;
  status: string;
  can_predict: boolean;
  prediction: string | null;
  disease_match_score: number;
  match_level?: "LOW" | "MODERATE" | "HIGH";
  matched_diseases?: {
    disease: string;
    displayName: string;
    score: number;
    matchLevel: "LOW" | "MODERATE" | "HIGH";
    matchedSymptoms: string[];
    negativeSymptoms: string[];
  }[];
  message: string;
  red_flag_matches?: string[];
  triage?: {
    level: string;
    red_flag: boolean;
    respiratory_symptoms: boolean;
  };
};

type PendingPrediction = {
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
  savedAt?: string;
};

type AssessmentStep =
  | "cough"
  | "coughDuration"
  | "coughDescription"
  | "fever"
  | "feverSeverity"
  | "chestPain"
  | "fatigue"
  | "breathing"
  | "suddenOnset"
  | "otherSymptoms";

type Option<T extends string> = {
  value: T;
  label: Record<Language, string>;
};

type BreathingSymptom =
  SymptomAnswers["breathingSymptoms"][number];

type OtherSymptom =
  SymptomAnswers["otherSymptoms"][number];

type SuddenOnsetSymptom =
  SymptomAnswers["suddenOnsetSymptoms"][number];

const breathingOptions: Option<BreathingSymptom>[] = [
  {
    value: "difficulty_breathing",
    label: {
      en: "Difficulty breathing",
      tl: "Hirap sa paghinga",
      ceb: "Lisod ang pagginhawa",
    },
  },
  {
    value: "rapid_breathing",
    label: {
      en: "Rapid breathing",
      tl: "Mabilis na paghinga",
      ceb: "Paspas nga pagginhawa",
    },
  },
  {
    value: "wheezing",
    label: {
      en: "Whistling sound when breathing",
      tl: "May tunog o sipol kapag humihinga",
      ceb: "Naay tingog o sipol inig ginhawa",
    },
  },
];

const suddenOnsetOptions: Option<SuddenOnsetSymptom>[] = [
  {
    value: "sore_throat",
    label: {
      en: "Sore throat",
      tl: "Pananakit ng lalamunan",
      ceb: "Sakit sa tutunlan",
    },
  },
  {
    value: "runny_or_stuffy_nose",
    label: {
      en: "Runny or stuffy nose",
      tl: "Sipon o baradong ilong",
      ceb: "Sip-on o baradong ilong",
    },
  },
  {
    value: "body_aches",
    label: {
      en: "Body aches",
      tl: "Pananakit ng katawan",
      ceb: "Kasakit sa lawas",
    },
  },
  {
    value: "headache",
    label: {
      en: "Headache",
      tl: "Sakit ng ulo",
      ceb: "Sakit sa ulo",
    },
  },
];

const otherOptions: Option<OtherSymptom>[] = [
  {
    value: "night_sweats",
    label: {
      en: "Night sweats",
      tl: "Pagpapawis sa gabi",
      ceb: "Pagpang singot sa gabii",
    },
  },
  {
    value: "weight_loss",
    label: {
      en: "Unexplained weight loss",
      tl: "Hindi maipaliwanag na pagbaba ng timbang",
      ceb: "Walay klarong hinungdan nga pagniwang",
    },
  },
  {
    value: "loss_of_appetite",
    label: {
      en: "Loss of appetite",
      tl: "Kawalan ng gana kumain",
      ceb: "Walay gana mokaon",
    },
  },
  {
    value: "recent_cold_or_flu",
    label: {
      en: "Recent cold or flu",
      tl: "Kamakailang sipon o trangkaso",
      ceb: "Bag-ohay nga sip-on o trangkaso",
    },
  },
  {
    value: "chills",
    label: {
      en: "Chills",
      tl: "Panginginig",
      ceb: "Pangurog",
    },
  },
];

const stepNumber: Record<AssessmentStep, number> = {
  cough: 1,
  coughDuration: 1,
  coughDescription: 1,
  fever: 2,
  feverSeverity: 2,
  chestPain: 3,
  fatigue: 4,
  breathing: 5,
  suddenOnset: 6,
  otherSymptoms: 7,
};

export default function PreDiagnosisPage() {
  const [language, setLanguage] = useState<Language>("en");
  const [symptoms, setSymptoms] = useState("");
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);

  const [answers, setAnswers] = useState<SymptomAnswers>(
    () => startPrediagnosis().answers,
  );

  const [currentStep, setCurrentStep] =
    useState<AssessmentStep>("cough");

  const [assessmentStarted, setAssessmentStarted] = useState(false);

  const t = translations[language];

  // Load saved language.
  useEffect(() => {
    const savedLanguage = Cookies.get(
      "pulmocare-language",
    ) as Language;

    if (savedLanguage === "en" || savedLanguage === "tl" || savedLanguage === "ceb") {
      setLanguage(savedLanguage);
    }
  }, []);

  // Restore a guest's pending assessment after login or registration.
  useEffect(() => {
    try {
      const pendingData = sessionStorage.getItem(
        "pulmocare_pending_prediction",
      );

      if (!pendingData) return;

      const pending: PendingPrediction = JSON.parse(pendingData);

      if (
        typeof pending.status !== "string" ||
        typeof pending.confidence !== "number" ||
        typeof pending.symptoms !== "string" ||
        typeof pending.message !== "string"
      ) {
        console.error("Invalid pending prediction data.");
        return;
      }

      setSymptoms(pending.symptoms);

      setResult({
        success: true,
        status: pending.status.toLowerCase(),
        can_predict: Boolean(pending.prediction),
        prediction: pending.prediction,
        disease_match_score: pending.confidence,
        message: pending.message,
        matched_diseases: [],
        red_flag_matches: pending.redFlagMatches ?? [],
        triage: {
          level: pending.triageLevel || pending.status.toLowerCase(),
          red_flag: pending.redFlag ?? false,
          respiratory_symptoms: pending.respiratorySymptoms ?? false,
        },
      });

      setAnswers(startPrediagnosis().answers);
      setCurrentStep("cough");
      setAssessmentStarted(false);

      console.log("Pending PulmoCare assessment restored.");
    } catch (error) {
      console.error("Unable to restore pending assessment:", error);
    }
  }, []);

  // Listen for language changes.
  useEffect(() => {
    const handleLanguageChange = () => {
      const savedLanguage = Cookies.get(
        "pulmocare-language",
      ) as Language;

      if (savedLanguage === "en" || savedLanguage === "tl" || savedLanguage === "ceb") {
        setLanguage(savedLanguage);
      }
    };

    window.addEventListener(
      "pulmocare-language-change",
      handleLanguageChange,
    );

    return () => {
      window.removeEventListener(
        "pulmocare-language-change",
        handleLanguageChange,
      );
    };
  }, []);

  const text = (
    enText: string,
    tlText: string,
    cebText: string,
  ) => {
    if (language === "tl") return tlText;
    if (language === "ceb") return cebText;
    return enText;
  };

  const updateAnswer = (
    field: keyof SymptomAnswers,
    value: unknown,
  ) => {
    const updated = updatePrediagnosisAnswers(
      answers,
      { [field]: value } as Partial<SymptomAnswers>,
    );

    setAnswers(updated);
    return updated;
  };

  const goToNextStep = (currentAnswers: SymptomAnswers) => {
    switch (currentStep) {
      case "cough":
        setCurrentStep(
          currentAnswers.cough ? "coughDuration" : "fever"
        );
        break;

      case "coughDuration":
        setCurrentStep("coughDescription");
        break;

      case "coughDescription":
        setCurrentStep("fever");
        break;

      case "fever":
        setCurrentStep(
          currentAnswers.fever ? "feverSeverity" : "chestPain"
        );
        break;

      case "feverSeverity":
        setCurrentStep("chestPain");
        break;

      case "chestPain":
        setCurrentStep("fatigue");
        break;

      case "fatigue":
        setCurrentStep("breathing");
        break;

      case "breathing":
        setCurrentStep("suddenOnset");
        break;

      case "suddenOnset":
        setCurrentStep("otherSymptoms");
        break;

      case "otherSymptoms":
        finishAssessment();
    break;
    }
  };

  const handleSingleAnswer = (
    field: keyof SymptomAnswers,
    value: boolean | string,
  ) => {
    let normalizedValue = value;

    // Convert Yes/No strings into actual booleans.
    if (
      field === "cough" ||
      field === "fever" ||
      field === "chestPain" ||
      field === "fatigue" ||
      field === "suddenOnsetSymptoms"
    ) {
      normalizedValue = value === "yes";
    }

    const updatedAnswers = updatePrediagnosisAnswers(
      answers,
      {
        [field]: normalizedValue,
      } as Partial<SymptomAnswers>,
    );

    setAnswers(updatedAnswers);
    goToNextStep(updatedAnswers);
  };

  const toggleBreathingSymptom = (value: BreathingSymptom) => {
    const current = answers.breathingSymptoms ?? [];

    const updated = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];

    updateAnswer("breathingSymptoms", updated);
  };

  const toggleSuddenOnsetSymptom = (value: SuddenOnsetSymptom) => {
  const current = answers.suddenOnsetSymptoms ?? [];

  const updated = current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value];

  updateAnswer("suddenOnsetSymptoms", updated);
};

  const toggleOtherSymptom = (value: OtherSymptom) => {
    const current = answers.otherSymptoms ?? [];

    const updated = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];

    updateAnswer("otherSymptoms", updated);
  };

  const finishAssessment = () => {
    const assessment = completePrediagnosis(answers);

    if (!assessment.isComplete) {
      return;
    }

    const hasReportedSymptoms = assessment.symptoms.length > 0;

    setIsPredicting(true);

    window.setTimeout(() => {
      const prediction = assessment.prediction;

      setSymptoms(assessment.symptoms.join(", "));

      setResult({
        success: true,
        status: prediction ? "completed" : "no_match",
        can_predict: Boolean(prediction),
        prediction: prediction?.disease ?? null,
        disease_match_score: prediction?.score ?? 0,
        match_level: prediction?.matchLevel,
        matched_diseases:
          prediction?.matchedDiseases.map((match) => ({
            disease: match.disease,
            displayName: match.displayName,
            score: match.score,
            matchLevel: match.matchLevel,
            matchedSymptoms: match.matchedSymptoms,
            negativeSymptoms: [],
          })) ?? [],
       message: prediction
        ? text(
            "The assessment has been completed. Your reported symptoms have been evaluated.",
            "Nakumpleto na ang pagsusuri. Sinuri na ang mga sintomas na iyong iniulat.",
            "Nahuman na ang assessment. Gisusi na ang mga sintomas nga imong gitaho.",
          )
        : hasReportedSymptoms
          ? text(
              "Based on the symptoms you provided, they may be related to a pulmonary infection. We recommend visiting Naval Doctors Healthcare Services for further evaluation and proper medical assessment.",
              "Batay sa mga sintomas na iyong ibinigay, maaaring may kaugnayan ang mga ito sa impeksyon sa baga. Inirerekomenda namin na bumisita ka sa Naval Doctors Healthcare Services para sa karagdagang pagsusuri at wastong medikal na pagtatasa..",
              "Base sa mga sintomas nga imong gihatag, posible nga may kalabotan kini sa impeksyon sa baga. Among girekomendar nga mobisita ka sa Naval Doctors Healthcare Services alang sa dugang nga pagsusi ug hustong medikal nga pagtimbang-timbang.",
            )
          : text(
              "No symptoms were reported that indicate a possible pulmonary infection. If you develop symptoms or have health concerns, consult a healthcare professional.",
              "Walang naiulat na mga sintomas na nagpapahiwatig ng posibleng impeksyon sa baga. Kung magkaroon ka ng mga sintomas o may alalahanin tungkol sa iyong kalusugan, kumonsulta sa isang healthcare professional.",
              "Walay gitaho nga mga sintomas nga nagpakita og posibleng impeksyon sa baga. Kung makasinati ka og mga sintomas o adunay kabalaka bahin sa imong kahimsog, konsultaha ang usa ka healthcare professional.",
            ),
        red_flag_matches: [],
        triage: {
          level: prediction ? "completed" : "no_match",
          red_flag: false,
          respiratory_symptoms:
            answers.breathingSymptoms.length > 0,
        },
      });

      setIsPredicting(false);
    }, 1500);
  };

    const handleContinue = () => {
      if (currentStep === "breathing") {
        setCurrentStep("suddenOnset");
        return;
      }

      if (currentStep === "suddenOnset") {
        setCurrentStep("otherSymptoms");
        return;
      }

      if (currentStep === "otherSymptoms") {
        finishAssessment();
      }
    };

  const resetAssessment = () => {
    setAnswers(startPrediagnosis().answers);
    setCurrentStep("cough");
    setSymptoms("");
    setResult(null);
    setAssessmentStarted(false);
  };

  const closeResult = () => {
    setResult(null);
  };

  const selectedTileClass = (selected: boolean) =>
    `flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
      selected
        ? "border-red-500 bg-red-50 text-red-700 ring-2 ring-red-500/10 dark:border-red-400 dark:bg-red-950/30 dark:text-red-300"
        : "border-gray-200 bg-white text-gray-700 hover:border-red-300 hover:bg-red-50/50 dark:border-dark-500 dark:bg-dark-300 dark:text-gray-200 dark:hover:border-red-500"
    }`;

  const renderSingleChoice = (
    options: {
      value: string;
      label: string;
    }[],
    field: keyof SymptomAnswers,
  ) => (
    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => handleSingleAnswer(field, option.value)}
          className={selectedTileClass(false)}
        >
          <span>{option.label}</span>
          <span className="ml-3 text-red-500">→</span>
        </button>
      ))}
    </div>
  );

  const renderMultiChoice = <T extends string>(
    options: Option<T>[],
    selectedValues: T[],
    onToggle: (value: T) => void,
  ) => (
    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
      {options.map((option) => {
        const selected = selectedValues.includes(option.value);

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onToggle(option.value)}
            className={selectedTileClass(selected)}
          >
            <span>{option.label[language]}</span>

            <span
              className={`ml-3 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs ${
                selected
                  ? "border-red-500 bg-red-500 text-white"
                  : "border-gray-300 text-transparent dark:border-gray-500"
              }`}
            >
              ✓
            </span>
          </button>
        );
      })}
    </div>
  );

  const questionContent = () => {
    switch (currentStep) {
      case "cough":
        return {
          title: text(
            "Are you currently experiencing a cough?",
            "Nakakaranas ka ba ngayon ng ubo?",
            "Naga-ubo ba ka karon?",
          ),
          description: text(
            "Select the answer that best describes your condition.",
            "Piliin ang sagot na pinakaangkop sa iyong kalagayan.",
            "Pilia ang tubag nga labing angay sa imong kahimtang.",
          ),
          content: renderSingleChoice(
            [
              {
                value: "yes",
                label: text("Yes", "Oo", "Oo"),
              },
              {
                value: "no",
                label: text("No", "Hindi", "Dili"),
              },
            ],
            "cough",
          ),
        };

      case "coughDuration":
        return {
          title: text(
            "How long have you been coughing?",
            "Gaano ka na katagal inuubo?",
            "Unsa na kadugay ang imong pag-ubo?",
          ),
          description: text(
            "Choose the duration that best matches your cough.",
            "Piliin ang tagal na pinakamalapit sa iyong nararanasan.",
            "Pilia ang gidugayon nga labing duol sa imong nasinati.",
          ),
          content: renderSingleChoice(
            [
              {
                value: "less_than_one_week",
                label: text(
                  "Less than one week",
                  "Mas mababa sa isang linggo",
                  "Wala pa moabot og usa ka semana",
                ),
              },
              {
                value: "one_week_or_longer",
                label: text(
                  "One week or longer",
                  "Isang linggo o higit pa",
                  "Usa ka semana o labaw pa",
                ),
              },
              {
                value: "two_weeks_or_longer",
                label: text(
                  "Two weeks or longer",
                  "Dalawang linggo o higit pa",
                  "Duha ka semana o labaw pa",
                ),
              },
            ],
            "coughDuration",
          ),
        };

      case "coughDescription":
        return {
          title: text(
            "What best describes your cough?",
            "Alin ang pinakamahusay na naglalarawan sa iyong ubo?",
            "Unsa ang labing angay nga paghulagway sa imong ubo?",
          ),
          description: text(
            "Select the description that applies to you.",
            "Piliin ang paglalarawan na naaangkop sa iyo.",
            "Pilia ang paghulagway nga angay kanimo.",
          ),
          content: renderSingleChoice(
          [
            {
              value: "dry_cough", 
              label: text(
                "no phlegm",
                "walang plema",
                "walay plema",
              ),
            },
            {
              value: "phlegm",
              label: text(
                "Cough with phlegm",
                "Ubo na may plema",
                "Ubo nga naay plema",
              ),
            },
            {
              value: "phlegm_and_blood",
              label: text(
                "Cough with phlegm and blood",
                "Ubo na may plema at dugo",
                "Ubo nga naay plema ug dugo",
              ),
            },
          ],
          "coughDescription",
        ),
        };

      case "fever":
        return {
          title: text(
            "Do you currently have a fever?",
            "May lagnat ka ba ngayon?",
            "Gihilantan ba ka karon?",
          ),
          description: text(
            "Select whether you have experienced a fever.",
            "Piliin kung nakakaranas ka ng lagnat.",
            "Pilia kung gihilantan ba ka.",
          ),
          content: renderSingleChoice(
            [
              {
                value: "yes",
                label: text("Yes", "Oo", "Oo"),
              },
              {
                value: "no",
                label: text("No", "Hindi", "Dili"),
              },
            ],
            "fever",
          ),
        };

      case "feverSeverity":
        return {
          title: text(
            "How would you describe your fever?",
            "Paano mo ilalarawan ang iyong lagnat?",
            "Unsaon nimo paghulagway ang imong hilanat?",
          ),
          description: text(
            "Choose the level that best describes your fever.",
            "Piliin ang antas na pinakamalapit sa iyong lagnat.",
            "Pilia ang lebel nga labing angay sa imong hilanat.",
          ),
          content: renderSingleChoice(
            [
              {
                value: "mild",
                label: text("Mild fever", "Banayad na lagnat", "Hinay nga hilanat"),
              },
              {
                value: "high",
                label: text("High fever", "Mataas na lagnat", "Taas nga hilanat"),
              },
            ],
            "feverSeverity",
          ),
        };

      case "chestPain":
        return {
          title: text(
            "Are you experiencing chest pain or discomfort?",
            "Nakakaranas ka ba ng pananakit o discomfort sa dibdib?",
            "Nakasinati ba ka og kasakit o dili komportable nga pagbati sa dughan?",
          ),
          description: text(
            "Include chest tightness or discomfort when breathing or coughing.",
            "Isama ang paninikip o discomfort sa dibdib kapag humihinga o umuubo.",
            "Iapil ang pagbati nga hugot o dili komportable ang dughan inig ginhawa o ubo.",
          ),
          content: renderSingleChoice(
            [
              {
                value: "yes",
                label: text("Yes", "Oo", "Oo"),
              },
              {
                value: "no",
                label: text("No", "Hindi", "Dili"),
              },
            ],
            "chestPain",
          ),
        };

              case "fatigue":
        return {
          title: text(
            "Have you been experiencing unusual tiredness or fatigue?",
            "Nakakaranas ka ba ng hindi pangkaraniwang pagkapagod?",
            "Nakasinati ba ka og dili kasagarang kakapoy?",
          ),
          description: text(
            "Consider whether you feel unusually weak or tired.",
            "Isaalang-alang kung nakakaramdam ka ng hindi pangkaraniwang panghihina o pagkapagod.",
            "Hunahunaa kung gibati ba nimo ang dili kasagarang kaluya o kakapoy.",
          ),
          content: renderSingleChoice(
            [
              {
                value: "yes",
                label: text("Yes", "Oo", "Oo"),
              },
              {
                value: "no",
                label: text("No", "Hindi", "Dili"),
              },
            ],
            "fatigue",
          ),
        };

            case "breathing":
        return {
          title: text(
            "Are you experiencing any of these breathing symptoms?",
            "Nararanasan mo ba ang alinman sa mga sumusunod na sintomas sa paghinga?",
            "Nasinati ba nimo ang bisan hain niini nga mga sintomas sa pagginhawa?",
          ),
          description: text(
            "Select all symptoms that apply. You may select more than one.",
            "Piliin ang lahat ng naaangkop na sintomas. Maaari kang pumili ng higit sa isa.",
            "Pilia ang tanan nga angay nga sintomas. Mahimo kang mopili og labaw sa usa.",
          ),
          content: renderMultiChoice(
            breathingOptions,
            answers.breathingSymptoms,
            toggleBreathingSymptom,
          ),
        };

      case "suddenOnset":
        return {
          title: text(
            "Have you suddenly experienced any of these symptoms?",
            "Bigla mo bang naranasan ang alinman sa mga sumusunod na sintomas?",
            "Kalit ba nimo nga nasinati ang bisan hain niini nga mga sintomas?",
          ),
          description: text(
            "Select all symptoms that apply.",
            "Piliin ang lahat ng naaangkop na sintomas.",
            "Pilia ang tanan nga angay nga sintomas.",
          ),
          content: renderMultiChoice(
            suddenOnsetOptions,
            answers.suddenOnsetSymptoms,
            toggleSuddenOnsetSymptom,
          ),
        };

      case "otherSymptoms":
        return {
          title: text(
            "Are you experiencing any of these other symptoms?",
            "Nararanasan mo ba ang alinman sa mga sumusunod na sintomas?",
            "Nasinati ba nimo ang bisan hain niini nga mga sintomas?",
          ),
          description: text(
            "Select all symptoms that apply. You may select more than one.",
            "Piliin ang lahat ng naaangkop na sintomas. Maaari kang pumili ng higit sa isa.",
            "Pilia ang tanan nga angay nga sintomas. Mahimo kang mopili og labaw sa usa.",
          ),
          content: renderMultiChoice(
            otherOptions,
            answers.otherSymptoms,
            toggleOtherSymptom,
          ),
        };
    }
  };

  const currentQuestion = questionContent();
  const currentQuestionNumber = stepNumber[currentStep];
  const progress = (currentQuestionNumber / 7) * 100;

  const isMultiSelect =
    currentStep === "breathing" ||
    currentStep === "suddenOnset" ||
    currentStep === "otherSymptoms";

  return (
    <div className="pulmocare-background">
      <Navbar />
      <PatientTopbar user={null} />

      <main>
        <section className="px-4 pb-10 pt-16 sm:px-8 sm:pb-14 sm:pt-20 lg:px-12">
          <div className="pointer-events-none absolute right-0 top-20 h-72 w-72 rounded-full bg-[#E4B83D]/5 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-[#D94A45]/5 blur-3xl" />

          <div className="relative mx-auto max-w-7xl">
            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:auto-rows-[550px]">
              
{/* Instructions */}
<div className="h-full min-h-0 min-w-0">
  <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white p-7 shadow-sm transition duration-300 hover:shadow-lg dark:border-dark-500 dark:bg-dark-400 sm:p-8">

    {/* Scrollable instructions content */}
    <div className="min-h-0 flex-1 overflow-y-auto pr-2">

      {/* Introduction */}
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500/10 to-yellow-400/20 text-2xl ring-1 ring-red-100 dark:ring-red-500/20">
          🩺
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
            PulmoCare
          </p>

          <h2 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
            {text(
              "Before you begin",
              "Bago ka magsimula",
              "Sa dili pa ka magsugod",
            )}
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
            {text(
              "Answer the following questions based on the symptoms you are currently experiencing.",
              "Sagutin ang mga sumusunod na tanong batay sa mga sintomas na iyong nararanasan ngayon.",
              "Tubaga ang mosunod nga mga pangutana base sa mga sintomas nga imong nasinati karon.",
            )}
          </p>
        </div>
      </div>

      {/* How the assessment works */}
      <div className="mt-8 rounded-2xl border border-gray-100 bg-gray-50 p-5 dark:border-dark-500 dark:bg-dark-300">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">
          {text(
            "How does the pre-diagnosis work?",
            "Paano gumagana ang pre-diagnosis?",
            "Giunsa pagtrabaho ang pre-diagnosis?",
          )}
        </h3>

        <div className="mt-5 space-y-5">
          {[
            {
              number: "1",
              title: text(
                "Answer seven screening questions",
                "Sagutin ang pitong pangunahing tanong",
                "Tubaga ang pito ka pangunang pangutana",
              ),
            },
            {
              number: "2",
              title: text(
                "Provide additional details when needed",
                "Magbigay ng karagdagang detalye kung kinakailangan",
                "Paghatag og dugang nga detalye kung gikinahanglan",
              ),
            },
            {
              number: "3",
              title: text(
                "View your preliminary assessment",
                "Tingnan ang iyong paunang pagsusuri",
                "Tan-awa ang imong pasiuna nga assessment",
              ),
            },
          ].map((item) => (
            <div key={item.number} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-red-600 dark:bg-red-950/40 dark:text-red-400">
                {item.number}
              </span>

              <h4 className="pt-0.5 text-sm font-medium text-gray-800 dark:text-gray-200">
                {item.title}
              </h4>
            </div>
          ))}
        </div>
      </div>

      {/* Medical disclaimer */}
      <div className="mt-6 rounded-2xl border border-yellow-200 bg-gradient-to-r from-yellow-50 to-red-50 p-5 dark:border-yellow-900 dark:from-yellow-950/30 dark:to-red-950/20">
        <div className="flex items-start gap-3">
          <span className="text-lg">⚠️</span>

          <p className="text-xs leading-5 text-yellow-800 dark:text-yellow-200">
            {text(
              "This pre-diagnosis is for preliminary assessment only. It does not confirm or rule out a disease and does not replace evaluation by a qualified healthcare professional.",
              "Ang pre-diagnosis na ito ay para lamang sa paunang pagsusuri. Hindi nito kinukumpirma o inaalis ang posibilidad ng sakit at hindi ito kapalit ng pagsusuri ng kwalipikadong healthcare professional.",
              "Kini nga pre-diagnosis para lamang sa pasiuna nga pagsusi. Dili kini mokumpirma o mopawala sa posibilidad sa sakit ug dili mopuli sa pagsusi sa kwalipikadong healthcare professional.",
            )}
          </p>
        </div>
      </div>

    </div>
  </div>
</div>


              
{/* Questionnaire */}
<div className="h-full min-h-0 min-w-0">
  <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white p-7 shadow-sm transition duration-300 hover:shadow-lg dark:border-dark-500 dark:bg-dark-400 sm:p-8">

    {/* Scrollable questionnaire content */}
    <div className="min-h-0 flex-1 overflow-y-auto pr-2">

      {!assessmentStarted ? (
        <>
          <p className="text-sm font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
            {text(
              "Symptom screening",
              "Pagsusuri ng sintomas",
              "Pagsusi sa sintomas",
            )}
          </p>

          <h1 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
            {text(
              "Start your assessment",
              "Simulan ang iyong pagsusuri",
              "Sugdi ang imong assessment",
            )}
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
            {text(
              "Answer a short series of questions about your symptoms. Some questions may have additional follow-up questions.",
              "Sagutin ang ilang maiikling tanong tungkol sa iyong mga sintomas. May ilang tanong na may karagdagang follow-up.",
              "Tubaga ang mubo nga serye sa mga pangutana bahin sa imong mga sintomas. Ang ubang pangutana adunay dugang nga follow-up.",
            )}
          </p>

          <div className="mt-6 rounded-2xl border border-gray-100 bg-gray-50 p-5 dark:border-dark-500 dark:bg-dark-300">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                {text(
                  "Assessment overview",
                  "Pangkalahatang impormasyon",
                  "Kinatibuk-ang impormasyon",
                )}
              </span>

              <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">
                7 {text("questions", "tanong", "pangutana")}
              </span>
            </div>

            <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
              { text(
                "You will answer questions about cough, fever, chest discomfort, fatigue, breathing symptoms, sudden onset, and other symptoms.",
                "May mga tanong tungkol sa ubo, lagnat, pananakit ng dibdib, pagkapagod, mga sintomas sa paghinga, biglaang pagsisimula ng sintomas, at iba pang sintomas.",
                "Adunay mga pangutana bahin sa ubo, hilanat, kasakit sa dughan, kakapoy, mga sintomas sa pagginhawa, kalit nga pagsugod sa mga sintomas, ug uban pang sintomas.",
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setAnswers(startPrediagnosis().answers);
              setCurrentStep("cough");
              setResult(null);
              setSymptoms("");
              setAssessmentStarted(true);
            }}
            className="group mt-6 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-red-500/20 transition duration-200 hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600 hover:shadow-xl hover:shadow-red-500/25"
          >
            <span>🩺</span>
            <span className="ml-2">
              {text(
                "Start assessment",
                "Simulan ang pagsusuri",
                "Sugdi ang assessment",
              )}
            </span>
          </button>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
              {text(
                "Symptom screening",
                "Pagsusuri ng sintomas",
                "Pagsusi sa sintomas",
              )}
            </p>

            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
              {text("Question", "Tanong", "Pangutana")}{" "}
              {currentQuestionNumber} / 7
            </span>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-dark-300">
            <div
              className="h-full rounded-full bg-gradient-to-r from-red-600 to-red-400 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-7 min-h-[300px]">
            <h1 className="text-2xl font-bold leading-snug text-gray-900 dark:text-white">
              {currentQuestion.title}
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
              {currentQuestion.description}
            </p>

            {currentQuestion.content}
          </div>

          {isMultiSelect && (
            <div className="mt-6 border-t border-gray-100 pt-5 dark:border-dark-500">
              <button
                type="button"
                onClick={handleContinue}
                className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-red-500/20 transition hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600"
              >
                {currentStep === "otherSymptoms"
                  ? text(
                      "Complete assessment",
                      "Tapusin ang pagsusuri",
                      "Kompletoha ang assessment",
                    )
                  : text(
                      "Continue",
                      "Magpatuloy",
                      "Padayon",
                    )}
                <span className="ml-2">→</span>
              </button>

              <p className="mt-3 text-center text-xs text-gray-500 dark:text-gray-400">
                {text(
                  "You may continue without selecting an option if none apply.",
                  "Maaari kang magpatuloy kahit walang piliin kung wala sa mga ito ang nararanasan mo.",
                  "Mahimo kang mopadayon bisan walay pilion kung wala niini ang imong nasinati.",
                )}
              </p>
            </div>
          )}
        </>
      )}

    </div>

    {/* Fixed cancel button - stays outside the scrollable area */}
    {assessmentStarted && (
      <div className="shrink-0 border-t border-gray-100 pt-4 dark:border-dark-500">
        <button
          type="button"
          onClick={resetAssessment}
          className="w-full text-center text-xs font-medium text-gray-500 transition hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
        >
          {text(
            "Cancel and start over",
            "Kanselahin at magsimula muli",
            "Kanselahon ug sugdan pag-usab",
          )}
        </button>
      </div>
    )}

  </div>
</div>

                
            
            </div>
          </div>
        </section>

        <Footer t={t} />

        {/* Assessment result modal */}
        {result && (
          <PredictionResultModal
            result={result}
            language={language}
            symptoms={symptoms}
            onClose={closeResult}
          />
        )}

        {/* Prediction loading modal */}
        {isPredicting && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 px-6 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-2xl dark:bg-dark-400">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/30">
                <svg
                  className="h-8 w-8 animate-spin text-red-600 dark:text-red-400"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-20"
                    cx="12"
                    cy="12"
                    r="9"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                  <path
                    className="opacity-90"
                    fill="currentColor"
                    d="M12 3a9 9 0 0 1 9 9h-3a6 6 0 0 0-6-6V3z"
                  />
                </svg>
              </div>

              <h2 className="mt-5 text-xl font-bold text-gray-900 dark:text-white">
                {text(
                  "Analyzing your symptoms...",
                  "Sinusuri ang iyong mga sintomas...",
                  "Gisusi ang imong mga sintomas...",
                )}
              </h2>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-300">
                {text(
                  "Please wait while PulmoCare evaluates the information you provided.",
                  "Mangyaring maghintay habang sinusuri ng PulmoCare ang impormasyong iyong ibinigay.",
                  "Palihug hulat samtang gisusi sa PulmoCare ang impormasyon nga imong gihatag.",
                )}
              </p>

              <div className="mx-auto mt-6 h-1.5 w-32 overflow-hidden rounded-full bg-gray-200 dark:bg-dark-500">
                <div className="h-full w-1/2 animate-pulse rounded-full bg-red-500" />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
