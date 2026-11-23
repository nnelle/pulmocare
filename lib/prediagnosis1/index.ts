
import type {
  SymptomAnswers,
  SymptomId,
} from "./symptoms";

import {
  INITIAL_SYMPTOM_ANSWERS,
  isAssessmentComplete,
  getSelectedSymptoms,
} from "./questions";

import {
  predictDisease,
  rankDiseases,
  type PredictionResult,
  type DiseaseScore,
} from "./prediction";

// ============================================================
// START RESULT
// ============================================================

export type PrediagnosisStartResult = {
  answers: SymptomAnswers;
  isComplete: boolean;
};

// ============================================================
// ASSESSMENT RESULT
// ============================================================

export type PrediagnosisResult = {
  answers: SymptomAnswers;
  symptoms: SymptomId[];
  isComplete: boolean;
  prediction: PredictionResult | null;
  rankings: DiseaseScore[];

  status:
    | "QUESTIONING"
    | "COMPLETED"
    | "NO_MATCH";
};

// ============================================================
// START PREDIAGNOSIS
// ============================================================

/**
 * Initialize a new six-question assessment.
 */
export function startPrediagnosis(): PrediagnosisStartResult {
  const answers: SymptomAnswers = {
    ...INITIAL_SYMPTOM_ANSWERS,
    breathingSymptoms: [],
    otherSymptoms: [],
  };

  return {
    answers,
    isComplete: false,
  };
}

// ============================================================
// UPDATE ASSESSMENT ANSWERS
// ============================================================

/**
 * Update the patient's assessment answers.
 *
 * Conditional answers are cleared when their parent
 * question changes to No.
 */
export function updatePrediagnosisAnswers(
  answers: SymptomAnswers,
  updates: Partial<SymptomAnswers>,
): SymptomAnswers {
  const updatedAnswers: SymptomAnswers = {
    ...answers,
    ...updates,

    breathingSymptoms:
      updates.breathingSymptoms ??
      answers.breathingSymptoms,

    otherSymptoms:
      updates.otherSymptoms ??
      answers.otherSymptoms,
  };

  // ----------------------------------------------------------
  // CLEAR COUGH FOLLOW-UP ANSWERS
  // ----------------------------------------------------------

  if (
    updates.cough === false ||
    (updates.cough !== undefined &&
      updates.cough !== answers.cough)
  ) {
    updatedAnswers.coughDuration = undefined;
    updatedAnswers.coughDescription = undefined;
  }

  // ----------------------------------------------------------
  // CLEAR FEVER FOLLOW-UP ANSWER
  // ----------------------------------------------------------

  if (
    updates.fever === false ||
    (updates.fever !== undefined &&
      updates.fever !== answers.fever)
  ) {
    updatedAnswers.feverSeverity = undefined;
  }

  return updatedAnswers;
}

// ============================================================
// COMPLETE PREDIAGNOSIS
// ============================================================

/**
 * Evaluate the completed six-question assessment.
 *
 * Prediction is generated only after all visible
 * questions have been answered.
 */
export function completePrediagnosis(
  answers: SymptomAnswers,
): PrediagnosisResult {
  const complete = isAssessmentComplete(answers);

  const symptoms = getSelectedSymptoms(answers);

  // ----------------------------------------------------------
  // ASSESSMENT NOT COMPLETE
  // ----------------------------------------------------------

  if (!complete) {
    return {
      answers,
      symptoms,
      isComplete: false,
      prediction: null,
      rankings: [],
      status: "QUESTIONING",
    };
  }

  // ----------------------------------------------------------
  // RANK DISEASE PROFILES
  // ----------------------------------------------------------

  const rankings = rankDiseases(answers);

  // ----------------------------------------------------------
  // GENERATE PREDICTION
  // ----------------------------------------------------------

  const prediction = predictDisease(answers);

  // ----------------------------------------------------------
  // RETURN FINAL RESULT
  // ----------------------------------------------------------

  return {
    answers,
    symptoms,
    isComplete: true,
    prediction,
    rankings,
    status: prediction
      ? "COMPLETED"
      : "NO_MATCH",
  };
}

// ============================================================
// GET SELECTED SYMPTOMS
// ============================================================

/**
 * Return the symptom IDs selected by the patient.
 */
export function getPrediagnosisSymptoms(
  answers: Partial<SymptomAnswers>,
): SymptomId[] {
  return getSelectedSymptoms(answers);
}

// ============================================================
// CHECK ASSESSMENT COMPLETION
// ============================================================

/**
 * Check whether all currently visible questions
 * have been answered.
 *
 * Conditional cough and fever questions are only
 * required when the patient answers Yes.
 */
export function isPrediagnosisComplete(
  answers: Partial<SymptomAnswers>,
): boolean {
  return isAssessmentComplete(answers);
}
