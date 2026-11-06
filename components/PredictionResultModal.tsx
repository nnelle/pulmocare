"use client";

import { useEffect, useRef, useState } from "react";
import { savePredictionResult } from "@/lib/actions/auth.actions";
import {
  getQuestionText,
  type FollowUpQuestion,
  type QuestionAnswer,
  type QuestionState,
} from "@/lib/prediagnosis/questions";

type Language = "en" | "tl" | "ceb";

export type DiseaseMatch = {
  disease: string;
  displayName: string;
  score: number;
  matchLevel: "LOW" | "MODERATE" | "HIGH";
  matchedSymptoms: string[];
  negativeSymptoms: string[];
};

export type PredictionResult = {
  success: boolean;
  status: string;
  can_predict: boolean;
  prediction: string | null;
  disease_match_score: number;
  match_level?: "LOW" | "MODERATE" | "HIGH";
  matched_diseases?: DiseaseMatch[];
  message: string;
  red_flag_matches?: string[];
  triage?: {
    level: string;
    red_flag: boolean;
    respiratory_symptoms: boolean;
  };
};

type PredictionResultModalProps = {
  result: PredictionResult;
  language: Language;
  symptoms: string;
  onClose: () => void;
  followUpQuestion?: FollowUpQuestion | null;
  questionState?: QuestionState | null;
  onFollowUpAnswer?: (
    answer: QuestionAnswer | QuestionAnswer[],
  ) => void;
};

