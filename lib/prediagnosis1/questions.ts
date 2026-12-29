
import type { SymptomId, SymptomAnswers } from "./symptoms";

// ============================================================
// QUESTION TYPES
// ============================================================

export type QuestionType =
  | "yes_no"
  | "single_select"
  | "multi_select";

export type QuestionOption = {
  value: string;
  label: string;
  description?: string;
};

export type AssessmentQuestion = {
  id: string;
  type: QuestionType;
  question: string;
  description?: string;
  options: QuestionOption[];
  conditionalOn?: {
    questionId: string;
    value: string;
  };
};

// ============================================================
// SIX-QUESTION ASSESSMENT
// ============================================================

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // QUESTION 1 — COUGH

  {
    id: "cough",
    type: "yes_no",
    question: "Are you experiencing a cough?",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
    ],
  },

  {
    id: "coughDuration",
    type: "single_select",
    question: "How long have you been experiencing a cough?",
    description: "Select one answer.",
    conditionalOn: {
      questionId: "cough",
      value: "yes",
    },
    options: [
      {
        value: "less_than_one_week",
        label: "Less than one week",
      },
      {
        value: "one_week_or_longer",
        label: "One week or longer",
      },
      {
        value: "two_weeks_or_longer",
        label: "Two weeks or longer",
      },
    ],
  },

  {
    id: "coughDescription",
    type: "single_select",
    question: "How would you describe your cough?",
    description: "Select one answer.",
    conditionalOn: {
      questionId: "cough",
      value: "yes",
    },
    options: [
      {
        value: "phlegm",
        label: "Cough with phlegm",
      },
      {
        value: "phlegm_and_blood",
        label: "Cough with phlegm and blood",
      },
    ],
  },

  // QUESTION 2 — FEVER

  {
    id: "fever",
    type: "yes_no",
    question: "Are you experiencing a fever?",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
    ],
  },

  {
    id: "feverSeverity",
    type: "single_select",
    question: "How severe is your fever?",
    description: "Select one answer.",
    conditionalOn: {
      questionId: "fever",
      value: "yes",
    },
    options: [
      { value: "mild", label: "Mild" },
      { value: "high", label: "High" },
    ],
  },

  // QUESTION 3 — CHEST PAIN

  {
    id: "chestPain",
    type: "yes_no",
    question: "Are you experiencing chest pain?",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
    ],
  },

  // QUESTION 4 — FATIGUE

  {
    id: "fatigue",
    type: "yes_no",
    question: "Are you experiencing fatigue or unusual tiredness?",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
    ],
  },

  // QUESTION 5 — BREATHING

  {
    id: "breathingSymptoms",
    type: "multi_select",
    question: "How would you describe your breathing?",
    description: "Select all symptoms that apply.",
    options: [
      {
        value: "difficulty_breathing",
        label: "Difficulty breathing",
      },
      {
        value: "rapid_breathing",
        label: "Rapid breathing",
      },
      {
        value: "wheezing",
        label: "Whistling or squeaking sound when breathing",
      },
    ],
  },

  // QUESTION 6 — SUDDEN ONSET SYMPTOMS

  {
    id: "suddenOnsetSymptoms",
    type: "multi_select",
    question: "Have you experienced a sudden onset of any of these symptoms?",
    description: "Select all symptoms that apply. You may also leave this unanswered if none apply.",
    options: [
      {
        value: "sore_throat",
        label: "Sore throat",
        description: "Pain or irritation in your throat",
      },
      {
        value: "runny_or_stuffy_nose",
        label: "Runny or stuffy nose",
        description: "Runny nose or blocked nose",
      },
      {
        value: "body_aches",
        label: "Body aches",
        description: "Pain in your muscles or body",
      },
      {
        value: "headache",
        label: "Headache",
        description: "Pain in your head",
      },
    ],
  },

  // QUESTION 7 — OTHER SYMPTOMS

  {
    id: "otherSymptoms",
    type: "multi_select",
    question: "Are you experiencing any of these other symptoms?",
    description: "Select all symptoms that apply to you.",
    options: [
      {
        value: "night_sweats",
        label: "Night sweats",
        description: "Sweating excessively while sleeping",
      },
      {
        value: "weight_loss",
        label: "Unexplained weight loss",
        description: "Losing weight without trying",
      },
      {
        value: "loss_of_appetite",
        label: "Loss of appetite",
        description: "Not feeling hungry or eating less",
      },
      {
        value: "recent_cold_or_flu",
        label: "Recent cold or flu",
        description: "Having had a cold or flu recently",
      },
      {
        value: "chills",
        label: "Chills",
        description: "Feeling cold or shivering",
      },
    ],
  },
];

