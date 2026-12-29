export type SymptomId =
  // Question 1: Cough
  | "cough"
  | "cough_one_week_or_more"
  | "cough_2_weeks_or_more"
  | "phlegm"
  | "coughing_blood"

  // Question 2: Fever
  | "fever"
  | "mild_fever"
  | "high_fever"

  // Question 3: Chest pain
  | "chest_discomfort"

  // Question 4: Fatigue
  | "fatigue"

  // Question 5: Breathing
  | "difficulty_breathing"
  | "rapid_breathing"
  | "wheezing"

  // Question 6: Sudden onset symptoms
  | "sudden_onset"
  | "sore_throat"
  | "runny_or_stuffy_nose"
  | "body_aches"
  | "headache"

  // Question 7: Other symptoms
  | "night_sweats"
  | "weight_loss"
  | "loss_of_appetite"
  | "recent_cold_or_flu"
  | "chills";

/**
 * Answers collected from the seven-question assessment.
 */
export type SymptomAnswers = {
  // Question 1: Cough
  cough?: boolean;
  coughDuration?:
    | "less_than_one_week"
    | "one_week_or_longer"
    | "two_weeks_or_longer";
  coughDescription?:
    | "dry_cough"
    | "phlegm"
    | "phlegm_and_blood";

  // Question 2: Fever
  fever?: boolean;
  feverSeverity?: "mild" | "high";

  // Question 3: Chest pain
  chestPain?: boolean;

  // Question 4: Fatigue
  fatigue?: boolean;

  // Question 5: Breathing
  breathingSymptoms: (
    | "difficulty_breathing"
    | "rapid_breathing"
    | "wheezing"
  )[];

  // Question 6: Sudden onset symptoms
  suddenOnsetSymptoms: (
    | "sore_throat"
    | "runny_or_stuffy_nose"
    | "body_aches"
    | "headache"
  )[];

  // Question 7: Other symptoms
  otherSymptoms: (
    | "night_sweats"
    | "weight_loss"
    | "loss_of_appetite"
    | "recent_cold_or_flu"
    | "chills"
  )[];
};