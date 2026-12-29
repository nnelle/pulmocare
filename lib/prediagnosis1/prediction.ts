
import type { DiseaseName } from "./diseases";
import { DISEASE_PROFILES } from "./diseases";

import type {
  SymptomId,
  SymptomAnswers,
} from "./symptoms";

import { getSelectedSymptoms } from "./questions";

// ============================================================
// CONFIGURATION
// ============================================================

/**
 * Minimum normalized disease-match score required
 * before a disease can be returned as a qualifying match.
 *
 * This is a system-defined threshold, not a clinically
 * validated diagnostic threshold.
 */
export const DISEASE_MATCH_THRESHOLD = 50;

// ============================================================
// TYPES
// ============================================================

export type MatchLevel =
  | "LOW"
  | "MODERATE"
  | "HIGH";

export type DiseaseScore = {
  disease: DiseaseName;
  displayName: string;
  rawScore: number;
  score: number;
  maximumScore: number;
  matchedSymptoms: SymptomId[];
};

export type DiseaseMatch = {
  disease: DiseaseName;
  displayName: string;
  score: number;
  matchLevel: MatchLevel;
  matchedSymptoms: SymptomId[];
};

export type PredictionResult = {
  disease: DiseaseName;
  displayName: string;
  score: number;
  matchLevel: MatchLevel;
  matchedSymptoms: SymptomId[];
  matchedDiseases: DiseaseMatch[];
};

// ============================================================
// IDENTIFY ASSESSED SYMPTOMS
// ============================================================

/**
 * Identifies which symptoms have actually been assessed
 * based on the answers provided.
 *
 * Conditional symptoms are included only when their
 * corresponding follow-up questions are applicable
 * and answered.
 *
 * This prevents hidden questions from contributing
 * to the maximum possible score.
 */
function getAssessedSymptomIds(
  answers: Partial<SymptomAnswers>,
): Set<SymptomId> {
  const assessed = new Set<SymptomId>();

  // ----------------------------------------------------------
  // QUESTION 1 — COUGH
  // ----------------------------------------------------------

  if (answers.cough === true) {
    // Both duration criteria are assessed when
    // the patient answers the cough-duration question.
    if (answers.coughDuration !== undefined) {
      assessed.add("cough_one_week_or_more");
      assessed.add("cough_2_weeks_or_more");
    }

    // Both symptoms are assessed when the patient
    // answers the cough-description question.
    if (answers.coughDescription !== undefined) {
      assessed.add("phlegm");
      assessed.add("coughing_blood");
    }
  }

  // ----------------------------------------------------------
  // QUESTION 2 — FEVER
  // ----------------------------------------------------------

  if (
    answers.fever === true &&
    answers.feverSeverity !== undefined
  ) {
    // Both fever categories are assessed because
    // the patient selects either Mild or High.
    assessed.add("mild_fever");
    assessed.add("high_fever");
  }

  // ----------------------------------------------------------
  // QUESTION 3 — CHEST PAIN
  // ----------------------------------------------------------

  if (answers.chestPain !== undefined) {
    assessed.add("chest_discomfort");
  }

  // ----------------------------------------------------------
  // QUESTION 4 — FATIGUE
  // ----------------------------------------------------------

  if (answers.fatigue !== undefined) {
    assessed.add("fatigue");
  }

  // ----------------------------------------------------------
  // QUESTION 5 — BREATHING
  // ----------------------------------------------------------

  if (Array.isArray(answers.breathingSymptoms)) {
    assessed.add("difficulty_breathing");
    assessed.add("rapid_breathing");
    assessed.add("wheezing");
  }

  // ----------------------------------------------------------
  // QUESTION 6 — SUDDEN ONSET SYMPTOMS
  // ----------------------------------------------------------

  if (Array.isArray(answers.suddenOnsetSymptoms)) {
    assessed.add("sudden_onset");
    assessed.add("sore_throat");
    assessed.add("runny_or_stuffy_nose");
    assessed.add("body_aches");
    assessed.add("headache");
  }

  // ----------------------------------------------------------
  // QUESTION 7 — OTHER SYMPTOMS
  // ----------------------------------------------------------

  if (Array.isArray(answers.otherSymptoms)) {
    assessed.add("night_sweats");
    assessed.add("weight_loss");
    assessed.add("loss_of_appetite");
    assessed.add("recent_cold_or_flu");
    assessed.add("chills");
  }

  return assessed;
}

// ============================================================
// MAXIMUM POSSIBLE SCORE
// ============================================================

/**
 * Calculate the maximum possible score using only
 */
function calculateMaximumScore(
  disease: DiseaseName,
): number {
  const profile = DISEASE_PROFILES[disease];

  return Object.values(profile.symptoms).reduce(
    (total, weight) => total + Math.max(weight ?? 0, 0),
    0,
  );
}

// ============================================================
// SCORE NORMALIZATION
// ============================================================

/**
 * Formula:
 *
 * Normalized score =
 * (Raw score / Maximum possible score) × 100
 *
 * This is a rule-based symptom-matching score,
 * not a probability.
 */
