import {
  DiseaseName,
  DISEASE_PROFILES,
} from "./diseases";

import {
  SymptomId,
} from "./symptoms";

import {
  QuestionState,
  getPositiveSymptoms,
  getNegativeSymptoms,
} from "./questions";

/**
 * Common normalized disease-match threshold.
 *
 * The score ranges from 0–100 and represents
 * how closely the collected symptoms match
 * the weighted symptom profile of a disease.
 *
 * This is NOT a probability and NOT a medically
 * validated diagnostic threshold.
 *
 * The value should be evaluated using the system's
 * validation/test cases.
 */
const DISEASE_MATCH_THRESHOLD = 50;

export type MatchLevel =
  | "LOW"
  | "MODERATE"
  | "HIGH";

export type DiseaseScore = {
  disease: DiseaseName;
  displayName: string;

  /**
   * Raw weighted score before normalization.
   */
  rawScore: number;

  /**
   * Normalized disease match score from 0–100.
   */
  score: number;

  /**
   * Maximum possible positive score
   * for the disease profile.
   */
  maximumScore: number;

  /**
   * Symptoms that contributed positively
   * to this disease's score.
   */
  positiveSymptoms: SymptomId[];

  /**
   * Symptoms explicitly denied by the user
   * that belong to this disease profile.
   */
  negativeSymptoms: SymptomId[];
};

export type DiseaseMatch = {
  disease: DiseaseName;
  displayName: string;
  score: number;
  matchLevel: MatchLevel;
  matchedSymptoms: SymptomId[];
  negativeSymptoms: SymptomId[];
};

export type PredictionResult = {
  disease: DiseaseName;
  displayName: string;

  /**
   * Normalized disease match score from 0–100.
   *
   * This is a rule-based match score,
   * not a probability.
   */
  score: number;

  /**
   * Descriptive level based on the normalized
   * disease match score.
   *
   * This is not statistical confidence.
   */
  matchLevel: MatchLevel;

  matchedSymptoms: SymptomId[];
  negativeSymptoms: SymptomId[];
  matchedDiseases: DiseaseMatch[];
};

/**
 * Calculate the maximum possible positive
 * score for a disease.
 *
 * Only positive symptom weights are included.
 */
function calculateMaximumScore(
  disease: DiseaseName,
): number {
  const profile =
    DISEASE_PROFILES[disease];

  return Object.values(
    profile.symptoms,
  ).reduce(
    (total, weight) =>
      total + Math.max(weight, 0),
    0,
  );
}

/**
 * Convert a raw disease score into a
 * normalized 0–100 match score.
 *
 * Formula:
 *
 * normalized score =
 * (raw score / maximum possible score) × 100
 *
 * Negative symptoms can reduce the raw score.
 * The resulting normalized score is clamped
 * between 0 and 100.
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
    Math.min(
      100,
      normalized,
    ),
  );
}

/**
 * Determine the descriptive match level
 * from the normalized disease match score.
 *
 * These levels describe the rule-based score.
 * They do not represent medical certainty
 * or statistical probability.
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

/**
 * Calculate the weighted score for one disease.
 */
function calculateDiseaseScore(
  disease: DiseaseName,
  positiveSymptoms: SymptomId[],
  negativeSymptoms: SymptomId[],
): DiseaseScore {
  const profile =
    DISEASE_PROFILES[disease];

  let rawScore = 0;

  const matchedSymptoms:
    SymptomId[] = [];

  const deniedSymptoms:
    SymptomId[] = [];

  const positiveSet =
  new Set(
    positiveSymptoms,
    );

  // A cough lasting two weeks or more also
  // satisfies the broader "more than one week"
  // duration criterion for disease scoring.
  // The original symptom IDs remain separate.
  if (
    positiveSet.has(
      "cough_2_weeks_or_more",
    )
  ) {
    positiveSet.add(
      "cough_more_than_one_week",
    );
  }

  const negativeSet =
    new Set(
      negativeSymptoms,
    );

  for (
    const [
      symptom,
      weight,
    ] of Object.entries(
      profile.symptoms,
    )
  ) {
    const symptomId =
      symptom as SymptomId;

    /**
     * Add the disease-specific weight
     * when the symptom is present.
     */
    if (
      positiveSet.has(
        symptomId,
      )
    ) {
      rawScore += weight;

      matchedSymptoms.push(
        symptomId,
      );
    }

    /**
     * Subtract the disease-specific weight
     * when the symptom was explicitly denied.
     */
    if (
      negativeSet.has(
        symptomId,
      )
    ) {
      rawScore -= weight;

      deniedSymptoms.push(
        symptomId,
      );
    }
  }

  const maximumScore =
    calculateMaximumScore(
      disease,
    );

  const normalizedScore =
    normalizeScore(
      rawScore,
      maximumScore,
    );

  return {
    disease,
    displayName:
      profile.displayName,
    rawScore,
    score:
      Number(
        normalizedScore.toFixed(2),
      ),
    maximumScore,
    positiveSymptoms:
      matchedSymptoms,
    negativeSymptoms:
      deniedSymptoms,
  };
}

/**
 * Predict the disease with the highest
 * normalized disease match score.
 *
 * A prediction is returned only when the
 * highest score reaches the common threshold.
 */




export function predictDisease(
  state: QuestionState,
): PredictionResult | null {
  const positiveSymptoms = getPositiveSymptoms(state);
  const negativeSymptoms = getNegativeSymptoms(state);

  if (positiveSymptoms.length === 0) {
    return null;
  }

  const scores = (
    Object.keys(DISEASE_PROFILES) as DiseaseName[]
  ).map((disease) =>
    calculateDiseaseScore(
      disease,
      positiveSymptoms,
      negativeSymptoms,
    ),
  );

  scores.sort((a, b) => b.score - a.score);

  const best = scores[0];

  if (!best || best.score < DISEASE_MATCH_THRESHOLD) {
    return null;
  }

  // Collect all diseases tied at the highest qualifying score.
  const matchedDiseases: DiseaseMatch[] = scores
    .filter((item) => item.score === best.score)
    .map((item) => ({
      disease: item.disease,
      displayName: item.displayName,
      score: item.score,
      matchLevel: getMatchLevel(item.score),
      matchedSymptoms: item.positiveSymptoms,
      negativeSymptoms: item.negativeSymptoms,
    }));

  // Preserve the existing fields while including all tied matches.
  return {
    ...matchedDiseases[0],
    matchedDiseases,
  };
}



/**
 * Return all diseases ranked by their
 * normalized 0–100 disease match score.
 */
export function rankDiseases(
  state: QuestionState,
): DiseaseScore[] {
  const positiveSymptoms =
    getPositiveSymptoms(
      state,
    );

  const negativeSymptoms =
    getNegativeSymptoms(
      state,
    );

  const scores = (
    Object.keys(
      DISEASE_PROFILES,
    ) as DiseaseName[]
  ).map(
    (disease) =>
      calculateDiseaseScore(
        disease,
        positiveSymptoms,
        negativeSymptoms,
      ),
  );

  return scores.sort(
    (a, b) =>
      b.score - a.score,
  );
}