export default function PredictionResultModal({
  result,
  language,
  symptoms,
  onClose,
  followUpQuestion = null,
  questionState = null,
  onFollowUpAnswer,
}: PredictionResultModalProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const hasAttemptedPendingSave = useRef(false);

  const [
    selectedSupportingSymptoms,
    setSelectedSupportingSymptoms,
  ] = useState<string[]>([]);

  // ============================================================
  // SUPPORTING SYMPTOMS
  // ============================================================

  useEffect(() => {
    if (followUpQuestion?.type === "multi_select") {
      const supportingSymptomIds =
        followUpQuestion.options.map(
          (option) => option.value,
        );

      setSelectedSupportingSymptoms(
        questionState?.positiveSymptoms.filter(
          (symptom) =>
            supportingSymptomIds.includes(symptom),
        ) ?? [],
      );
    }
  }, [followUpQuestion, questionState]);

  useEffect(() => {
    if (!questionState?.positiveSymptoms) return;

    setSelectedSupportingSymptoms(questionState.positiveSymptoms);
  }, [questionState]);

  useEffect(() => {
    if (hasAttemptedPendingSave.current) return;

    const pendingData = sessionStorage.getItem(
      "pulmocare_pending_prediction",
    );

    if (!pendingData) return;

    hasAttemptedPendingSave.current = true;

    const savePendingPrediction = async () => {
      try {
        const pending = JSON.parse(pendingData);

        if (
          typeof pending.status !== "string" ||
          typeof pending.confidence !== "number" ||
          typeof pending.symptoms !== "string" ||
          typeof pending.message !== "string"
        ) {
          console.error("Invalid pending prediction data.");
          return;
        }

        setIsSaving(true);

        const response = await savePredictionResult({
          prediction: pending.prediction ?? null,
          confidence: pending.confidence,
          status: pending.status,
          triageLevel: pending.triageLevel ?? "",
          redFlag: pending.redFlag ?? false,
          respiratorySymptoms: pending.respiratorySymptoms ?? false,
          symptoms: pending.symptoms,
          redFlagMatches: pending.redFlagMatches ?? [],
          message: pending.message,
          probabilities: pending.probabilities ?? {},
        });

        if (
          !response.success &&
          "requiresLogin" in response &&
          response.requiresLogin
        ) {
          setShowAuthPrompt(true);
          return;
        }

        if (!response.success) {
          throw new Error(
            "message" in response
              ? response.message
              : "Unable to save assessment.",
          );
        }

        sessionStorage.removeItem("pulmocare_pending_prediction");
        setIsSaved(true);

        alert(
          language === "tl"
            ? "Matagumpay na na-save ang iyong assessment."
            : language === "ceb"
              ? "Malampuson nga na-save ang imong assessment."
              : "Your assessment has been saved successfully.",
        );
      } catch (error) {
        console.error("Automatic assessment save error:", error);
      } finally {
        setIsSaving(false);
      }
    };

    void savePendingPrediction();
  }, [language]);

  // ============================================================
  // TRIAGE LABEL
  // ============================================================

  const getTriageLabel = () => {
    if (!result.status) return "";

    const status = result.status.toLowerCase();

    if (status === "urgent") {
      return language === "en"
        ? "Urgent"
        : language === "tl"
        ? "Agarang Pagsusuri"
        : "Dinaliang Pagsusi";
    }

    if (status === "unrelated") {
      return language === "en"
        ? "Unrelated"
        : language === "tl"
        ? "Hindi Kaugnay"
        : "Dili May Kalabutan";
    }

    if (status === "insufficient") {
      return language === "en"
        ? "Insufficient Information"
        : language === "tl"
        ? "Hindi Sapat na Impormasyon"
        : "Dili Igo nga Impormasyon";
    }

    if (status === "valid") {
      return language === "en"
        ? "Valid for Screening"
        : language === "tl"
        ? "Sapat para sa Screening"
        : "Sakto para sa Screening";
    }

    return result.status;
  };

  // ============================================================
  // MATCH LEVEL LABEL
  // ============================================================

  const getMatchLevelLabel = (
    matchLevel: "LOW" | "MODERATE" | "HIGH",
  ) => {
    if (matchLevel === "HIGH") {
      return language === "en"
        ? "High"
        : language === "tl"
        ? "Mataas"
        : "Taas";
    }

    if (matchLevel === "MODERATE") {
      return language === "en"
        ? "Moderate"
        : language === "tl"
        ? "Katamtaman"
        : "Kasamtangan";
    }

    return language === "en"
      ? "Low"
      : language === "tl"
      ? "Mababa"
      : "Ubos";
  };

  // ============================================================
  // FORMAT PREDICTION
  // ============================================================

  const formatPrediction = (
    prediction: string | null,
  ) => {
    if (!prediction) return "";

    return prediction
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase(),
      );
  };

  // ============================================================
  // DISEASE MATCHES
  // ============================================================

  const getDiseaseMatches = (): DiseaseMatch[] => {
    if (
      result.matched_diseases &&
      result.matched_diseases.length > 0
    ) {
      return result.matched_diseases;
    }

    if (result.prediction) {
      return [
        {
          disease: result.prediction,
          displayName: formatPrediction(
            result.prediction,
          ),
          score: result.disease_match_score,
          matchLevel:
            result.match_level ?? "MODERATE",
          matchedSymptoms: [],
          negativeSymptoms: [],
        },
      ];
    }

    return [];
  };

  const diseaseMatches = getDiseaseMatches();

  // ============================================================
  // FOLLOW-UP QUESTION TEXT
  // ============================================================

  const getFollowUpQuestionText = (
    question: FollowUpQuestion,
  ) => {
    const state =
      questionState ?? {
        initialSymptoms: [],
        asked: [],
        answers: {},
        positiveSymptoms: [],
        negativeSymptoms: [],
        redFlags: [],
      };

    const defaultText = getQuestionText(
      question,
      state,
    );

    const translations: Record<
      string,
      Record<Language, string>
    > = {
      cough: {
        en: defaultText,
        tl:
          defaultText ===
          "How long have you been coughing?"
            ? "Gaano ka na katagal umuubo?"
            : "Mayroon ka bang ubo? Kung oo, gaano ka na katagal umuubo?",
        ceb:
          defaultText ===
          "How long have you been coughing?"
            ? "Unsa na kadugay nga nag-ubo ka?"
            : "Aduna ba kay ubo? Kung oo, unsa na kadugay nga nag-ubo ka?",
      },

      fever: {
        en: defaultText,
        tl:
          defaultText === "Describe your fever"
            ? "Ilarawan ang iyong lagnat"
            : "Mayroon ka bang lagnat?",
        ceb:
          defaultText === "Describe your fever"
            ? "Ihulagway ang imong hilanat"
            : "Aduna ba kay hilanat?",
      },

      chest_discomfort: {
        en: "Do you have chest discomfort?",
        tl: "Nakakaranas ka ba ng hindi komportableng pakiramdam sa dibdib?",
        ceb: "Nasinati ba nimo ang dili komportable nga pagbati sa dughan?",
      },

      chest_pain: {
        en: "Are you experiencing chest pain?",
        tl: "Nakakaranas ka ba ng pananakit ng dibdib?",
        ceb: "Nasinati ba nimo ang sakit sa dughan?",
      },

      weakness_fatigue: {
        en: "Do you feel weak or unusually tired?",
        tl: "Nakakaramdam ka ba ng panghihina o hindi pangkaraniwang pagkapagod?",
        ceb: "Gikapoy o nangaluya ba ka labaw sa kasagaran?",
      },

      persistent_fatigue: {
        en: "Do you feel fatigued or unusually tired?",
        tl: "Nakakaramdam ka ba ng pagkapagod o hindi pangkaraniwang panghihina?",
        ceb: "Gikapoy o nangaluya ba ka labaw sa kasagaran?",
      },

      phlegm: {
        en: "Are you coughing up mucus or phlegm?",
        tl: "Umuubo ka ba ng mucus o plema?",
        ceb: "Nag-ubo ba ka og mucus o plema?",
      },

      breathing: {
        en: "Describe your breathing.",
        tl: "Ilarawan ang iyong paghinga.",
        ceb: "Ihulagway ang imong pagginhawa.",
      },

      difficulty_breathing: {
        en: "Are you having difficulty breathing?",
        tl: "Nahihirapan ka ba sa paghinga?",
        ceb: "Naglisod ba ka sa pagginhawa?",
      },

      rapid_breathing: {
        en: "Are you breathing faster than usual?",
        tl: "Mas mabilis ba ang iyong paghinga kaysa karaniwan?",
        ceb: "Mas paspas ba ang imong pagginhawa kaysa kasagaran?",
      },

      wheezing: {
        en: "Do you hear a high-pitched whistling or squeaking sound when you breathe?",
        tl: "May naririnig ka bang mataas na tunog na parang pagsipol kapag humihinga?",
        ceb: "Makadungog ba ka og taas nga tingog nga sama sa pagsipol samtang nagginhawa?",
      },

      coughing_blood: {
        en: "When you cough, do you see blood in your phlegm?",
        tl: "Kapag umuubo ka, may nakikita ka bang dugo sa iyong plema?",
        ceb: "Kung mag-ubo ka, makakita ba ka og dugo sa imong plema?",
      },

      chills: {
        en: "Have you been experiencing chills?",
        tl: "Nakakaranas ka ba ng panginginig?",
        ceb: "Nasinati ba nimo ang pangurog?",
      },

      runny_or_stuffy_nose: {
        en: "Do you have a runny or stuffy nose?",
        tl: "Mayroon ka bang sipon o baradong ilong?",
        ceb: "Nagasip-on ba ka o barado ang imong ilong?",
      },

      sore_throat: {
        en: "Do you have a sore throat?",
        tl: "Masakit ba ang iyong lalamunan?",
        ceb: "Sakit ba ang imong tutunlan?",
      },

      night_sweats: {
        en: "Have you been having night sweats?",
        tl: "Nakakaranas ka ba ng pagpapawis sa gabi?",
        ceb: "Nasinati ba nimo ang pagpasingot sa gabii?",
      },

      weight_loss: {
        en: "Have you experienced unexplained weight loss?",
        tl: "Nakaranas ka ba ng hindi maipaliwanag na pagbaba ng timbang?",
        ceb: "Nakasinati ba ka og dili maipasabot nga pagkawala sa timbang?",
      },

      loss_of_appetite: {
        en: "Have you experienced a loss of appetite?",
        tl: "Nawalan ka ba ng gana kumain?",
        ceb: "Nawad-an ba ka og gana sa pagkaon?",
      },

      high_fever: {
        en: "Do you have a high fever?",
        tl: "Mayroon ka bang mataas na lagnat?",
        ceb: "Aduna ba kay taas nga hilanat?",
      },

      mild_fever: {
        en: "Do you have a mild fever?",
        tl: "Mayroon ka bang bahagyang lagnat?",
        ceb: "Aduna ba kay gamay nga hilanat?",
      },

      difficulty_feeding: {
        en: "Are you having difficulty feeding or eating?",
        tl: "Nahihirapan ka ba sa pagkain o pagpapakain?",
        ceb: "Naglisod ba ka sa pagkaon o pagpakaon?",
      },

      apnea: {
        en: "Have you experienced pauses in breathing?",
        tl: "Nakaranas ka ba ng paghinto ng paghinga?",
        ceb: "Nasinati ba nimo ang paghunong-hunong sa pagginhawa?",
      },

      sleepy_or_irritable: {
        en: "Have you been unusually sleepy or irritable?",
        tl: "Mas inaantok o iritable ka ba kaysa karaniwan?",
        ceb: "Mas katulgon o dali ba kang masuko kaysa kasagaran?",
      },

      sudden_onset: {
        en: "Did your symptoms start suddenly?",
        tl: "Bigla ba nagsimula ang iyong mga sintomas?",
        ceb: "Kalit ba nga nagsugod ang imong mga sintomas?",
      },

      body_aches: {
        en: "Are you experiencing body aches?",
        tl: "Nakakaranas ka ba ng pananakit ng katawan?",
        ceb: "Nasinati ba nimo ang kasakit sa lawas?",
      },

      headache: {
        en: "Are you experiencing a headache?",
        tl: "Nakakaranas ka ba ng sakit ng ulo?",
        ceb: "Nasinati ba nimo ang sakit sa ulo?",
      },

      extreme_fatigue: {
        en: "Are you experiencing extreme fatigue?",
        tl: "Nakakaranas ka ba ng matinding pagkapagod?",
        ceb: "Nasinati ba nimo ang grabe nga kakapoy?",
      },

      recent_cold_or_flu: {
        en: "Have you recently had a cold or flu?",
        tl: "Nagkaroon ka ba kamakailan ng sipon o trangkaso?",
        ceb: "Nakaagi ba ka bag-o lang og sip-on o trangkaso?",
      },
    };

    return (
      translations[question.id]?.[language] ??
      defaultText
    );
  };

  // ============================================================
  // FOLLOW-UP OPTION LABEL
  // ============================================================

  const getOptionLabel = (value: string) => {
    const labels: Record<
      string,
      Record<Language, string>
    > = {
      yes: {
        en: "Yes",
        tl: "Oo",
        ceb: "Oo",
      },
      no: {
        en: "No",
        tl: "Hindi",
        ceb: "Dili",
      },
      more_than_2_weeks: {
        en: "More than 2 weeks",
        tl: "Higit sa 2 linggo",
        ceb: "Labaw sa 2 ka semana",
      },
      more_than_1_week: {
        en: "More than 1 week",
        tl: "Higit sa 1 linggo",
        ceb: "Labaw sa 1 ka semana",
      },
      few_days: {
        en: "A few days",
        tl: "Ilang araw",
        ceb: "Pipila ka adlaw",
      },
      a_few_days: {
        en: "A few days",
        tl: "Ilang araw",
        ceb: "Pipila ka adlaw",
      },
      severe_high_fever: {
        en: "Severe high fever",
        tl: "Matinding mataas na lagnat",
        ceb: "Grabe nga taas nga hilanat",
      },
      high_fever: {
        en: "High fever",
        tl: "Mataas na lagnat",
        ceb: "Taas nga hilanat",
      },
      mild_fever: {
        en: "Mild fever",
        tl: "Bahagyang lagnat",
        ceb: "Gamay nga hilanat",
      },
      no_fever: {
        en: "No fever",
        tl: "Walang lagnat",
        ceb: "Walay hilanat",
      },
      shortness_of_breath: {
        en: "Shortness of breath / difficulty breathing",
        tl: "Hirap sa paghinga",
        ceb: "Kalisod sa pagginhawa",
      },
      difficulty_breathing: {
        en: "Shortness of breath / difficulty breathing",
        tl: "Hirap sa paghinga",
        ceb: "Kalisod sa pagginhawa",
      },
      wheezing_sound: {
        en: "High-pitched whistling / squeaking sound",
        tl: "Mataas na tunog na parang pagsipol",
        ceb: "Taas nga tingog nga sama sa pagsipol",
      },
      wheezing: {
        en: "High-pitched whistling / squeaking sound",
        tl: "Mataas na tunog na parang pagsipol",
        ceb: "Taas nga tingog nga sama sa pagsipol",
      },
      severe_difficulty_breathing: {
        en: "Severe difficulty breathing",
        tl: "Matinding hirap sa paghinga",
        ceb: "Grabe nga kalisod sa pagginhawa",
      },
      no_breathing_issue: {
        en: "No breathing issue",
        tl: "Walang problema sa paghinga",
        ceb: "Walay problema sa pagginhawa",
      },
    };

    return (
      labels[value]?.[language] ??
      value
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) =>
          letter.toUpperCase(),
        )
    );
  };

  // ============================================================
  // FOLLOW-UP STATE
  // ============================================================

  const isFollowUp = Boolean(followUpQuestion);

  // ============================================================
  // SAVE RESULT
  // Authenticated users only
  // ============================================================

  const handleSave = async () => {
    try {
      setIsSaving(true);

      if (!symptoms.trim()) {
        throw new Error(
          "Symptoms information is missing.",
        );
      }

      const predictionData = {
        prediction: result.prediction,
        confidence: result.disease_match_score,
        status: result.status,
        triageLevel: result.triage?.level || "",
        redFlag: result.triage?.red_flag || false,
        respiratorySymptoms:
          result.triage?.respiratory_symptoms || false,
        symptoms: symptoms.trim(),
        redFlagMatches:
          result.red_flag_matches || [],
        message: result.message,
        probabilities: {},
      };

      const response = await savePredictionResult(
        predictionData,
      );

      // Guest user: preserve the result before login.
      if (
        !response.success &&
        "requiresLogin" in response &&
        response.requiresLogin
      ) {
        sessionStorage.setItem(
          "pulmocare_pending_prediction",
          JSON.stringify({
            ...predictionData,
            savedAt: new Date().toISOString(),
          }),
        );

        setShowAuthPrompt(true);
        return;
      }

      if (!response.success) {
        throw new Error(
          "message" in response
            ? response.message
            : "Failed to save pre-diagnosis result.",
        );
      }

      setIsSaved(true);

      alert(
        language === "en"
          ? "Pre-diagnosis result saved successfully."
          : language === "tl"
          ? "Matagumpay na na-save ang resulta ng pre-diagnosis."
          : "Malampuson nga na-save ang resulta sa pre-diagnosis.",
      );
    } catch (error: unknown) {
      console.error(
        "Save pre-diagnosis error:",
        error,
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to save pre-diagnosis result.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================================
  // RESULT STATUS
  // ============================================================

  const isUrgent =
    result.status === "urgent" ||
    result.triage?.red_flag === true;

  const isValid =
    result.status === "valid" &&
    result.can_predict;

  const isInsufficient =
    result.status === "insufficient";

  const isUnrelated =
    result.status === "unrelated";

  const isNoQualifyingPrediction =
    result.status === "valid" &&
    !result.can_predict &&
    !result.prediction;

  const hasCoughingBlood =
    questionState?.positiveSymptoms?.includes(
      "coughing_blood",
    ) ?? false;

  // ============================================================
  // MODAL
  // ============================================================

  return (
    <>
      {/* ======================================================
          MAIN RESULT MODAL BACKDROP
      ====================================================== */}

      <div
        className="
          fixed inset-0 z-[100]
          flex items-center justify-center
          bg-black/60
          px-4 py-6
          backdrop-blur-sm
        "
        onClick={onClose}
      >
        {/* ====================================================
            RESULT MODAL CARD
        ==================================================== */}

        <div
          className="
            relative flex
            max-h-[90vh]
            w-full max-w-2xl
            flex-col
            overflow-hidden
            rounded-3xl
            bg-white
            shadow-2xl
            dark:bg-dark-400
          "
          onClick={(event) => event.stopPropagation()}
        >
          {/* ==================================================
              HEADER
          ================================================== */}

          <div
            className="
              flex shrink-0 items-center justify-between
              border-b border-gray-200
              px-6 py-5
              dark:border-dark-500
              sm:px-8 sm:py-6
            "
          >
            <div className="flex items-center gap-4">
              <div
                className={`
                  flex h-12 w-12 shrink-0
                  items-center justify-center
                  rounded-full text-xl
                  ${
                    isUrgent
                      ? "bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-300"
                      : isValid
                      ? "bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-300"
                      : "bg-yellow-100 text-yellow-600 dark:bg-yellow-500/20 dark:text-yellow-300"
                  }
                `}
              >
                {isUrgent
                  ? "⚠️"
                  : isValid
                  ? "✓"
                  : "ℹ️"}
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-red-500">
                  PulmoCare
                </p>

                <h2 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                  {language === "en"
                    ? "Pre-Diagnosis Result"
                    : language === "tl"
                    ? "Resulta ng Pre-Diagnosis"
                    : "Resulta sa Pre-Diagnosis"}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="
                flex h-11 w-11 shrink-0
                items-center justify-center
                rounded-full
                bg-gray-100 text-xl text-gray-500
                transition hover:bg-gray-200 hover:text-gray-900
                dark:bg-dark-300 dark:text-gray-300
                dark:hover:bg-dark-500 dark:hover:text-white
              "
              aria-label="Close"
            >
              ×
            </button>
          </div>

          {/* ==================================================
              SCROLLABLE CONTENT
          ================================================== */}

          <div className="overflow-y-auto px-6 py-6 sm:px-8 sm:py-0">
            {/* ================================================
                FOLLOW-UP QUESTION
            ================================================ */}

            {followUpQuestion && (
              <div
                className="
                  mt-5 rounded-2xl
                  border border-red-200
                  bg-red-50 p-6
                  dark:border-red-900
                  dark:bg-red-950/20
                "
              >
                <p className="text-xs font-bold uppercase tracking-wider text-red-500">
                  {followUpQuestion.type === "multi_select"
                    ? language === "en"
                      ? "Supporting Symptoms"
                      : "Mga Suportang Sintomas"
                    : language === "en"
                    ? "Additional Question"
                    : language === "tl"
                    ? "Karagdagang Tanong"
                    : "Dugang nga Pangutana"}
                </p>

                <p className="mt-3 text-lg font-semibold leading-7 text-gray-900 dark:text-white">
                  {getFollowUpQuestionText(
                    followUpQuestion,
                  )}
                </p>

                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                  {followUpQuestion.type === "multi_select"
                    ? language === "en"
                      ? "Select all symptoms you are currently experiencing."
                      : language === "tl"
                      ? "Piliin ang lahat ng sintomas na kasalukuyan mong nararanasan."
                      : "Pilia ang tanan nga sintomas nga imong nasinati karon."
                    : language === "en"
                    ? "Your answer will be used together with the symptoms you already provided."
                    : language === "tl"
                    ? "Gagamitin ang iyong sagot kasama ng mga sintomas na naibigay mo na."
                    : "Gamiton ang imong tubag uban sa mga sintomas nga imong gihatag na."}
                </p>

                {/* MULTI-SELECT SUPPORTING SYMPTOMS */}

                {followUpQuestion.type === "multi_select" ? (
                  <>
                    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {followUpQuestion.options.map(
                        (option) => {
                          const isSelected =
                            selectedSupportingSymptoms.includes(
                              option.value,
                            );

                          return (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => {
                                setSelectedSupportingSymptoms(
                                  (current) =>
                                    current.includes(
                                      option.value,
                                    )
                                      ? current.filter(
                                          (value) =>
                                            value !==
                                            option.value,
                                        )
                                      : [
                                          ...current,
                                          option.value,
                                        ],
                                );
                              }}
                              className={`
                                w-full rounded-xl border
                                px-4 py-4 text-left
                                text-sm font-semibold
                                shadow-sm transition
                                ${
                                  isSelected
                                    ? "border-red-500 bg-red-100 text-red-700 dark:border-red-500 dark:bg-red-950/40 dark:text-red-300"
                                    : "border-gray-200 bg-white text-gray-900 hover:border-red-400 hover:bg-red-50 hover:text-red-700 dark:border-dark-500 dark:bg-dark-400 dark:text-white dark:hover:border-red-500 dark:hover:bg-red-950/30 dark:hover:text-red-300"
                                }
                              `}
                            >
                              {option.label}
                            </button>
                          );
                        },
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onFollowUpAnswer?.(
                          selectedSupportingSymptoms,
                        )
                      }
                      className="
                        group inline-flex min-h-12 w-full
                        items-center justify-center gap-2
                        rounded-xl
                        bg-gradient-to-r from-red-600 to-red-500
                        px-5 py-3
                        text-sm font-bold text-white
                        shadow-lg shadow-red-500/20
                        transition duration-200
                        hover:-translate-y-0.5
                        hover:from-red-700 hover:to-red-600
                        hover:shadow-xl hover:shadow-red-500/25
                      "
                    >
                      {language === "en"
                        ? "Continue"
                        : language === "tl"
                        ? "Magpatuloy"
                        : "Padayon"}
                    </button>
                  </>
                ) : (
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {followUpQuestion.options.map(
                      (option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() =>
                            onFollowUpAnswer?.(
                              option.value as QuestionAnswer,
                            )
                          }
                          className="
                            w-full rounded-xl
                            border border-gray-200
                            bg-white px-5 py-4
                            text-left text-sm font-semibold
                            text-gray-900 shadow-sm transition
                            hover:border-red-400 hover:bg-red-50
                            hover:text-red-700
                            dark:border-dark-500 dark:bg-dark-400
                            dark:text-white
                            dark:hover:border-red-500
                            dark:hover:bg-red-950/30
                            dark:hover:text-red-300
                          "
                        >
                          {getOptionLabel(option.value)}
                        </button>
                      ),
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ================================================
                TRIAGE AND DISEASE MATCH SCORES
            ================================================ */}

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {!isFollowUp && result.triage && (
                <div className="flex items-center justify-between gap-4">
                  <span
                    className={`
                      inline-flex shrink-0 rounded-full
                      px-4 py-2 text-sm font-bold
                      ${
                        isUrgent
                          ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
                          : isValid
                          ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300"
                          : "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-300"
                      }
                    `}
                  >
                    {getTriageLabel()}
                  </span>
                </div>
              )}

              {!isFollowUp &&
                result.can_predict &&
                diseaseMatches.length > 0 && (
                  <div className="mt-4 space-y-4">
                    {diseaseMatches.map((match) => (
                      <div
                        key={match.disease}
                        className="rounded-xl border border-gray-200 p-4 dark:border-dark-500"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white">
                              {match.displayName}
                            </p>

                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                              {language === "en"
                                ? "Match level"
                                : language === "tl"
                                ? "Antas ng pagtutugma"
                                : "Lebel sa pagtugma"}
                              :{" "}
                              {getMatchLevelLabel(
                                match.matchLevel,
                              )}
                            </p>
                          </div>

                          <p className="shrink-0 text-xl font-bold text-gray-900 dark:text-white">
                            {match.score.toFixed(2)}%
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
            </div>

            {/* ================================================
                PRE-DIAGNOSIS
            ================================================ */}

            {!isFollowUp &&
              result.can_predict &&
              diseaseMatches.length > 0 && (
                <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-5 dark:border-dark-500 dark:bg-dark-400">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    {language === "en"
                      ? "Pre-Diagnosis"
                      : language === "tl"
                      ? "Paunang Pagsusuri"
                      : "Pasiunang Pagsusi"}
                  </p>

                  {diseaseMatches.length === 1 ? (
                    <p className="mt-3 text-lg font-semibold leading-7 text-gray-900 dark:text-white">
                      {language === "en"
                        ? `Based on the symptoms you provided, you probably have ${diseaseMatches[0].displayName}.`
                        : language === "tl"
                        ? `Batay sa mga sintomas na iyong ibinigay, malamang na mayroon kang ${diseaseMatches[0].displayName}.`
                        : `Base sa mga sintomas nga imong gihatag, posible nga adunay ka ${diseaseMatches[0].displayName}.`}
                    </p>
                  ) : (
                    <>
                      <p className="mt-3 text-lg font-semibold leading-7 text-gray-900 dark:text-white">
                        {language === "en"
                          ? "Your symptoms match multiple pulmonary infection categories equally."
                          : language === "tl"
                          ? "Magkakapantay ang pagtutugma ng iyong mga sintomas sa maraming kategorya ng impeksiyon sa baga."
                          : "Parehas ang pagtugma sa imong mga sintomas sa daghang kategorya sa impeksiyon sa baga."}
                      </p>

                      <ul className="mt-4 list-inside list-disc space-y-2 text-gray-800 dark:text-gray-200">
                        {diseaseMatches.map((match) => (
                          <li key={match.disease}>
                            {match.displayName} —{" "}
                            {match.score.toFixed(2)}%
                          </li>
                        ))}
                      </ul>

                      <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
                        {language === "en"
                          ? "The system cannot determine which category is responsible based on these scores alone. Further evaluation by a healthcare professional is recommended."
                          : language === "tl"
                          ? "Hindi matutukoy ng system kung aling kategorya ang sanhi batay lamang sa mga score na ito. Inirerekomenda ang karagdagang pagsusuri ng isang healthcare professional."
                          : "Dili matino sa system kung unsang kategorya ang hinungdan base lamang sa mga score. Girekomenda ang dugang nga pagsusi sa healthcare professional."}
                      </p>
                    </>
                  )}

                  {hasCoughingBlood && (
                    <p className="mt-3 text-xs leading-5 text-red-600 dark:text-red-300">
                      {language === "en"
                        ? "Important note: Coughing blood can be associated with serious conditions, including tuberculosis. Seek prompt medical evaluation."
                        : language === "tl"
                        ? "Mahalagang paalala: Ang pag-ubo ng dugo ay maaaring maiugnay sa malulubhang kondisyon, kabilang ang tuberculosis. Magpatingin agad sa healthcare professional."
                        : "Mahalagang pahimangno: Ang pag-ubo og dugo mahimong may kalabutan sa seryosong kondisyon, lakip ang tuberculosis. Pangayo dayon og medikal nga pagsusi."}
                    </p>
                  )}
                </div>
              )}

            {/* ================================================
                NO QUALIFYING PREDICTION
            ================================================ */}

            {!isFollowUp &&
              isNoQualifyingPrediction && (
                <div
                  className="
                    mt-5 rounded-2xl
                    border border-yellow-200
                    bg-yellow-50 p-5
                    dark:border-yellow-900
                    dark:bg-yellow-950/30
                  "
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xl">ℹ️</span>

                    <div>
                      <p className="font-bold text-yellow-800 dark:text-yellow-200">
                        {language === "en"
                          ? "No Qualifying Prediction"
                          : language === "tl"
                          ? "Walang Sapat na Prediction"
                          : "Walay Qualifying nga Prediction"}
                      </p>

                      <p className="mt-2 text-sm leading-6 text-yellow-800 dark:text-yellow-200">
                        {language === "en"
                          ? "Enough symptoms were collected for screening, but none of the pulmonary infection categories reached the required disease-match threshold. The collected symptoms may be associated with a possible pulmonary condition. Please consider scheduling a consultation with a healthcare professional for further evaluation."
                          : language === "tl"
                          ? "Sapat ang mga nakalap na sintomas para sa screening, ngunit walang pulmonary infection category ang umabot sa kinakailangang disease-match threshold. Ang mga nakalap na sintomas ay maaaring nauugnay sa isang kondisyon sa paghinga. Mangyaring isaalang-alang ang pag-schedule ng konsultasyon sa isang healthcare professional para sa karagdagang pagsusuri."
                          : "Igo ang mga sintomas nga nakolekta alang sa screening, apan walay pulmonary infection category nga nakaabot sa gikinahanglang disease-match threshold. Ang mga sintomas mahimong may kalabutan sa usa ka kondisyon sa pagginhawa. Palihog ikonsiderar ang pag-schedule og konsultasyon sa healthcare professional alang sa dugang nga pagsusi."}
                      </p>
                    </div>
                  </div>
                </div>
              )}

            {/* ================================================
                SYSTEM MESSAGE
            ================================================ */}

            <div
              className="
                mt-5 rounded-2xl
                border border-gray-200
                bg-gray-50 p-5
                dark:border-dark-500
                dark:bg-dark-300
              "
            >
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                {language === "en"
                  ? "System Message"
                  : language === "tl"
                  ? "Mensahe ng System"
                  : "Mensahe sa System"}
              </p>

              <p className="mt-3 text-base leading-7 text-gray-800 dark:text-gray-200">
                {result.message}
              </p>
            </div>

            {/* ================================================
                URGENT WARNING
            ================================================ */}

            {!isFollowUp && isUrgent && (
              <div
                className="
                  mt-5 rounded-2xl
                  border border-red-200
                  bg-red-50 p-5
                  dark:border-red-900
                  dark:bg-red-950/30
                "
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl">⚠️</span>

                  <div>
                    <p className="font-bold text-red-800 dark:text-red-200">
                      {language === "en"
                        ? "Medical Attention Recommended"
                        : language === "tl"
                        ? "Inirerekomenda ang Agarang Medikal na Pagsusuri"
                        : "Girekomenda ang Dinaliang Medikal nga Pagsusi"}
                    </p>

                    <p className="mt-2 text-sm leading-6 text-red-700 dark:text-red-300">
                      {language === "en"
                        ? "Potential warning signs were detected. Please seek prompt medical evaluation."
                        : language === "tl"
                        ? "May nakitang posibleng warning signs. Mangyaring magpatingin agad sa healthcare professional."
                        : "Adunay posibleng warning signs nga nakita. Palihog pangayo dayon og medikal nga pagsusi."}
                    </p>

                    {result.red_flag_matches &&
                      result.red_flag_matches.length > 0 && (
                        <div className="mt-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-red-700 dark:text-red-300">
                            {language === "en"
                              ? "Warning Signs Detected"
                              : language === "tl"
                              ? "Mga Nakitang Warning Sign"
                              : "Mga Nakita nga Warning Sign"}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-2">
                            {result.red_flag_matches.map(
                              (flag, index) => (
                                <span
                                  key={`${flag}-${index}`}
                                  className="
                                    rounded-full
                                    bg-red-100 px-3 py-1.5
                                    text-xs font-semibold
                                    text-red-700
                                    dark:bg-red-500/20
                                    dark:text-red-300
                                  "
                                >
                                  {flag}
                                </span>
                              ),
                            )}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              </div>
            )}

            {/* ================================================
                INSUFFICIENT / UNRELATED
            ================================================ */}

            {!isFollowUp &&
              (isInsufficient || isUnrelated) && (
                <div
                  className="
                    mt-5 rounded-2xl
                    border border-yellow-200
                    bg-yellow-50 p-5
                    dark:border-yellow-900
                    dark:bg-yellow-950/30
                  "
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xl">ℹ️</span>

                    <div>
                      <p className="font-bold text-yellow-800 dark:text-yellow-200">
                        {getTriageLabel()}
                      </p>

                      <p className="mt-2 text-sm leading-6 text-yellow-800 dark:text-yellow-200">
                        {result.message}
                      </p>
                    </div>
                  </div>
                </div>
              )}

            {/* ================================================
                MEDICAL DISCLAIMER
            ================================================ */}

            <div
              className="
                mt-5 rounded-2xl
                border border-blue-200
                bg-blue-50 p-5
                dark:border-blue-900
                dark:bg-blue-950/30
              "
            >
              <p className="text-sm leading-6 text-blue-800 dark:text-blue-200">
                {language === "en"
                  ? "This result is a preliminary assessment only and does not replace evaluation, diagnosis, or treatment by a qualified healthcare professional."
                  : language === "tl"
                  ? "Ang resultang ito ay paunang pagsusuri lamang at hindi kapalit ng pagsusuri, diagnosis, o paggamot ng isang kwalipikadong healthcare professional."
                  : "Kini nga resulta usa lamang ka pasiunang pagsusi ug dili mopuli sa evaluation, diagnosis, o pagtambal sa usa ka kwalipikadong healthcare professional."}
              </p>
            </div>
          </div>

          {/* ==================================================
              FOOTER
          ================================================== */}

          <div
            className="
              shrink-0
              border-t border-gray-200
              bg-white px-6 py-4
              dark:border-dark-500
              dark:bg-dark-400
              sm:px-8
            "
          >
            <div className="flex gap-3">
              {!isFollowUp && (
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving || isSaved}
                  className="
                    group inline-flex min-h-12 flex-1
                    items-center justify-center gap-2
                    rounded-xl
                    bg-gradient-to-r from-red-600 to-red-500
                    px-6 py-3.5
                    text-sm font-bold text-white
                    shadow-lg shadow-red-500/20
                    transition duration-200
                    hover:-translate-y-0.5
                    hover:from-red-700 hover:to-red-600
                    hover:shadow-xl hover:shadow-red-500/25
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                    disabled:hover:translate-y-0
                  "
                >
                  {isSaving
                    ? language === "en"
                      ? "Saving..."
                      : language === "tl"
                      ? "Sine-save..."
                      : "Gina-save..."
                    : isSaved
                    ? language === "en"
                      ? "Saved ✓"
                      : "Na-save ✓"
                    : language === "en"
                    ? "Save Result"
                    : language === "tl"
                    ? "I-save ang Resulta"
                    : "I-save ang Resulta"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================
          LOGIN / REGISTER PROMPT
          This is outside the main result modal.
      ====================================================== */}

      {showAuthPrompt && (
        <div
          className="
            fixed inset-0 z-[110]
            flex items-center justify-center
            bg-black/70
            px-4 py-6
            backdrop-blur-sm
          "
          onClick={() => setShowAuthPrompt(false)}
        >
          <div
            className="
              relative w-full max-w-md
              rounded-3xl bg-white p-7
              shadow-2xl dark:bg-dark-400
              sm:p-8
            "
            onClick={(event) => event.stopPropagation()}
          >
            {/* CLOSE BUTTON */}

            <button
              type="button"
              onClick={() => setShowAuthPrompt(false)}
              className="
                absolute right-5 top-5
                text-2xl text-gray-400
                hover:text-gray-700
                dark:hover:text-white
              "
              aria-label="Close"
            >
              ×
            </button>

            {/* ICON */}

            <div
              className="
                mx-auto flex h-16 w-16
                items-center justify-center
                rounded-full bg-red-100
                text-3xl dark:bg-red-500/20
              "
            >
              🔒
            </div>

            {/* MESSAGE */}

            <div className="mt-5 text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {language === "en"
                  ? "Save Your Assessment"
                  : language === "tl"
                  ? "I-save ang Iyong Assessment"
                  : "I-save ang Imong Assessment"}
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
                {language === "en"
                  ? "Your pre-diagnosis result has been preserved. Please log in or create an account to save it to your assessment history."
                  : language === "tl"
                  ? "Napanatili ang iyong resulta ng pre-diagnosis. Mag-log in o gumawa ng account upang mai-save ito sa iyong assessment history."
                  : "Gipreserbar ang imong resulta sa pre-diagnosis. Palihog pag-log in o paghimo og account aron ma-save kini sa imong assessment history."}
              </p>
            </div>

            {/* ACTIONS */}

            <div className="mt-7 space-y-3">
              <button
                type="button"
                onClick={() => {
                  window.location.href =
                    "/login?redirect=%2Fpre-diagnosis";
                }}
                className="
                  group inline-flex min-h-12 w-full
                  items-center justify-center gap-2
                  rounded-xl
                  bg-gradient-to-r from-red-600 to-red-500
                  px-6 py-4
                  text-sm font-bold text-white
                  shadow-lg shadow-red-500/20
                  transition duration-200
                  hover:-translate-y-0.5
                  hover:from-red-700 hover:to-red-600
                  hover:shadow-xl hover:shadow-red-500/25
                "
              >
                {language === "en"
                  ? "Log In"
                  : language === "tl"
                  ? "Mag-log In"
                  : "Pag-log In"}
              </button>

              <button
                type="button"
                onClick={() => {
                  window.location.href =
                    "/register?redirect=%2Fpre-diagnosis";
                }}
                className="
                  w-full rounded-xl
                  border border-red-200 bg-white
                  px-6 py-4
                  text-sm font-bold text-red-600
                  transition duration-200
                  hover:border-red-400 hover:bg-red-50
                  dark:border-red-900
                  dark:bg-dark-300
                  dark:text-red-400
                  dark:hover:bg-red-950/30
                "
              >
                {language === "en"
                  ? "Create an Account"
                  : language === "tl"
                  ? "Gumawa ng Account"
                  : "Paghimo og Account"}
              </button>

              <button
                type="button"
                onClick={() => setShowAuthPrompt(false)}
                className="
                  w-full py-2
                  text-sm font-semibold
                  text-gray-500
                  transition-colors
                  hover:text-gray-800
                  dark:text-gray-400
                  dark:hover:text-white
                "
              >
                {language === "en"
                  ? "Maybe Later"
                  : language === "tl"
                  ? "Mamaya Na"
                  : "Unya Na"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}