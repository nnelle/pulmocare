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

import { interpretSymptomsFromText } from "@/lib/prediagnosis/textMatcher";
import { triageSymptoms } from "@/lib/prediagnosis/triage";
import {
  createQuestionState,
  getNextQuestion,
  recordAnswer,
  recordSupportingSymptoms,
  type FollowUpQuestion,
  type QuestionState,
  type QuestionAnswer,
} from "@/lib/prediagnosis/questions";
import type { SymptomId } from "@/lib/prediagnosis/symptoms";
import { predictDisease } from "@/lib/prediagnosis/prediction";

type Language = "en" | "tl" | "ceb";

const translations = {
  en,
  tl,
  ceb,
};

type PredictionResult = {
  success: boolean;
  status: string;
  can_predict: boolean;
  prediction: string | null;

  /**
   * Normalized disease match score.
   * This is not a probability.
   */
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

export default function PreDiagnosisPage() {
  const [language, setLanguage] = useState<Language>("en");
  const [symptoms, setSymptoms] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);

  // Rule-based follow-up state
  const [questionState, setQuestionState] =
    useState<QuestionState | null>(null);

  const [currentQuestion, setCurrentQuestion] =
    useState<FollowUpQuestion | null>(null);

  // Load saved language
  useEffect(() => {
    const savedLanguage = Cookies.get(
      "pulmocare-language",
    ) as Language;

    if (
      savedLanguage === "en" ||
      savedLanguage === "tl" ||
      savedLanguage === "ceb"
    ) {
      setLanguage(savedLanguage);
    }
  }, []);

  // Restore a guest's pending assessment after login or registration
  useEffect(() => {
    try {
      const pendingData = sessionStorage.getItem(
        "pulmocare_pending_prediction"
      );

      if (!pendingData) return;

      const pending: PendingPrediction = JSON.parse(pendingData);

      // Validate the essential assessment data
      if (
        typeof pending.status !== "string" ||
        typeof pending.confidence !== "number" ||
        typeof pending.symptoms !== "string" ||
        typeof pending.message !== "string"
      ) {
        console.error("Invalid pending prediction data.");
        return;
      }

      // Restore the original symptom description
      setSymptoms(pending.symptoms);

      // Restore the assessment result
      setResult({
        success: true,
        status: pending.status.toLowerCase(),
        can_predict: Boolean(pending.prediction),
        prediction: pending.prediction,
        disease_match_score: pending.confidence,
        message: pending.message,

        // The original save payload does not contain
        // the individual disease-match breakdown.
        matched_diseases: [],

        red_flag_matches: pending.redFlagMatches ?? [],

        triage: {
          level: pending.triageLevel || pending.status.toLowerCase(),
          red_flag: pending.redFlag ?? false,
          respiratory_symptoms:
            pending.respiratorySymptoms ?? false,
        },
      });

      // Clear any unfinished questionnaire state
      setQuestionState(null);
      setCurrentQuestion(null);

      console.log("Pending PulmoCare assessment restored.");
    } catch (error) {
      console.error(
        "Unable to restore pending assessment:",
        error
      );
    }
  }, []);

  // Listen for language changes
  useEffect(() => {
    const handleLanguageChange = () => {
      const savedLanguage = Cookies.get(
        "pulmocare-language",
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
      handleLanguageChange,
    );

    return () => {
      window.removeEventListener(
        "pulmocare-language-change",
        handleLanguageChange,
      );
    };
  }, []);

  const t = translations[language];

  // Build result
  const buildResult = (
    status: string,
    canPredict: boolean,
    message: string,
    detectedSymptoms: string[],
    redFlags: string[],
    prediction: ReturnType<typeof predictDisease> = null,
  ): PredictionResult => {
    const diseaseMatchScore = prediction?.score ?? 0;

    
    return {
      success: true,
      status: status.toLowerCase(),
      can_predict: canPredict,
      prediction: prediction?.disease ?? null,
      disease_match_score: diseaseMatchScore,
      match_level: prediction?.matchLevel,

      // Include all diseases tied at the highest score.
      matched_diseases:
        prediction?.matchedDiseases.map((match) => ({
          disease: match.disease,
          displayName: match.displayName,
          score: match.score,
          matchLevel: match.matchLevel,
          matchedSymptoms: match.matchedSymptoms,
          negativeSymptoms: match.negativeSymptoms,
        })) ?? [],

      message,
      red_flag_matches: redFlags,
      triage: {
        level: status.toLowerCase(),
        red_flag: status === "URGENT",
        respiratory_symptoms: detectedSymptoms.length > 0,
      },
    };

  };

  // Finish prediction
  const finishPrediction = (state: QuestionState) => {
    const positiveSymptoms = state.positiveSymptoms ?? [];
    const redFlags = state.redFlags ?? [];

    // Red flags
    if (redFlags.length > 0) {
      setResult(
        buildResult(
          "URGENT",
          false,
          "A symptom that may require prompt medical evaluation was identified.",
          positiveSymptoms,
          redFlags,
        ),
      );

      setQuestionState(state);
      setCurrentQuestion(null);
      return;
    }

    // Insufficient information
    if (positiveSymptoms.length < 5) {
      setResult(
        buildResult(
          "INSUFFICIENT",
          false,
          "The collected symptom information is not sufficient to provide a rule-based pre-diagnosis result.",
          positiveSymptoms,
          [],
        ),
      );

      setQuestionState(state);
      setCurrentQuestion(null);
      return;
    }

    // Disease scoring
    const prediction = predictDisease(state);

    // No disease reached threshold
    if (!prediction) {
      setResult(
        buildResult(
          "VALID",
          false,
          "The collected symptoms were sufficient for screening, but no pulmonary infection category reached the required disease-match threshold.",
          positiveSymptoms,
          [],
        ),
      );

      setQuestionState(state);
      setCurrentQuestion(null);
      return;
    }

    // Valid prediction
    setResult(
      buildResult(
        "VALID",
        true,
        "The screening questions have been completed and the collected symptom information has been evaluated.",
        positiveSymptoms,
        [],
        prediction,
      ),
    );

    setQuestionState(state);
    setCurrentQuestion(null);
  };

  // Continue adult follow-up questions
  const continueQuestionFlow = (state: QuestionState) => {
    const nextQuestion = getNextQuestion(state);

    if (nextQuestion) {
      setQuestionState(state);
      setCurrentQuestion(nextQuestion);
      setResult(null);
      return;
    }

    setQuestionState(state);
    setCurrentQuestion(null);
    setIsPredicting(true);

    setTimeout(() => {
      setIsPredicting(false);
      finishPrediction(state);
    }, 1500);
  };

  // Submit initial symptoms
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!symptoms.trim()) {
      return;
    }

    setLoading(true);
    setResult(null);
    setQuestionState(null);
    setCurrentQuestion(null);

    try {
      // 1. Interpret free-text symptoms
      const interpretation = interpretSymptomsFromText(
        symptoms.trim(),
      );

      // 2. Initial triage
      const triage = triageSymptoms(
        interpretation.symptoms,
        interpretation.redFlags,
      );

      console.log(
        "PulmoCare rule-based interpretation:",
        interpretation,
      );

      // 3. Red flag
      if (triage.status === "URGENT") {
        setResult(
          buildResult(
            "URGENT",
            false,
            triage.message,
            interpretation.symptoms,
            interpretation.redFlags,
          ),
        );

        return;
      }

      // 4. No relevant symptoms
      if (triage.status === "UNRELATED") {
        setResult(
          buildResult(
            "UNRELATED",
            false,
            triage.message,
            interpretation.symptoms,
            interpretation.redFlags,
          ),
        );

        return;
      }

      // 5. Create follow-up state
      const initialState = createQuestionState(
        interpretation.symptoms,
      );

      // 6. Start adult screening
      continueQuestionFlow(initialState);
    } catch (error) {
      console.error(
        "Rule-based pre-diagnosis failed:",
        error,
      );

      setResult({
        success: false,
        status: "error",
        can_predict: false,
        prediction: null,
        disease_match_score: 0,
        message:
          "Unable to process the symptoms. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle follow-up answers
  const handleFollowUpAnswer = (
    answer: QuestionAnswer | QuestionAnswer[],
  ) => {
    if (!questionState || !currentQuestion) {
      return;
    }

    // Multi-select question
    if (currentQuestion.type === "multi_select") {
      const updatedState = recordSupportingSymptoms(
        questionState,
        answer as SymptomId[],
      );

      continueQuestionFlow(updatedState);
      return;
    }

    // Normal question
    const updatedState = recordAnswer(
      questionState,
      currentQuestion.id,
      answer as QuestionAnswer,
    );

    continueQuestionFlow(updatedState);
  };

  // Format prediction label
  const formatPrediction = (prediction: string | null) => {
    if (!prediction) {
      return "";
    }

    return prediction
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  // Close result
  const closeResult = () => {
    setResult(null);
    setQuestionState(null);
    setCurrentQuestion(null);
  };

  return (
    <div className="pulmocare-background">
      <Navbar />
      <PatientTopbar user={null} />

      <main>
        <section className="px-4 pb-10 pt-16 sm:px-8 sm:pb-14 sm:pt-20 lg:px-12 lg:pt-18">
          {/* Background decoration */}
          <div className="pointer-events-none absolute right-0 top-20 h-72 w-72 rounded-full bg-[#E4B83D]/5 blur-3xl" />

          <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-[#D94A45]/5 blur-3xl" />

          <div className="relative mx-auto max-w-7xl">
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
              <div className="min-w-0 space-y-6">
            {/* Instructions */}
            <div
              className="
                group rounded-3xl border border-gray-200
                bg-white p-7 shadow-sm transition duration-300
                hover:-translate-y-0.5 hover:shadow-lg
                dark:border-dark-500 dark:bg-dark-400 sm:p-8
              "
            >
              {/* Header */}
              <div className="flex items-start gap-4">
                <div
                  className="
                    flex h-14 w-14 shrink-0 items-center
                    justify-center rounded-2xl
                    bg-gradient-to-br from-red-500/10 to-yellow-400/20
                    text-2xl ring-1 ring-red-100 transition duration-300
                    group-hover:scale-105 dark:ring-red-500/20
                  "
                >
                  🩺
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                    PulmoCare
                  </p>

                  <h2 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                    {language === "en"
                      ? "Before you begin"
                      : language === "tl"
                        ? "Bago ka magsimula"
                        : "Sa dili pa ka magsugod"}
                  </h2>

                  <p className="mt-2 text-sm leading-5 text-gray-600 dark:text-gray-300">
                    {language === "en"
                      ? "Describe the symptoms you are currently experiencing as accurately as possible."
                      : language === "tl"
                        ? "Ilarawan nang malinaw at tumpak hangga't maaari ang mga sintomas na iyong nararanasan."
                        : "Ihulagway sa tukma kutob sa mahimo ang mga sintomas nga imong nasinati karon."}
                  </p>
                </div>
              </div>

              
              {/* How the pre-diagnosis works */}
              <div className="mt-8 rounded-2xl border border-gray-100 bg-gray-50 p-5 dark:border-dark-500 dark:bg-dark-300">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                  {language === "en"
                    ? "How does the pre-diagnosis work?"
                    : language === "tl"
                      ? "Paano gumagana ang pre-diagnosis?"
                      : "Giunsa pagtrabaho ang pre-diagnosis?"}
                </h3>

                <div className="mt-5 space-y-5">

                 

                  {/* Step 2 */}
                  <div className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-100 text-xs                       font-bold text-red-600 dark:bg-red-950/40 dark:text-red-400">
                      1
                    </span>

                    <div>
                      <h4 className="text-xs font-semibold text-gray-900 dark:text-white">
                        {language === "en"
                          ? "Initial symptom screening"
                          : language === "tl"
                            ? "Paunang pagsusuri ng sintomas"
                            : "Inisyal nga pagsusi sa sintomas"}
                      </h4>

                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-100 text-xs                       font-bold text-red-600 dark:bg-red-950/40 dark:text-red-400">
                      2
                    </span>

                    <div>
                      <h4 className="text-xs font-semibold text-gray-900 dark:text-white">
                        {language === "en"
                          ? "Answer the follow-up questions"
                          : language === "tl"
                            ? "Sagutin ang mga karagdagang tanong"
                            : "Tubaga ang mga dugang nga pangutana"}
                      </h4>
                    </div>
                  </div>

                  {/* Step 4 */}
                  <div className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-100 text-xs                       font-bold text-red-600 dark:bg-red-950/40 dark:text-red-400">
                      3
                    </span>

                    <div>
                      <h4 className="text-xs font-semibold text-gray-900 dark:text-white">
                        {language === "en"
                          ? "View your preliminary assessment"
                          : language === "tl"
                            ? "Tingnan ang paunang pagsusuri"
                            : "Tan-awa ang imong pasiuna nga assessment"}
                      </h4>
                    </div>
                  </div>

                </div>
              </div>


              {/* Disclaimer */}
              <div className="mt-6 rounded-2xl border border-yellow-200 bg-gradient-to-r from-yellow-50 to-red-50 p-5 dark:border-yellow-900 dark:from-yellow-950/30 dark:to-red-950/20">
                <div className="flex items-start gap-3">
                  <span className="text-lg">⚠️</span>

                  <p className="text-xs leading-6 text-yellow-800 dark:text-yellow-200">
                    {language === "en"
                      ? "This pre-diagnosis is for preliminary assessment only and does not replace evaluation by a qualified healthcare professional."
                      : language === "tl"
                        ? "Ang pre-diagnosis na ito ay para lamang sa paunang pagsusuri at hindi kapalit ng pagsusuri ng isang kwalipikadong healthcare professional."
                        : "Kini nga pre-diagnosis para lamang sa pasiuna nga pagsusi ug dili mopuli sa pagtimbang-timbang sa usa ka kwalipikadong healthcare professional."}
                  </p>
                </div>
              </div>
            </div>
          </div>
            {/* Symptom screening form */}
            <div className="min-w-0">
              <form
                onSubmit={handleSubmit}
                className="
                  rounded-3xl border border-gray-200 bg-white
                  p-7 shadow-sm transition duration-300 hover:shadow-lg
                  dark:border-dark-500 dark:bg-dark-400 sm:p-8
                "
              >
                {/* Form header */}
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                    {language === "en"
                      ? "Symptom screening"
                      : language === "tl"
                        ? "Pagsusuri ng sintomas"
                        : "Pagsusi sa sintomas"}
                  </p>

                  <label
                    htmlFor="symptoms"
                    className="mt-2 block text-2xl font-bold text-gray-900 dark:text-white"
                  >
                    {language === "en"
                      ? "Describe your symptoms"
                      : language === "tl"
                        ? "Ilarawan ang iyong mga sintomas"
                        : "Ihulagway ang imong mga sintomas"}
                  </label>

                  <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                    {language === "en"
                      ? "Tell us what you are experiencing. You may write in English, Tagalog, or Cebuano."
                      : language === "tl"
                        ? "Sabihin kung ano ang iyong nararanasan. Maaari kang magsulat sa English, Tagalog, o Cebuano."
                        : "Isulti kung unsa ang imong nasinati. Mahimo kang mosulat sa English, Tagalog, o Cebuano."}
                  </p>
                </div>

                {/* Textarea */}
                <div className="relative mt-6">
                  <textarea
                    id="symptoms"
                    name="symptoms"
                    value={symptoms}
                    onChange={(event) =>
                      setSymptoms(event.target.value)
                    }
                    placeholder={
                      language === "en"
                        ? "Example: I have been coughing for one week with phlegm and I sometimes feel short of breath."
                        : language === "tl"
                          ? "Halimbawa: Isang linggo na akong inuubo at may plema at minsan ay nahihirapan akong huminga."
                          : "Pananglitan: Usa na ka semana akong nag-ubo ug naay plema ug usahay lisod akong pagginhawa."
                    }
                    rows={7}
                    className="
                      w-full resize-none rounded-2xl border
                      border-gray-200 bg-gray-50 px-5 py-4
                      text-sm leading-6 text-gray-900 outline-none
                      transition placeholder:text-gray-400
                      hover:border-gray-300 focus:border-red-500
                      focus:bg-white focus:ring-4 focus:ring-red-500/10
                      dark:border-dark-500 dark:bg-dark-300
                      dark:text-white dark:placeholder:text-gray-500
                      dark:focus:bg-dark-300
                    "
                  />

                  <p className="mt-2 text-xs leading-5 text-gray-500 dark:text-gray-400">
                    {language === "en"
                      ? "Please provide enough information for the system to evaluate your symptoms."
                      : language === "tl"
                        ? "Magbigay ng sapat na impormasyon upang masuri ng system ang iyong mga sintomas."
                        : "Palihog paghatag og igo nga impormasyon aron masusi sa system ang imong mga sintomas."}
                  </p>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading || !symptoms.trim()}
                  className="
                    group mt-6 inline-flex w-full items-center
                    justify-center rounded-xl bg-gradient-to-r
                    from-red-600 to-red-500 px-7 py-3.5
                    text-sm font-semibold text-white shadow-lg
                    shadow-red-500/20 transition duration-200
                    hover:-translate-y-0.5 hover:from-red-700
                    hover:to-red-600 hover:shadow-xl
                    hover:shadow-red-500/25 disabled:cursor-not-allowed
                    disabled:opacity-50 disabled:hover:translate-y-0
                  "
                >
                  {loading ? (
                    <>
                      <svg
                        className="mr-2 h-5 w-5 animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />

                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
                        />
                      </svg>

                      {language === "en"
                        ? "Analyzing..."
                        : language === "tl"
                          ? "Sinusuri..."
                          : "Gisusi..."}
                    </>
                  ) : (
                    <>
                      <span className="transition-transform duration-200 group-hover:scale-110">
                        🩺
                      </span>

                      <span className="ml-2">
                        {language === "en"
                          ? "Submit Symptoms"
                          : language === "tl"
                            ? "I-submit ang mga Sintomas"
                            : "I-submit ang mga Sintomas"}
                      </span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
        </section>

        <Footer t={t} />

        {/* Result / follow-up modal */}
        {(result || currentQuestion) && (
          <PredictionResultModal
            result={
              result ?? {
                success: true,
                status: "insufficient",
                can_predict: false,
                prediction: null,
                disease_match_score: 0,
                message:
                  "Additional information is needed before a pre-diagnosis result can be provided.",
              }
            }
            language={language}
            symptoms={symptoms}
            onClose={closeResult}
            followUpQuestion={currentQuestion}
            questionState={questionState}
            onFollowUpAnswer={handleFollowUpAnswer}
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
                {language === "en"
                  ? "Analyzing your symptoms..."
                  : language === "tl"
                    ? "Sinusuri ang iyong mga sintomas..."
                    : "Gisusi ang imong mga sintomas..."}
              </h2>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-300">
                {language === "en"
                  ? "Please wait while PulmoCare evaluates the information you provided."
                  : language === "tl"
                    ? "Mangyaring maghintay habang sinusuri ng PulmoCare ang impormasyong iyong ibinigay."
                    : "Palihug hulat samtang gisusi sa PulmoCare ang impormasyon nga imong gihatag."}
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
