import {
  DiseaseName,
} from "./diseases";

import {
  SymptomId,
  RedFlagId,
} from "./symptoms";

export type QuestionAnswer = string;

export type QuestionType =
  | "multiple_choice"
  | "multi_select";

export type QuestionOption = {
  value: string;
  label: string;
  positiveSymptoms?: SymptomId[];
  negativeSymptoms?: SymptomId[];
  removeSymptoms?: SymptomId[];
  redFlagSymptoms?: RedFlagId[];
};

export type FollowUpQuestion = {
  id: string;
  type: QuestionType;
  question: string;
  priority: number;
  diseases: DiseaseName[];
  refinesSymptoms?: SymptomId[];
  detectsSymptoms?: SymptomId[];
  options: QuestionOption[];
};

export type QuestionState = {
  initialSymptoms: SymptomId[];
  asked: string[];
  answers: Record<string, string>;
  positiveSymptoms: SymptomId[];
  negativeSymptoms: SymptomId[];
  redFlags: RedFlagId[];
};

// ============================================================
// SET 1 — GENERAL SCREENING QUESTIONS
// ============================================================

const SET_1_QUESTION_IDS = [
  "cough",
  "fever",
  "chest_discomfort",
  "fatigue",
  "phlegm",
  "breathing",
  "coughing_blood",
  "chills",
  "runny_nose",
  "sore_throat",
] as const;

// ============================================================
// FOLLOW-UP QUESTIONS
// ============================================================

