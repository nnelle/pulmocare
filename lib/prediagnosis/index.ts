import {
  interpretSymptomsFromText,
  TextInterpretationResult,
} from "./textMatcher";

import {
  triageSymptoms,
  TriageResult,
} from "./triage";

import {
  createQuestionState,
  getNextQuestion,
  getQuestionText,
  recordAnswer,
  getPositiveSymptoms,
  hasFinishedRelevantQuestions,
  hasEnoughSymptoms,
  QuestionState,
  FollowUpQuestion,
} from "./questions";

import {
  predictDisease,
  PredictionResult,
} from "./prediction";

/*
 * ============================================================
 * START RESULT
 * ============================================================
 */

export type PrediagnosisStartResult = {
  interpretation:
    TextInterpretationResult;

  triage:
    TriageResult;

  questionState:
    QuestionState;

  nextQuestion:
    FollowUpQuestion | null;

  questionText:
    string | null;
};

/*
 * ============================================================
 * ANSWER RESULT
 * ============================================================
 */

export type PrediagnosisAnswerResult = {
  questionState:
    QuestionState;

  nextQuestion:
    FollowUpQuestion | null;

  questionText:
    string | null;

  prediction:
    PredictionResult | null;

  status:
    "URGENT"
    | "UNRELATED"
    | "INSUFFICIENT"
    | "VALID"
    | "QUESTIONING";
};

/*
 * ============================================================
 * START PREDIAGNOSIS
 * ============================================================
 */

export function startPrediagnosis(
  text: string,
): PrediagnosisStartResult {
  /*
   * 1. Extract symptoms and red flags
   * from the patient's original text.
   */
  const interpretation =
    interpretSymptomsFromText(
      text,
    );

  /*
   * 2. Initial triage.
   *
   * This checks the INITIAL symptoms only.
   */
  const triage =
    triageSymptoms(
      interpretation.symptoms,
      interpretation.redFlags,
    );

  /*
   * 3. Create question state.
   *
   * Initial symptoms automatically become
   * positive symptoms.
   */
  const questionState =
    createQuestionState(
      interpretation.symptoms,
    );

  /*
   * 4. Urgent cases do not enter
   * normal follow-up questioning.
   */
  if (
    triage.status === "URGENT"
  ) {
    return {
      interpretation,

      triage,

      questionState,

      nextQuestion: null,

      questionText: null,
    };
  }

  /*
   * 5. If no relevant symptoms were found,
   * there is nothing to screen.
   */
  if (
    triage.status === "UNRELATED"
  ) {
    return {
      interpretation,

      triage,

      questionState,

      nextQuestion: null,

      questionText: null,
    };
  }

  /*
   * 6. Get the first relevant question.
   *
   * IMPORTANT:
   *
   * We do this even if the patient already
   * has 5+ symptoms.
   *
   * Reaching 5 does NOT stop the questioning.
   */
  const nextQuestion =
    getNextQuestion(
      questionState,
    );

  return {
    interpretation,

    triage,

    questionState,

    nextQuestion,

    questionText:
      nextQuestion
        ? getQuestionText(
            nextQuestion,
            questionState,
          )
        : null,
  };
}

/*
 * ============================================================
 * ANSWER FOLLOW-UP QUESTION
 * ============================================================
 */

export function answerPrediagnosisQuestion(
  state: QuestionState,

  questionId: string,

  answerValue: string,
): PrediagnosisAnswerResult {
  /*
   * 1. Record the multiple-choice answer.
   *
   * This can add positive symptoms,
   * negative symptoms, or refine an
   * existing symptom.
   */
  const updatedState =
    recordAnswer(
      state,
      questionId,
      answerValue,
    );

  /*
   * 2. Look for another relevant question.
   *
   * This is done BEFORE checking the
   * 5-symptom requirement.
   *
   * Therefore 5+ symptoms will NOT
   * prematurely end the questioning.
   */
  const nextQuestion =
    getNextQuestion(
      updatedState,
    );

  /*
   * 3. If there are still relevant
   * questions, continue screening.
   */
  if (
    nextQuestion !== null
  ) {
    return {
      questionState:
        updatedState,

      nextQuestion,

      questionText:
        getQuestionText(
          nextQuestion,
          updatedState,
        ),

      prediction: null,

      status:
        "QUESTIONING",
    };
  }

  /*
   * 4. There are no relevant questions
   * remaining.
   *
   * NOW we evaluate the final
   * positive symptom count.
   */
  const positiveSymptoms =
    getPositiveSymptoms(
      updatedState,
    );

  /*
   * 5. Fewer than 5 positive symptoms
   * means the case remains insufficient.
   */
  if (
    positiveSymptoms.length < 5
  ) {
    return {
      questionState:
        updatedState,

      nextQuestion: null,

      questionText: null,

      prediction: null,

      status:
        "INSUFFICIENT",
    };
  }

  /*
   * 6. Relevant questions are finished
   * AND there are at least 5 positive
   * symptoms.
   *
   * Prediction can now happen.
   */
  const prediction =
    predictDisease(
      updatedState,
    );

  /*
   * If the scoring system somehow
   * cannot produce a disease match,
   * retain VALID rather than inventing
   * a disease.
   */
  return {
    questionState:
      updatedState,

    nextQuestion: null,

    questionText: null,

    prediction,

    status:
      "VALID",
  };
}

/*
 * ============================================================
 * UTILITY: CURRENT SYMPTOM COUNT
 * ============================================================
 */

export function getPrediagnosisSymptomCount(
  state: QuestionState,
): number {
  return getPositiveSymptoms(
    state,
  ).length;
}

/*
 * ============================================================
 * UTILITY: IS QUESTIONING FINISHED?
 * ============================================================
 */

export function isPrediagnosisQuestioningFinished(
  state: QuestionState,
): boolean {
  return hasFinishedRelevantQuestions(
    state,
  );
}

/*
 * ============================================================
 * UTILITY: HAS 5+ POSITIVE SYMPTOMS?
 * ============================================================
 */

export function canMeetPredictionRequirement(
  state: QuestionState,
): boolean {
  return hasEnoughSymptoms(
    state,
  );
}