function normalizeScore(
  rawScore: number,
  maximumScore: number,
): number {
  if (maximumScore <= 0) {
    return 0;
  }

  const normalized =
    (rawScore / maximumScore) * 100;

  return Math.max(
    0,
    Math.min(100, normalized),
  );
}

// ============================================================
// MATCH LEVEL
// ============================================================

/**
 * Descriptive categories for the matching score.
 *
 * These categories do not represent medical certainty.
 */
function getMatchLevel(
  score: number,
): MatchLevel {
  if (score >= 75) {
    return "HIGH";
  }

  if (score >= 50) {
    return "MODERATE";
  }

  return "LOW";
}

// ============================================================
// COUGH DURATION NORMALIZATION
// ============================================================

/**
 * A cough lasting two weeks or longer also satisfies
 * the one-week-or-longer criterion.
 *
 * This allows the same duration answer to match
 * the appropriate disease profiles.
 */
function normalizeSymptoms(
  symptoms: SymptomId[],
): Set<SymptomId> {
  const normalized = new Set(symptoms);

  if (normalized.has("cough_2_weeks_or_more")) {
    normalized.add("cough_one_week_or_more");
  }

  return normalized;
}

// ============================================================
// CALCULATE ONE DISEASE SCORE
// ============================================================

function calculateDiseaseScore(
  disease: DiseaseName,
  selectedSymptoms: Set<SymptomId>,
  assessedSymptoms: Set<SymptomId>,
): DiseaseScore {
  const profile = DISEASE_PROFILES[disease];

  let rawScore = 0;

  const matchedSymptoms: SymptomId[] = [];

  // ----------------------------------------------------------
  // SCORE MATCHED SYMPTOMS
  // ----------------------------------------------------------

  for (const [symptom, weight] of Object.entries(
    profile.symptoms,
  )) {
    const symptomId = symptom as SymptomId;

    // Ignore symptoms that were not assessed.
    if (!assessedSymptoms.has(symptomId)) {
      continue;
    }

    // Only selected symptoms contribute to the raw score.
    if (!selectedSymptoms.has(symptomId)) {
      continue;
    }

    rawScore += weight;
    matchedSymptoms.push(symptomId);
  }

  // ----------------------------------------------------------
  // MAXIMUM score
  // ----------------------------------------------------------

  const maximumScore = calculateMaximumScore(disease);

  // ----------------------------------------------------------
  // NORMALIZE SCORE
  // ----------------------------------------------------------

  const normalizedScore = normalizeScore(
    rawScore,
    maximumScore,
  );

  return {
    disease,
    displayName: profile.displayName,
    rawScore,
    score: Number(normalizedScore.toFixed(2)),
    maximumScore,
    matchedSymptoms,
  };
}

// ============================================================
// RANK ALL DISEASES
// ============================================================

/**
 * Calculate and rank all four disease profiles
 * using the patient's selected and assessed symptoms.
 *
 * Diseases are ordered from highest to lowest score.
 */
export function rankDiseases(
  answers: Partial<SymptomAnswers>,
): DiseaseScore[] {
  const symptoms = getSelectedSymptoms(answers);

  const normalizedSymptoms = normalizeSymptoms(
    symptoms,
  );

  const assessedSymptoms = getAssessedSymptomIds(
    answers,
  );

  const scores = (
    Object.keys(DISEASE_PROFILES) as DiseaseName[]
  ).map((disease) =>
    calculateDiseaseScore(
      disease,
      normalizedSymptoms,
      assessedSymptoms,
    ),
  );

  return scores.sort(
    (a, b) => b.score - a.score,
  );
}

// ============================================================
// PREDICT DISEASE
// ============================================================

/**
 * Return the highest-scoring qualifying disease.
 *
 * If multiple diseases have the same highest score,
 * all tied diseases are included in matchedDiseases.
 *
 * Returns null when:
 * - No symptoms were selected.
 * - No disease reaches the matching threshold.
 */
export function predictDisease(
  answers: Partial<SymptomAnswers>,
): PredictionResult | null {
  const symptoms = getSelectedSymptoms(answers);

  if (symptoms.length === 0) {
    return null;
  }

  const rankedDiseases = rankDiseases(answers);

  const best = rankedDiseases[0];

  if (
    !best ||
    best.score < DISEASE_MATCH_THRESHOLD
  ) {
    return null;
  }

  // ----------------------------------------------------------
  // COLLECT ALL TOP-SCORING DISEASES
  // ----------------------------------------------------------

  const matchedDiseases: DiseaseMatch[] =
    rankedDiseases
      .filter((item) => item.score === best.score)
      .map((item) => ({
        disease: item.disease,
        displayName: item.displayName,
        score: item.score,
        matchLevel: getMatchLevel(item.score),
        matchedSymptoms: item.matchedSymptoms,
      }));

  // ----------------------------------------------------------
  // RETURN RESULT
  // ----------------------------------------------------------

  return {
    disease: best.disease,
    displayName: best.displayName,
    score: best.score,
    matchLevel: getMatchLevel(best.score),
    matchedSymptoms: best.matchedSymptoms,
    matchedDiseases,
  };
}