export const FOLLOW_UP_QUESTIONS:
  FollowUpQuestion[] = [

  // ==========================================================
  // 1. COUGH + COUGH DURATION
  // ==========================================================

  {
    id: "cough",
    type: "multiple_choice",
    question:
      "Do you have a cough? If yes, how long have you been coughing?",
    priority: 100,
    diseases: [
      "tuberculosis",
      "pneumonia",
      "acute_bronchitis",
      "influenza",
    ],
    detectsSymptoms: [
      "cough",
    ],
    options: [
      {
        value: "more_than_2_weeks",
        label: "More than 2 weeks",
        positiveSymptoms: [
          "cough",
          "cough_2_weeks_or_more",
        ],
      },

      {
        value: "more_than_1_week",
        label: "More than 1 week",
        positiveSymptoms: [
          "cough",
          "cough_more_than_one_week",
        ],
      },

      {
        value: "few_days",
        label: "A few days",
        positiveSymptoms: [
          "cough",
        ],
      },

      {
        value: "no_cough",
        label: "No cough",
        negativeSymptoms: [
          "cough",
          "cough_2_weeks_or_more",
          "cough_more_than_one_week",
        ],
        removeSymptoms: [
          "cough",
          "cough_2_weeks_or_more",
          "cough_more_than_one_week",
        ],
      },
    ],
  },

  // ==========================================================
  // 2. FEVER
  // ==========================================================

  {
    id: "fever",
    type: "multiple_choice",
    question:
      "Do you have a fever?",
    priority: 95,
    diseases: [
      "pneumonia",
      "influenza",
      "acute_bronchitis",
    ],
    refinesSymptoms: [
      "fever",
    ],
    detectsSymptoms: [
      "fever",
      "high_fever",
      "mild_fever",
    ],
    options: [
      {
        value: "severe_high_fever",
        label: "Severe high fever",
        positiveSymptoms: [
          "high_fever",
        ],
        redFlagSymptoms: [
          "very_high_fever",
        ],
      },

      {
        value: "high_fever",
        label: "High fever",
        positiveSymptoms: [
          "high_fever",
        ],
      },

      {
        value: "mild_fever",
        label: "Mild fever",
        positiveSymptoms: [
          "mild_fever",
        ],
      },

      {
        value: "no_fever",
        label: "No fever",
        negativeSymptoms: [
          "fever",
          "high_fever",
          "mild_fever",
        ],
        removeSymptoms: [
          "fever",
          "high_fever",
          "mild_fever",
        ],
      },
    ],
  },

  // ==========================================================
  // 3. CHEST DISCOMFORT
  // ==========================================================

  {
    id: "chest_discomfort",
    type: "multiple_choice",
    question:
      "Do you have chest discomfort?",
    priority: 90,
    diseases: [
      "tuberculosis",
      "pneumonia",
      "acute_bronchitis",
    ],
    detectsSymptoms: [
      "chest_discomfort",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "chest_discomfort",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "chest_discomfort",
        ],
        removeSymptoms: [
          "chest_discomfort",
        ],
      },
    ],
  },

  // ==========================================================
  // 4. FATIGUE
  // ==========================================================

  {
    id: "fatigue",
    type: "multiple_choice",
    question:
      "Do you have fatigue? If yes, how would you describe it?",
    priority: 85,
    diseases: [
      "tuberculosis",
      "pneumonia",
      "influenza",
    ],
    detectsSymptoms: [
      "fatigue",
    ],
    options: [
      {
        value: "none",
        label: "No fatigue",
        negativeSymptoms: [
          "fatigue",
        ],
        removeSymptoms: [
          "fatigue",
        ],
      },

      {
        value: "mild",
        label: "Mild fatigue",
        positiveSymptoms: [
          "fatigue",
        ],
      },

      {
        value: "moderate",
        label: "Moderate fatigue",
        positiveSymptoms: [
          "fatigue",
        ],
      },

      {
        value: "severe",
        label: "Severe fatigue",
        positiveSymptoms: [
          "fatigue",
        ],
        redFlagSymptoms: [
          "severe_weakness",
        ],
      },
    ],
  },

  // ==========================================================
  // 5. PHLEGM
  // ==========================================================

  {
    id: "phlegm",
    type: "multiple_choice",
    question:
      "Are you coughing up mucus or phlegm?",
    priority: 80,
    diseases: [
      "pneumonia",
      "acute_bronchitis",
      
    ],
    detectsSymptoms: [
      "phlegm",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "phlegm",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "phlegm",
        ],
        removeSymptoms: [
          "phlegm",
        ],
      },
    ],
  },

  // ==========================================================
  // 6. BREATHING
  // ==========================================================

  {
    id: "breathing",
    type: "multiple_choice",
    question:
      "Describe your breathing?",
    priority: 75,
    diseases: [
      "pneumonia",
    
      "acute_bronchitis",
    ],
    detectsSymptoms: [
      "difficulty_breathing",
      "rapid_breathing",
      "wheezing",
    ],
    options: [
      {
        value: "difficulty_breathing",
        label:
          "Shortness of breath, or difficulty breathing",
        positiveSymptoms: [
          "difficulty_breathing",
        ],
      },

      {
        value: "wheezing",
        label:
          "High-pitched, whistling, or squeaking sound during breathing",
        positiveSymptoms: [
          "wheezing",
        ],
      },

      {
        value: "severe_difficulty_breathing",
        label:
          "Severe difficulty breathing",
        positiveSymptoms: [
          "difficulty_breathing",
        ],
      },

      {
        value: "no_breathing_issue",
        label:
          "No breathing issue",
        negativeSymptoms: [
          "difficulty_breathing",
          "wheezing",
        ],
        removeSymptoms: [
          "difficulty_breathing",
          "wheezing",
        ],
      },
    ],
  },

  // ==========================================================
  // 7. COUGHING BLOOD
  // ==========================================================

  {
    id: "coughing_blood",
    type: "multiple_choice",
    question:
      "When you cough, do you see blood in your phlegm?",
    priority: 70,
    diseases: [
      "tuberculosis",
      "pneumonia",
      "acute_bronchitis",
    ],
    detectsSymptoms: [
      "coughing_blood",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "coughing_blood",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "coughing_blood",
        ],
        removeSymptoms: [
          "coughing_blood",
        ],
      },
    ],
  },

  // ==========================================================
  // 8. CHILLS
  // ==========================================================

  {
    id: "chills",
    type: "multiple_choice",
    question:
      "Have you been experiencing chills?",
    priority: 65,
    diseases: [
      "pneumonia",
      "influenza",
    ],
    detectsSymptoms: [
      "chills",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "chills",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "chills",
        ],
        removeSymptoms: [
          "chills",
        ],
      },
    ],
  },

  // ==========================================================
  // 9. RUNNY / STUFFY NOSE
  // ==========================================================

  {
    id: "runny_nose",
    type: "multiple_choice",
    question:
      "Do you have a runny or stuffy nose?",
    priority: 60,
    diseases: [
      "influenza",
    ],
    detectsSymptoms: [
      "runny_or_stuffy_nose",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "runny_or_stuffy_nose",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "runny_or_stuffy_nose",
        ],
        removeSymptoms: [
          "runny_or_stuffy_nose",
        ],
      },
    ],
  },

  // ==========================================================
  // 10. SORE THROAT
  // ==========================================================

  {
    id: "sore_throat",
    type: "multiple_choice",
    question:
      "Do you have a sore throat?",
    priority: 55,
    diseases: [
      "influenza",
    ],
    detectsSymptoms: [
      "sore_throat",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "sore_throat",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "sore_throat",
        ],
        removeSymptoms: [
          "sore_throat",
        ],
      },
    ],
  },

  // ==========================================================
  // RESERVED QUESTIONS
  // ==========================================================

  {
    id: "night_sweats",
    type: "multiple_choice",
    question:
      "Have you been experiencing night sweats?",
    priority: 40,
    diseases: [
      "tuberculosis",
    ],
    detectsSymptoms: [
      "night_sweats",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "night_sweats",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "night_sweats",
        ],
      },
    ],
  },

  {
    id: "weight_loss",
    type: "multiple_choice",
    question:
      "Have you experienced unexplained weight loss?",
    priority: 39,
    diseases: [
      "tuberculosis",
    ],
    detectsSymptoms: [
      "weight_loss",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "weight_loss",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "weight_loss",
        ],
      },
    ],
  },

  {
    id: "loss_of_appetite",
    type: "multiple_choice",
    question:
      "Have you experienced a loss of appetite?",
    priority: 38,
    diseases: [
      "tuberculosis",
    ],
    detectsSymptoms: [
      "loss_of_appetite",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "loss_of_appetite",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "loss_of_appetite",
        ],
      },
    ],
  },

  {
    id: "rapid_breathing",
    type: "multiple_choice",
    question:
      "Are you breathing faster than usual?",
    priority: 37,
    diseases: [
      "pneumonia",
      
    ],
    detectsSymptoms: [
      "rapid_breathing",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "rapid_breathing",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "rapid_breathing",
        ],
      },
    ],
  },

  {
    id: "high_fever",
    type: "multiple_choice",
    question:
      "Would you describe your fever as high?",
    priority: 36,
    diseases: [
      "pneumonia",
    ],
    detectsSymptoms: [
      "high_fever",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "high_fever",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "high_fever",
        ],
      },
    ],
  },

  {
    id: "recent_cold_or_flu",
    type: "multiple_choice",
    question:
      "Did you recently have a cold or flu?",
    priority: 34,
    diseases: [
      "acute_bronchitis",
    ],
    detectsSymptoms: [
      "recent_cold_or_flu",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "recent_cold_or_flu",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "recent_cold_or_flu",
        ],
      },
    ],
  },

  {
    id: "mild_fever",
    type: "multiple_choice",
    question:
      "Would you describe your fever as mild?",
    priority: 33,
    diseases: [
      "acute_bronchitis",
    ],
    detectsSymptoms: [
      "mild_fever",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "mild_fever",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "mild_fever",
        ],
      },
    ],
  },


  {
    id: "sudden_onset",
    type: "multiple_choice",
    question:
      "Did your symptoms begin suddenly?",
    priority: 29,
    diseases: [
      "influenza",
    ],
    detectsSymptoms: [
      "sudden_onset",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "sudden_onset",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "sudden_onset",
        ],
      },
    ],
  },

  {
    id: "body_aches",
    type: "multiple_choice",
    question:
      "Are you experiencing body aches?",
    priority: 28,
    diseases: [
      "influenza",
    ],
    detectsSymptoms: [
      "body_aches",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "body_aches",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "body_aches",
        ],
      },
    ],
  },

  {
    id: "headache",
    type: "multiple_choice",
    question:
      "Are you experiencing a headache?",
    priority: 27,
    diseases: [
      "influenza",
    ],
    detectsSymptoms: [
      "headache",
    ],
    options: [
      {
        value: "yes",
        label: "Yes",
        positiveSymptoms: [
          "headache",
        ],
      },

      {
        value: "no",
        label: "No",
        negativeSymptoms: [
          "headache",
        ],
      },
    ],
  },

    // ==========================================================
  // SET 2 — SUPPORTING SYMPTOMS
  // ==========================================================

  {
    id: "supporting_symptoms",
    type: "multi_select",
    question:
      "Are you experiencing any of the following symptoms? Select all that apply.",
    priority: 0,
    diseases: [
      "tuberculosis",
      "pneumonia",
      "acute_bronchitis",
    
      "influenza",
    ],
    options: [
      {
        value: "night_sweats",
        label: "Night sweats",
        positiveSymptoms: [
          "night_sweats",
        ],
      },

      {
        value: "weight_loss",
        label: "Unexplained weight loss",
        positiveSymptoms: [
          "weight_loss",
        ],
      },

      {
        value: "loss_of_appetite",
        label: "Loss of appetite",
        positiveSymptoms: [
          "loss_of_appetite",
        ],
      },

      {
        value: "rapid_breathing",
        label: "Breathing faster than usual",
        positiveSymptoms: [
          "rapid_breathing",
        ],
      },

      {
        value: "recent_cold_or_flu",
        label: "Recent cold or flu",
        positiveSymptoms: [
          "recent_cold_or_flu",
        ],
      },

      {
        value: "sudden_onset",
        label: "Symptoms started suddenly",
        positiveSymptoms: [
          "sudden_onset",
        ],
      },

      {
        value: "body_aches",
        label: "Body aches",
        positiveSymptoms: [
          "body_aches",
        ],
      },

      {
        value: "headache",
        label: "Headache",
        positiveSymptoms: [
          "headache",
        ],
      },
    ],
  },

];

