
"use client";

import { useEffect, useRef, useState } from "react";
import { savePredictionResult } from "@/lib/actions/auth.actions";

type Language = "en" | "tl" | "ceb";

export type DiseaseMatch = {
  disease: string;
  displayName: string;
  score: number;
  matchLevel: "LOW" | "MODERATE" | "HIGH";
  matchedSymptoms: string[];
  negativeSymptoms?: string[];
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
};

export default function PredictionResultModal({
  result,
  language,
  symptoms,
  onClose,
}: PredictionResultModalProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

  const hasAttemptedPendingSave = useRef(false);

  const isCompleted = result.status === "completed";
  const isNoMatch =
    result.status === "no_match" ||
    (!result.can_predict && !result.prediction);

  const isUrgent = result.triage?.red_flag === true;

  // ============================================================
  // TRANSLATIONS
  // ============================================================

  const translations = {
    title: {
      en: "Pre-Diagnosis Result",
      tl: "Resulta ng Pre-Diagnosis",
      ceb: "Resulta sa Pre-Diagnosis",
    },
    completed: {
      en: "Assessment Completed",
      tl: "Nakumpleto ang Pagsusuri",
      ceb: "Nahuman ang Pagsusi",
    },
    noMatch: {
      en: "No Qualifying Match",
      tl: "Walang Sapat na Pagtutugma",
      ceb: "Walay Nakaabot nga Pagtugma",
    },
    matchLevel: {
      en: "Match level",
      tl: "Antas ng pagtutugma",
      ceb: "Lebel sa pagtugma",
    },
    preDiagnosis: {
      en: "Symptom Assessment",
      tl: "Pagsusuri ng mga Sintomas",
      ceb: "Pagsusi sa mga Sintomas",
    },
    systemMessage: {
      en: "System Message",
      tl: "Mensahe ng System",
      ceb: "Mensahe sa System",
    },
    save: {
      en: "Save Result",
      tl: "I-save ang Resulta",
      ceb: "I-save ang Resulta",
    },
    saving: {
      en: "Saving...",
      tl: "Sine-save...",
      ceb: "Gina-save...",
    },
    saved: {
      en: "Saved ✓",
      tl: "Na-save ✓",
      ceb: "Na-save ✓",
    },
  };

  const t = (key: keyof typeof translations) =>
    translations[key][language];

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

  const formatPrediction = (prediction: string | null) => {
    if (!prediction) return "";

    return prediction
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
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
          displayName: formatPrediction(result.prediction),
          score: result.disease_match_score,
          matchLevel: result.match_level ?? "MODERATE",
          matchedSymptoms: [],
        },
      ];
    }

    return [];
  };

  const diseaseMatches = getDiseaseMatches();

  // ============================================================
  // COUGHING BLOOD WARNING
  // ============================================================

  const hasCoughingBlood =
    diseaseMatches.some((match) =>
      match.matchedSymptoms.includes("coughing_blood"),
    ) ||
    /coughing[_\s-]?blood|blood in (the )?phlegm/i.test(
      symptoms,
    );

  // ============================================================
  // AUTOMATIC SAVE AFTER LOGIN
  // ============================================================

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
          respiratorySymptoms:
            pending.respiratorySymptoms ?? false,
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

        sessionStorage.removeItem(
          "pulmocare_pending_prediction",
        );

        setIsSaved(true);

        alert(
          language === "tl"
            ? "Matagumpay na na-save ang iyong assessment."
            : language === "ceb"
              ? "Malampuson nga na-save ang imong assessment."
              : "Your assessment has been saved successfully.",
        );
      } catch (error) {
        console.error(
          "Automatic assessment save error:",
          error,
        );
      } finally {
        setIsSaving(false);
      }
    };

    void savePendingPrediction();
  }, [language]);

  // ============================================================
  // SAVE RESULT
  // ============================================================

  const handleSave = async () => {
    try {
      setIsSaving(true);

      if (!symptoms.trim()) {
        throw new Error("Symptoms information is missing.");
      }

      const predictionData = {
        prediction: result.prediction,
        confidence: result.disease_match_score,
        status: result.status,
        triageLevel: result.triage?.level ?? "",
        redFlag: result.triage?.red_flag ?? false,
        respiratorySymptoms:
          result.triage?.respiratory_symptoms ?? false,
        symptoms: symptoms.trim(),
        redFlagMatches: result.red_flag_matches ?? [],
        message: result.message,
        probabilities: {},
      };

      const response = await savePredictionResult(
        predictionData,
      );

      // Preserve the result when the user is a guest.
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
      console.error("Save pre-diagnosis error:", error);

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
  // MODAL
  // ============================================================

  return (
    <>
      {/* MAIN RESULT MODAL */}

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
          {/* HEADER */}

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
                      : isCompleted
                        ? "bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-300"
                        : "bg-yellow-100 text-yellow-600 dark:bg-yellow-500/20 dark:text-yellow-300"
                  }
                `}
              >
                {isUrgent ? "⚠️" : isCompleted ? "✓" : "ℹ️"}
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-red-500">
                  PulmoCare
                </p>

                <h2 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                  {t("title")}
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

          {/* SCROLLABLE CONTENT */}

          <div className="overflow-y-auto px-6 py-6 sm:px-8">
            {/* ASSESSMENT STATUS */}

            <div
              className={`
                rounded-2xl border p-5
                ${
                  isCompleted
                    ? "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/20"
                    : "border-yellow-200 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950/30"
                }
              `}
            >
              <div className="flex items-start gap-3">
                <span className="text-xl">
                  {isCompleted ? "✓" : "ℹ️"}
                </span>

                <div>
                  <p
                    className={`
                      font-bold
                      ${
                        isCompleted
                          ? "text-green-800 dark:text-green-200"
                          : "text-yellow-800 dark:text-yellow-200"
                      }
                    `}
                  >
                    {isCompleted ? t("completed") : t("noMatch")}
                  </p>

                  <p
                    className={`
                      mt-2 text-sm leading-6
                      ${
                        isCompleted
                          ? "text-green-800 dark:text-green-200"
                          : "text-yellow-800 dark:text-yellow-200"
                      }
                    `}
                  >
                    {isCompleted
                      ? language === "en"
                        ? "Your symptom assessment has been completed. Review the matching results below."
                        : language === "tl"
                          ? "Nakumpleto na ang pagsusuri ng iyong mga sintomas. Tingnan sa ibaba ang mga resulta ng pagtutugma."
                          : "Nahuman na ang pagsusi sa imong mga sintomas. Tan-awa sa ubos ang mga resulta sa pagtugma."
                      : language === "en"
                        ? "Your assessment is complete, but none of the pulmonary infection categories reached the required symptom-match threshold."
                        : language === "tl"
                          ? "Nakumpleto ang iyong pagsusuri, ngunit walang pulmonary infection category ang umabot sa kinakailangang symptom-match threshold."
                          : "Nahuman ang imong pagsusi, apan walay pulmonary infection category nga nakaabot sa gikinahanglang symptom-match threshold."}
                  </p>
                </div>
              </div>
            </div>

            {/* DISEASE MATCH SCORES */}

            {result.can_predict && diseaseMatches.length > 0 && (
              <div className="mt-6">
                <div className="mb-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    {language === "en"
                      ? "Disease Match Results"
                      : language === "tl"
                        ? "Mga Resulta ng Pagtutugma"
                        : "Mga Resulta sa Pagtugma"}
                  </p>

                  <p className="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-300">
                    {language === "en"
                      ? "These percentages represent symptom-match scores, not disease probabilities."
                      : language === "tl"
                        ? "Ang mga porsyentong ito ay symptom-match scores, hindi posibilidad na mayroon kang sakit."
                        : "Kini nga mga porsyento mao ang symptom-match scores, dili posibilidad nga aduna kay sakit."}
                  </p>
                </div>

                <div className="space-y-4">
                  {diseaseMatches.map((match) => (
                    <div
                      key={match.disease}
                      className="
                        rounded-xl border border-gray-200
                        p-4 dark:border-dark-500
                      "
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white">
                            {match.displayName}
                          </p>

                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {t("matchLevel")}:{" "}
                            {getMatchLevelLabel(match.matchLevel)}
                          </p>
                        </div>

                        <p className="shrink-0 text-xl font-bold text-gray-900 dark:text-white">
                          {match.score.toFixed(2)}%
                        </p>
                      </div>

                      {/* SCORE BAR */}

                      <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-dark-500">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-red-600 to-red-500 transition-all"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, match.score),
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PRE-DIAGNOSIS INTERPRETATION */}

            {result.can_predict && diseaseMatches.length > 0 && (
              <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-5 dark:border-dark-500 dark:bg-dark-400">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  {t("preDiagnosis")}
                </p>

                {diseaseMatches.length === 1 ? (
                  <p className="mt-3 text-lg font-semibold leading-7 text-gray-900 dark:text-white">
                    {language === "en"
                      ? `The symptoms you reported show a match with ${diseaseMatches[0].displayName}.`
                      : language === "tl"
                        ? `Ang mga sintomas na iyong iniulat ay nagpapakita ng pagtutugma sa ${diseaseMatches[0].displayName}.`
                        : `Ang mga sintomas nga imong gitaho adunay pagtugma sa ${diseaseMatches[0].displayName}.`}
                  </p>
                ) : (
                  <>
                    <p className="mt-3 text-lg font-semibold leading-7 text-gray-900 dark:text-white">
                      {language === "en"
                        ? "Your symptoms show equal matching scores across multiple pulmonary infection categories."
                        : language === "tl"
                          ? "Magkakapantay ang symptom-match scores ng iyong mga sintomas sa maraming kategorya ng pulmonary infection."
                          : "Parehas ang symptom-match scores sa imong mga sintomas sa daghang kategorya sa pulmonary infection."}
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
                  <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm leading-6 text-red-700 dark:bg-red-950/30 dark:text-red-300">
                    {language === "en"
                      ? "Important note: Coughing blood can be associated with serious conditions. Please seek prompt medical evaluation."
                      : language === "tl"
                        ? "Mahalagang paalala: Ang pag-ubo ng dugo ay maaaring maiugnay sa malulubhang kondisyon. Magpatingin agad sa healthcare professional."
                        : "Mahalagang pahimangno: Ang pag-ubo og dugo mahimong may kalabutan sa seryosong kondisyon. Pangayo dayon og medikal nga pagsusi."}
                  </p>
                )}
              </div>
            )}

            {/* NO QUALIFYING MATCH */}

            {isNoMatch && (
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
                        ? "No Qualifying Disease Match"
                        : language === "tl"
                          ? "Walang Sapat na Disease Match"
                          : "Walay Nakaabot nga Disease Match"}
                    </p>

                    <p className="mt-2 text-sm leading-6 text-yellow-800 dark:text-yellow-200">
                      {language === "en"
                        ? "The symptoms you reported did not reach the system's required matching threshold for any of the included pulmonary infection categories. This does not rule out a pulmonary infection or another health condition. Consider consulting a healthcare professional for further evaluation."
                        : language === "tl"
                          ? "Hindi umabot sa kinakailangang matching threshold ng system ang mga sintomas na iyong iniulat para sa alinman sa mga pulmonary infection category. Hindi nito inaalis ang posibilidad ng pulmonary infection o iba pang kondisyon. Kumonsulta sa healthcare professional para sa karagdagang pagsusuri."
                          : "Wala nakaabot sa gikinahanglang matching threshold sa system ang mga sintomas nga imong gitaho alang sa bisan hain sa mga pulmonary infection category. Dili niini ipasabot nga walay pulmonary infection o laing kondisyon. Konsultaha ang healthcare professional alang sa dugang nga pagsusi."}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* SYSTEM MESSAGE */}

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
                {t("systemMessage")}
              </p>

              <p className="mt-3 text-base leading-7 text-gray-800 dark:text-gray-200">
                {result.message}
              </p>
            </div>

            {/* URGENT WARNING, IF PRESENT */}

            {isUrgent && (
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
                          ? "Inirerekomenda ang Medikal na Pagsusuri"
                          : "Girekomenda ang Medikal nga Pagsusi"}
                    </p>

                    <p className="mt-2 text-sm leading-6 text-red-700 dark:text-red-300">
                      {language === "en"
                        ? "Potential warning signs were detected. Please seek prompt medical evaluation."
                        : language === "tl"
                          ? "May nakitang posibleng warning signs. Mangyaring magpatingin agad sa healthcare professional."
                          : "Adunay posibleng warning signs nga nakita. Palihog pangayo dayon og medikal nga pagsusi."}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* MEDICAL DISCLAIMER */}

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
                  ? "This result is a preliminary symptom assessment only. The matching scores are not probabilities and do not constitute a medical diagnosis. This assessment does not replace evaluation, diagnosis, or treatment by a qualified healthcare professional."
                  : language === "tl"
                    ? "Ang resultang ito ay paunang pagsusuri lamang ng mga sintomas. Ang mga matching score ay hindi posibilidad at hindi katumbas ng medikal na diagnosis. Hindi nito pinapalitan ang pagsusuri, diagnosis, o paggamot ng isang kwalipikadong healthcare professional."
                    : "Kini nga resulta usa lamang ka pasiunang pagsusi sa mga sintomas. Ang matching scores dili mga posibilidad ug dili kini medikal nga diagnosis. Dili kini mopuli sa evaluation, diagnosis, o pagtambal sa usa ka kwalipikadong healthcare professional."}
              </p>
            </div>
          </div>

          {/* FOOTER */}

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
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || isSaved}
              className="
                group inline-flex min-h-12 w-full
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
                ? t("saving")
                : isSaved
                  ? t("saved")
                  : t("save")}
            </button>
          </div>
        </div>
      </div>

      {/* LOGIN / REGISTER PROMPT */}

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