// ============================================================
// INITIAL ANSWERS
// ============================================================

export const INITIAL_SYMPTOM_ANSWERS: SymptomAnswers = {
  breathingSymptoms: [],
  suddenOnsetSymptoms: [],
  otherSymptoms: [],
};

// ============================================================
// CHECK QUESTION VISIBILITY
// ============================================================

export function shouldShowQuestion(
  question: AssessmentQuestion,
  answers: Partial<SymptomAnswers>,
): boolean {
  if (!question.conditionalOn) {
    return true;
  }

  const { questionId, value } = question.conditionalOn;

  if (value === "yes") {
    return answers[questionId as keyof SymptomAnswers] === true;
  }

  if (value === "no") {
    return answers[questionId as keyof SymptomAnswers] === false;
  }

  return (
    answers[questionId as keyof SymptomAnswers] === value
  );
}

// ============================================================
// GET VISIBLE QUESTIONS
// ============================================================

export function getVisibleQuestions(
  answers: Partial<SymptomAnswers>,
): AssessmentQuestion[] {
  return ASSESSMENT_QUESTIONS.filter((question) =>
    shouldShowQuestion(question, answers),
  );
}

// ============================================================
// CHECK WHETHER ASSESSMENT IS COMPLETE
// ============================================================

export function isAssessmentComplete(
  answers: Partial<SymptomAnswers>,
): boolean {
  const visibleQuestions = getVisibleQuestions(answers);

  return visibleQuestions.every((question) => {
    const answer = answers[
      question.id as keyof SymptomAnswers
    ];

    if (question.type === "multi_select") {
      return Array.isArray(answer);
    }

    return answer !== undefined && answer !== null;
  });
}

// ============================================================
// CONVERT ANSWERS INTO SYMPTOM IDS
// ============================================================

export function getSelectedSymptoms(
  answers: Partial<SymptomAnswers>,
): SymptomId[] {
  const symptoms = new Set<SymptomId>();

  // QUESTION 1 — COUGH

  if (answers.cough === true) {
    symptoms.add("cough");

    if (answers.coughDuration === "one_week_or_longer") {
      symptoms.add("cough_one_week_or_more");
    }

    if (answers.coughDuration === "two_weeks_or_longer") {
      symptoms.add("cough_one_week_or_more");
      symptoms.add("cough_2_weeks_or_more");
    }

    if (answers.coughDescription === "phlegm") {
      symptoms.add("phlegm");
    }

    if (answers.coughDescription === "phlegm_and_blood") {
      symptoms.add("phlegm");
      symptoms.add("coughing_blood");
    }
  }

  // QUESTION 2 — FEVER

  if (answers.fever === true) {
    if (answers.feverSeverity === "mild") {
      symptoms.add("mild_fever");
    }

    if (answers.feverSeverity === "high") {
      symptoms.add("high_fever");
    }
  }

  // QUESTION 3 — CHEST PAIN

  if (answers.chestPain === true) {
    symptoms.add("chest_discomfort");
  }

  // QUESTION 4 — FATIGUE

  if (answers.fatigue === true) {
    symptoms.add("fatigue");
  }

  // QUESTION 5 — BREATHING

  for (const symptom of answers.breathingSymptoms ?? []) {
    symptoms.add(symptom);
  }

   // QUESTION 6 — SUDDEN ONSET SYMPTOMS

  const suddenOnsetSymptoms = answers.suddenOnsetSymptoms ?? [];

  for (const symptom of suddenOnsetSymptoms) {
    symptoms.add(symptom);
  }

  // Automatically count sudden onset if at least one symptom is selected.

  if (suddenOnsetSymptoms.length > 0) {
    symptoms.add("sudden_onset");
  }

  // QUESTION 7 — OTHER SYMPTOMS

  for (const symptom of answers.otherSymptoms ?? []) {
    symptoms.add(symptom);
  }
  return Array.from(symptoms);
}