// ============================================================
// CREATE QUESTION STATE
// ============================================================

export function createQuestionState(
  initialSymptoms: SymptomId[],
): QuestionState {
  const uniqueSymptoms =
    Array.from(
      new Set(initialSymptoms),
    );

  return {
    initialSymptoms:
      uniqueSymptoms,
    asked: [],
    answers: {},
    positiveSymptoms:
      uniqueSymptoms,
    negativeSymptoms: [],
    redFlags: [],
  };
}

// ============================================================
// GET POSITIVE SYMPTOMS
// ============================================================

export function getPositiveSymptoms(
  state: QuestionState,
): SymptomId[] {
  return Array.from(
    new Set(
      state.positiveSymptoms,
    ),
  );
}

// ============================================================
// GET NEGATIVE SYMPTOMS
// ============================================================

export function getNegativeSymptoms(
  state: QuestionState,
): SymptomId[] {
  return Array.from(
    new Set(
      state.negativeSymptoms,
    ),
  );
}

// ============================================================
// CHECK IF SYMPTOM IS ALREADY KNOWN
// ============================================================

function hasInitialSymptom(
  state: QuestionState,
  symptoms: SymptomId[],
): boolean {
  return symptoms.some(
    (symptom) =>
      state.initialSymptoms.includes(
        symptom,
      ),
  );
}

