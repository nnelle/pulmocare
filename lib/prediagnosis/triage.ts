
import {
  SymptomId,
  RedFlagId,
} from "./symptoms";

export type TriageStatus =
  | "URGENT"
  | "UNRELATED"
  | "VALID";

export type TriageResult = {
  status: TriageStatus;
  canProceed: boolean;
  message: string;
  symptoms: SymptomId[];
  redFlags: RedFlagId[];
};

/**
 * Determine the initial triage status.
 *
 * Red flags always take priority.
 *
 * Rules:
 *
 * 1. Red flag       → URGENT
 * 2. No symptoms    → UNRELATED
 * 3. 1+ symptoms    → VALID
 *
 * VALID means relevant respiratory symptoms
 * were identified and follow-up questioning
 * may proceed. It does NOT mean a disease
 * has been diagnosed.
 */
export const triageSymptoms = (
  symptoms: SymptomId[],
  redFlags: RedFlagId[] = [],
): TriageResult => {
  const uniqueSymptoms = Array.from(
    new Set(symptoms),
  );

  const uniqueRedFlags = Array.from(
    new Set(redFlags),
  );

  // 1. Red flags always take priority.
  if (uniqueRedFlags.length > 0) {
    return {
      status: "URGENT",
      canProceed: false,
      message:
        "A symptom that may require prompt medical evaluation was identified.",
      symptoms: uniqueSymptoms,
      redFlags: uniqueRedFlags,
    };
  }

  // 2. No relevant respiratory symptoms.
  if (uniqueSymptoms.length === 0) {
    return {
      status: "UNRELATED",
      canProceed: false,
      message:
        "No relevant respiratory symptoms were identified.",
      symptoms: [],
      redFlags: [],
    };
  }

  // 3. Relevant symptoms were identified.
  return {
    status: "VALID",
    canProceed: true,
    message:
      "Relevant respiratory symptoms were identified. Follow-up questioning may proceed.",
    symptoms: uniqueSymptoms,
    redFlags: [],
  };
};