// ============================================================
// CHECK IF QUESTION IS AN EXISTENCE QUESTION
// ============================================================

function isExistenceQuestion(
  question: FollowUpQuestion,
): boolean {
  return (
    !question.refinesSymptoms ||
    question.refinesSymptoms.length === 0
  );
}

// ============================================================
// CHECK WHETHER QUESTION SHOULD BE ASKED
// ============================================================

function shouldAskSet1Question(
  question: FollowUpQuestion,
  state: QuestionState,
): boolean {
  if (state.asked.includes(question.id)) {
    return false;
  }

  // Cough:
  // If the patient already provided both cough and its duration,
  // do not ask the cough question again.
  if (question.id === "cough") {
    const hasCough =
      state.initialSymptoms.includes("cough") ||
      state.positiveSymptoms.includes("cough");

    const hasCoughDuration =
      state.initialSymptoms.includes(
        "cough_2_weeks_or_more",
      ) ||
      state.initialSymptoms.includes(
        "cough_more_than_one_week",
      ) ||
      state.positiveSymptoms.includes(
        "cough_2_weeks_or_more",
      ) ||
      state.positiveSymptoms.includes(
        "cough_more_than_one_week",
      );

    // A cough-duration symptom already confirms
    // that the patient has reported a cough.
    // Do not ask the cough question again.
    if (
      hasCough ||
      hasCoughDuration
    ) {
      return false;
    }

    return true;
  }

  // Fever:
  // If high/mild fever was already detected,
  // do not ask the fever question again.
  if (question.id === "fever") {
    const hasFeverSeverity =
      state.initialSymptoms.includes(
        "high_fever",
      ) ||
      state.initialSymptoms.includes(
        "mild_fever",
      ) ||
      state.positiveSymptoms.includes(
        "high_fever",
      ) ||
      state.positiveSymptoms.includes(
        "mild_fever",
      );

    if (hasFeverSeverity) {
      return false;
    }

    return true;
  }

  // Other Set 1 questions:
  // Skip if the symptom was already detected in the patient's input.
  if (
    question.detectsSymptoms?.some(
      (symptom) =>
        state.initialSymptoms.includes(
          symptom,
        ),
    )
  ) {
    return false;
  }

  return true;
}

// ============================================================
// GET NEXT QUESTION
// ============================================================

export function getNextQuestion(
  state: QuestionState,
  questionSet: FollowUpQuestion[] = FOLLOW_UP_QUESTIONS,
): FollowUpQuestion | null {
  // ----------------------------------------------------------
  // STEP 1: Set 1 — Main symptom follow-up questions
  // ----------------------------------------------------------

  for (
    const questionId of SET_1_QUESTION_IDS
  ) {
    const question =
      questionSet.find(
        (item) =>
          item.id === questionId,
      );

    if (
      question &&
      shouldAskSet1Question(
        question,
        state,
      )
    ) {
      return question;
    }
  }

  // ----------------------------------------------------------
  // STEP 2: Set 2 — Supporting symptom selection
  // ----------------------------------------------------------

  const supportingSymptomsQuestion =
    questionSet.find(
      (question) =>
        question.id ===
        "supporting_symptoms",
    );

  if (
    supportingSymptomsQuestion &&
    !state.asked.includes(
      "supporting_symptoms",
    )
  ) {
    return supportingSymptomsQuestion;
  }

  // ----------------------------------------------------------
  // No more questions
  // ----------------------------------------------------------

  return null;
}

// ============================================================
// RECORD ANSWER
// ============================================================

export function recordAnswer(
  state: QuestionState,
  questionId: string,
  answerValue: QuestionAnswer,
  questionSet: FollowUpQuestion[] = FOLLOW_UP_QUESTIONS,
): QuestionState {
  const question =
    questionSet.find(
      (item) =>
        item.id === questionId,
    );

  if (!question) {
    return state;
  }

  const option =
    question.options.find(
      (item) =>
        item.value === answerValue,
    );

  if (!option) {
    return state;
  }

  const asked =
    Array.from(
      new Set([
        ...state.asked,
        questionId,
      ]),
    );

  const answers = {
    ...state.answers,
    [questionId]:
      answerValue,
  };

  // ==========================================================
  // REMOVE SYMPTOMS
  // ==========================================================

  let positiveSymptoms =
    state.positiveSymptoms.filter(
      (symptom) =>
        !(
          option.removeSymptoms ??
          []
        ).includes(symptom),
    );

  let negativeSymptoms =
    state.negativeSymptoms.filter(
      (symptom) =>
        !(
          option.removeSymptoms ??
          []
        ).includes(symptom),
    );

    let redFlags =
      Array.from(
        new Set([
          ...state.redFlags,
          ...(option.redFlagSymptoms ?? []),
        ]),
      );

  // ==========================================================
  // ADD POSITIVE SYMPTOMS
  // ==========================================================

  positiveSymptoms =
    Array.from(
      new Set([
        ...positiveSymptoms,
        ...(option.positiveSymptoms ??
          []),
      ]),
    );

  // ==========================================================
  // ADD NEGATIVE SYMPTOMS
  // ==========================================================

  negativeSymptoms =
    Array.from(
      new Set([
        ...negativeSymptoms,
        ...(option.negativeSymptoms ??
          []),
      ]),
    );

  return {
    ...state,
    asked,
    answers,
    positiveSymptoms,
    negativeSymptoms,
    redFlags,
  };
}

// ============================================================
// RECORD SUPPORTING SYMPTOMS
// ============================================================

export function recordSupportingSymptoms(
  state: QuestionState,
  selectedSymptoms: SymptomId[],
): QuestionState {
  const asked =
    Array.from(
      new Set([
        ...state.asked,
        "supporting_symptoms",
      ]),
    );

  const positiveSymptoms =
    Array.from(
      new Set([
        ...state.positiveSymptoms,
        ...selectedSymptoms,
      ]),
    );

  return {
    ...state,
    asked,
    positiveSymptoms,
  };
}

// ============================================================
// QUESTION TEXT
// ============================================================

export function getQuestionText(
  question: FollowUpQuestion,
  state: QuestionState,
): string {


  // ==========================================================
  // COUGH
  // ==========================================================

  if (question.id === "cough") {
    const hasCough =
      state.initialSymptoms.includes(
        "cough",
      );

    const hasKnownCoughDuration =
      state.initialSymptoms.includes(
        "cough_2_weeks_or_more",
      ) ||
      state.initialSymptoms.includes(
        "cough_more_than_one_week",
      );

    if (
      hasCough &&
      !hasKnownCoughDuration
    ) {
      return "How long have you been coughing?";
    }

    return "Do you have a cough? If yes, how long have you been coughing?";
  }

  // ==========================================================
  // FEVER
  // ==========================================================

  if (question.id === "fever") {
    const hasGenericFever =
      state.initialSymptoms.includes(
        "fever",
      );

    if (hasGenericFever) {
      return "Describe your fever";
    }

    return "Do you have a fever?";
  }

  return question.question;
}

// ============================================================
// FINISHED SET 1
// ============================================================

export function hasFinishedRelevantQuestions(
  state: QuestionState,
): boolean {
  return (
    getNextQuestion(state) === null
  );
}

// ============================================================
// BACKWARD-COMPATIBLE ALIAS
// ============================================================

export function hasEnoughInformation(
  state: QuestionState,
): boolean {
  return hasFinishedRelevantQuestions(
    state,
  );
}

// ============================================================
// SYMPTOM COUNT
// ============================================================

export function hasEnoughSymptoms(
  state: QuestionState,
): boolean {
  return (
    getPositiveSymptoms(state)
      .length >= 5
  );
}