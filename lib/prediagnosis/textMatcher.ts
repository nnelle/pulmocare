import Fuse from "fuse.js";

import {
  SYMPTOM_DICTIONARY,
  RED_FLAG_DEFINITIONS,
  SymptomId,
  RedFlagId,
} from "./symptoms";

type PhraseEntry = {
  symptomId: SymptomId;
  phrase: string;
  tokens: string[];
};

type RedFlagPhraseEntry = {
  redFlagId: RedFlagId;
  phrase: string;
  tokens: string[];
};

/*
|--------------------------------------------------------------------------
| TEXT NORMALIZATION
|--------------------------------------------------------------------------
*/

const normalizeText = (text: string): string => {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s'-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

const normalizePhrase = (phrase: string): string => {
  return normalizeText(phrase);
};

/*
|--------------------------------------------------------------------------
| PHRASE INDEX
|--------------------------------------------------------------------------
*/

const buildPhraseIndex = (): PhraseEntry[] => {
  const entries: PhraseEntry[] = [];

  for (const symptom of SYMPTOM_DICTIONARY) {
    for (const phrase of symptom.phrases) {
      const normalized = normalizePhrase(phrase);

      if (!normalized) {
        continue;
      }

      entries.push({
        symptomId: symptom.id,
        phrase: normalized,
        tokens: normalized.split(/\s+/),
      });
    }
  }

  return entries.sort((a, b) => {
    if (b.tokens.length !== a.tokens.length) {
      return b.tokens.length - a.tokens.length;
    }

    return b.phrase.length - a.phrase.length;
  });
};

const PHRASE_INDEX = buildPhraseIndex();

/*
|--------------------------------------------------------------------------
| RED FLAG PHRASE INDEX
|--------------------------------------------------------------------------
*/

const buildRedFlagPhraseIndex = (): RedFlagPhraseEntry[] => {
  const entries: RedFlagPhraseEntry[] = [];

  for (const redFlag of RED_FLAG_DEFINITIONS) {
    for (const phrase of redFlag.phrases) {
      const normalized = normalizePhrase(phrase);

      if (!normalized) {
        continue;
      }

      entries.push({
        redFlagId: redFlag.id,
        phrase: normalized,
        tokens: normalized.split(/\s+/),
      });
    }
  }

  return entries.sort((a, b) => {
    if (b.tokens.length !== a.tokens.length) {
      return b.tokens.length - a.tokens.length;
    }

    return b.phrase.length - a.phrase.length;
  });
};

const RED_FLAG_PHRASE_INDEX =
  buildRedFlagPhraseIndex();

/*
|--------------------------------------------------------------------------
| ADDITIONAL NATURAL SYMPTOM PATTERNS
|--------------------------------------------------------------------------
*/

const EXTRA_SYMPTOM_PHRASES: Record<
  SymptomId,
  string[]
> = {
  cough: [
    "cough",
    "coughing",
    "i have cough",
    "i have a cough",
    "i am coughing",
    "may cough ako",
    "may ubo ako",
    "umuubo ako",
    "naa koy ubo",
    "ubo ko",
    "nag ubo ko",
    "nag-ubo ko",
    "inuubo ako",
    "inuubo",
  ],

  cough_2_weeks_or_more: [
    "cough for two weeks",
    "coughing for two weeks",
    "cough for more than two weeks",
    "coughing for more than two weeks",
    "cough for over two weeks",
    "coughing for over two weeks",
    "cough for three weeks",
    "coughing for three weeks",
    "cough for a month",
    "coughing for a month",
    "my cough has lasted for weeks",
    "my cough lasted for weeks",
    "cough has lasted for weeks",
    "cough lasted for weeks",
  ],

  cough_more_than_one_week: [
    "cough for more than one week",
    "coughing for more than one week",
    "cough for more than a week",
    "coughing for more than a week",
    "cough for over one week",
    "coughing for over one week",
    "cough for over a week",
    "coughing for over a week",
    "my cough lasted over a week",
    "my cough has lasted over a week",
    "cough lasted over a week",
    "cough has lasted over a week",
  ],

  coughing_blood: [
    "coughing blood",
    "coughing up blood",
    "cough up blood",
    "blood when i cough",
    "blood when coughing",
    "blood in my phlegm",
    "blood in my sputum",
    "phlegm has blood",
    "phlegm with blood",
    "may dugo sa plema",
    "may dugo ang plema",
    "umuubo ng dugo",
    "ubo na may dugo",
    "naa koy dugo sa plema",
    "plema naay dugo",
  ],

  phlegm: [
    "phlegm",
    "sputum",
    "mucus",
    "i have phlegm",
    "i have sputum",
    "there is phlegm",
    "there is sputum",
    "may plema ako",
    "may phlegm ako",
    "naa koy plema",
    "naa koy phlegm",
    "i have ubo and plema",
    "ubo and plema",
    "plema",
    "plima",
  ],

  difficulty_breathing: [
    "difficulty breathing",
    "difficulty in breathing",
    "trouble breathing",
    "having trouble breathing",
    "hard to breathe",
    "shortness of breath",
    "cannot breathe properly",
    "can't breathe properly",
    "cannot breathe comfortably",
    "can't breathe comfortably",
    "hirap akong huminga",
    "nahihirapan akong huminga",
    "nahihirapan sa paghinga",
    "lisod akong pagginhawa",
    "lisod kog ginhawa",
  ],

  rapid_breathing: [
    "rapid breathing",
    "fast breathing",
    "breathing rapidly",
    "breathing very fast",
    "my breathing is very fast",
    "mabilis ang paghinga",
    "mabilis akong huminga",
    "paspas ang pagginhawa",
    "paspas akong ginhawa",
  ],

  wheezing: [
    "wheezing",
    "wheeze",
    "wheezes",
    "chest huni",
    "huni sa dibdib",
    "huni sa dughan",
    "may huni ang dibdib ko",
    "may huni ang dughan ko",
    "sumisipol ang paghinga",
    "sumisipol ang akong pagginhawa",
    "sumisipol akong pagginhawa",
    "nagsipol akong pagginhawa",
    "nagsipol akong ginhawa",
    "nagsipol ang akong pagginhawa",
  ],

  difficulty_feeding: [
    "difficulty feeding",
    "difficulty eating",
    "difficulty drinking",
    "hard to feed",
    "hirap dumede",
    "hirap kumain",
    "lisod pakaon",
    "lisod magpaon",
  ],

  apnea: [
    "apnea",
    "stopped breathing",
    "stops breathing",
    "stopped breathing during sleep",
    "humihinto ang paghinga",
    "muhunong ang pagginhawa",
  ],

  chest_discomfort: [
    "chest discomfort",
    "chest hurts",
    "my chest hurts",
    "chest pain",
    "sakit akong dughan",
    "chest pressure",
    "chest heaviness",
    "chest tightness",
    "masakit ang dibdib ko",
    "masakit akong dibdib",
    "masakit ang dughan ko",
    "masakit akong dughan",
    "may sakit sa dibdib",
    "sakit sa dibdib",
    "sakit sa dughan",
    "severe chest pain",
    "extreme chest pain",
    "very severe chest pain",
    "intense chest pain",
    "crushing chest pain",
    "excruciating chest pain",
    "unbearable chest pain",
    "my chest hurts badly",
    "my chest is hurting badly",
    "severe pain in my chest",
    "extreme pain in my chest",
    "crushing pain in my chest",
    "matinding sakit sa dibdib",
    "sobrang sakit ng dibdib ko",
    "napakasakit ng dibdib ko",
    "grabe ang sakit ng dibdib ko",
    "matindi ang sakit ng dibdib ko",
    "grabe ang sakit sa akong dughan",
    "sobra ka sakit ang akong dughan",
    "matindi ang sakit sa akong dughan",
    "sakit kaayo akong dughan",
  ],

  fever: [
    "fever",
    "feverish",
    "i have fever",
    "i have a fever",
    "temperature",
    "my temperature",
    "my temperature is high",
    "my temperature is very high",
    "may lagnat ako",
    "nilalagnat ako",
    "may hilanat ako",
    "gihilantan ko",
  ],

  high_fever: [
    "high fever",
    "mataas ang lagnat ko",
    "mataas akong lagnat",
    "taas akong hilanat",
    "grabe akong hilanat",
  ],

  mild_fever: [
    "mild fever",
    "low fever",
    "low grade fever",
    "low-grade fever",
    "slight fever",
    "mildly elevated temperature",
    "mababang lagnat",
    "banayad na lagnat",
    "bahagyang lagnat",
    "mubo ra akong hilanat",
    "gamay ra akong hilanat",
  ],

  night_sweats: [
    "night sweats",
    "sweating at night",
    "sweat at night",
    "pinapawisan sa gabi",
    "pawis sa gabi",
    "singot sa gabii",
  ],

  weight_loss: [
    "weight loss",
    "losing weight",
    "i am losing weight",
    "lost weight",
    "pumapayat",
    "bumababa ang timbang",
    "nangawala ang timbang",
  ],

  fatigue: [
    "fatigue",
    "tired",
    "very tired",
    "feeling tired",
    "i feel tired",
    "weak",
    "very weak",
    "weakness",
    "exhausted",
    "i am exhausted",
    "feeling weak",
    "i feel weak",
    "pagod",
    "pagod ako",
    "panghihina",
    "mahina ako",
    "kapoy",
    "kapoy ko",
    "kapoy kaayo ko",
    "luya",
    "kaluya",
  ],

  loss_of_appetite: [
    "loss of appetite",
    "no appetite",
    "lack of appetite",
    "i have no appetite",
    "wala akong ganang kumain",
    "walang gana kumain",
    "walay gana mokaon",
    "wala koy gana mokaon",
  ],

  body_aches: [
    "body aches",
    "body ache",
    "aching body",
    "my body aches",
    "masakit ang katawan",
    "sakit ng katawan",
    "sakit akong lawas",
    "sakit ang akong lawas",
  ],

  headache: [
    "headache",
    "head ache",
    "head pain",
    "my head hurts",
    "masakit ang ulo",
    "masakit ulo ko",
    "sakit sa ulo",
    "sakit akong ulo",
  ],

  chills: [
    "chills",
    "having chills",
    "i have chills",
    "giniginaw",
    "nanginginig sa lamig",
    "gikugnaw",
    "nangurog sa katugnaw",
  ],

  sleepy_or_irritable: [
    "sleepy",
    "very sleepy",
    "irritable",
    "sleepy or irritable",
    "antukin",
    "inaantok",
    "iritable",
    "dali masuko",
  ],

  sore_throat: [
    "sore throat",
    "sorethroat",
    "throat pain",
    "my throat hurts",
    "masakit ang lalamunan",
    "masakit lalamunan ko",
    "sakit sa tutunlan",
    "sakit akong tutunlan",
  ],

  runny_or_stuffy_nose: [
    "runny nose",
    "stuffy nose",
    "blocked nose",
    "nasal congestion",
    "sipon",
    "may sipon ako",
    "baradong ilong",
    "barado ang ilong",
  ],

  sudden_onset: [
    "sudden onset",
    "started suddenly",
    "suddenly started",
    "suddenly developed",
    "biglang nagsimula",
    "biglang nagkaroon",
    "kalit lang nagsugod",
    "kalit nga nagsugod",
  ],

  recent_cold_or_flu: [
    "recent cold",
    "recent flu",
    "recent cold or flu",
    "had a cold recently",
    "had flu recently",
    "kagagaling lang sa sipon",
    "kagagaling lang sa trangkaso",
    "bag-o lang gikan sa sip-on",
  ],
};

/*
|--------------------------------------------------------------------------
| ADDITIONAL RED FLAG PHRASES
|--------------------------------------------------------------------------
*/

const EXTRA_RED_FLAG_PHRASES: Record<
  RedFlagId,
  string[]
> = {
  severe_breathing_difficulty: [
    "unable to breathe",
    "cannot catch my breath",
    "cant catch my breath",
    "hindi ako makahinga",
    "di ako makahinga",
    "dili ko makaginhawa",
  ],

  blue_lips_or_face: [
    "blue lips",
    "blue face",
    "lips are blue",
    "my lips are blue",
    "bluish lips",
    "asul ang labi",
    "asul ang akong ngabil",
  ],

  loss_of_consciousness: [
    "lost consciousness",
    "loss of consciousness",
    "passed out",
    "i passed out",
    "fainted",
    "nahimatay",
    "nawalan ng malay",
    "nawad-an og panimuot",
  ],

  severe_chest_pain: [
    "severe chest pain",
    "severe chest discomfort",
    "extreme chest pain",
    "very severe chest pain",
    "unbearable chest pain",
    "my chest pain is unbearable",
    "matinding sakit sa dibdib",
    "grabe nga sakit sa dughan",
  ],

  confusion: [
    "confusion",
    "confused",
    "i am confused",
    "confused right now",
    "nalilito",
    "naglibog",
    "nalibog",
  ],

  severe_weakness: [
    "severe weakness",
    "extreme weakness",
    "very weak",
    "extremely weak",
    "matinding panghihina",
    "sobrang panghihina",
    "grabe nga kaluya",
    "grabe kaayo ang kaluya",
  ],

  very_high_fever: [
    "very high temperature",
    "very high fever",
    "burning high fever",
    "extremely high temperature",
    "extreme high fever",
    "my fever is very high",
    "my fever is extremely high",
    "my fever is severe",
    "my temperature is very high",
    "my temperature is extremely high",
    "my temperature is dangerously high",
    "severe fever",

    "40 degrees",
    "40 degrees celsius",
    "40 c",
    "above 40 degrees",
    "above 40 degrees celsius",
    "above 40 c",
    "over 40 degrees",
    "over 40 degrees celsius",
    "over 40 c",

    "napakataas na temperatura",
    "napakataas na lagnat",
    "sobrang taas at nakapapasong lagnat",
    "sobrang taas na temperatura",
    "sobrang taas na lagnat",

    "taas kaayo nga temperatura",
    "taas kaayo nga hilanat",
    "grabe kaayo nga hilanat",
    "sobra kataas nga temperatura",
    "sobra kataas nga hilanat",
  ],
};

/*
|--------------------------------------------------------------------------
| BUILD EXTRA INDEX
|--------------------------------------------------------------------------
*/

const buildExtraSymptomIndex = (): PhraseEntry[] => {
  const entries: PhraseEntry[] = [];

  for (const [symptomId, phrases] of Object.entries(
    EXTRA_SYMPTOM_PHRASES,
  )) {
    for (const phrase of phrases) {
      const normalized = normalizePhrase(phrase);

      if (!normalized) {
        continue;
      }

      entries.push({
        symptomId: symptomId as SymptomId,
        phrase: normalized,
        tokens: normalized.split(/\s+/),
      });
    }
  }

  return entries.sort((a, b) => {
    if (b.tokens.length !== a.tokens.length) {
      return b.tokens.length - a.tokens.length;
    }

    return b.phrase.length - a.phrase.length;
  });
};

const EXTRA_SYMPTOM_INDEX =
  buildExtraSymptomIndex();

const buildExtraRedFlagIndex =
  (): RedFlagPhraseEntry[] => {
    const entries: RedFlagPhraseEntry[] = [];

    for (const [redFlagId, phrases] of Object.entries(
      EXTRA_RED_FLAG_PHRASES,
    )) {
      for (const phrase of phrases) {
        const normalized = normalizePhrase(phrase);

        if (!normalized) {
          continue;
        }

        entries.push({
          redFlagId: redFlagId as RedFlagId,
          phrase: normalized,
          tokens: normalized.split(/\s+/),
        });
      }
    }

    return entries.sort((a, b) => {
      if (b.tokens.length !== a.tokens.length) {
        return b.tokens.length - a.tokens.length;
      }

      return b.phrase.length - a.phrase.length;
    });
  };

const EXTRA_RED_FLAG_INDEX =
  buildExtraRedFlagIndex();

/*
|--------------------------------------------------------------------------
| TOKEN MATCHING
|--------------------------------------------------------------------------
*/

const matchesTokens = (
  textTokens: string[],
  startIndex: number,
  phraseTokens: string[],
): boolean => {
  if (
    startIndex + phraseTokens.length >
    textTokens.length
  ) {
    return false;
  }

  for (let i = 0; i < phraseTokens.length; i++) {
    if (
      textTokens[startIndex + i] !==
      phraseTokens[i]
    ) {
      return false;
    }
  }

  return true;
};

/*
|--------------------------------------------------------------------------
| NEGATION
|--------------------------------------------------------------------------
*/

const NEGATION_WORDS = new Set([
  "no",
  "not",
  "dont",
  "don't",
  "doesnt",
  "doesn't",
  "didnt",
  "didn't",
  "without",
  "never",
  "wala",
  "walang",
  "walay",
  "dili",
  "hindi",
  "di",
]);

const isNegated = (
  tokens: string[],
  startIndex: number,
): boolean => {
  const previousWords = tokens.slice(
    Math.max(0, startIndex - 6),
    startIndex,
  );

  let relevantWords = previousWords;

  /*
   * Reset negation scope after conjunctions.
   */
  for (
    let i = previousWords.length - 1;
    i >= 0;
    i--
  ) {
    if (
      previousWords[i] === "and" ||
      previousWords[i] === "but" ||
      previousWords[i] === "however" ||
      previousWords[i] === "although"
    ) {
      relevantWords = previousWords.slice(i + 1);
      break;
    }
  }

  const previousText =
    relevantWords.join(" ");

  /*
   * English negation
   */
  if (
    /\bno\b/.test(previousText) ||
    /\bnot\b/.test(previousText) ||
    /\bdont\b/.test(previousText) ||
    /\bdon't\b/.test(previousText) ||
    /\bdoesnt\b/.test(previousText) ||
    /\bdoesn't\b/.test(previousText) ||
    /\bdidnt\b/.test(previousText) ||
    /\bdidn't\b/.test(previousText) ||
    /\bwithout\b/.test(previousText) ||
    /\bnever\b/.test(previousText)
  ) {
    return true;
  }

  if (
    /\bdo\s+not\b/.test(previousText) ||
    /\bdoes\s+not\b/.test(previousText) ||
    /\bdid\s+not\b/.test(previousText)
  ) {
    return true;
  }

  /*
   * Tagalog negation
   */
  if (
    /\bwala\s+akong\b/.test(previousText) ||
    /\bwalang\b/.test(previousText) ||
    /\bhindi\s+ako\b/.test(previousText) ||
    /\bhindi\s+ko\b/.test(previousText) ||
    /\bdi\s+ako\b/.test(previousText) ||
    /\bdi\s+ko\b/.test(previousText)
  ) {
    return true;
  }

  /*
   * Cebuano negation
   */
  if (
    /\bwala\s+koy\b/.test(previousText) ||
    /\bwala\s+ko\b/.test(previousText) ||
    /\bwalay\b/.test(previousText) ||
    /\bdili\s+ko\b/.test(previousText) ||
    /\bdili\s+ako\b/.test(previousText)
  ) {
    return true;
  }

  /*
   * Keep the set referenced so TypeScript does not
   * consider NEGATION_WORDS unused if linting is enabled.
   */
  for (const word of relevantWords) {
    if (NEGATION_WORDS.has(word)) {
      return true;
    }
  }

  return false;
};

/*
|--------------------------------------------------------------------------
| GENERIC INDEX MATCHER
|--------------------------------------------------------------------------
*/

const findExactSymptomsFromIndex = (
  normalizedText: string,
  index: PhraseEntry[],
): Set<SymptomId> => {
  const result = new Set<SymptomId>();

  const textTokens = normalizedText
    .split(/\s+/)
    .filter(Boolean);

  for (const entry of index) {
    for (
      let i = 0;
      i < textTokens.length;
      i++
    ) {
      if (
        matchesTokens(
          textTokens,
          i,
          entry.tokens,
        )
      ) {
        if (!isNegated(textTokens, i)) {
          result.add(entry.symptomId);
        }
      }
    }
  }

  return result;
};

const findExactRedFlagsFromIndex = (
  normalizedText: string,
  index: RedFlagPhraseEntry[],
): Set<RedFlagId> => {
  const result = new Set<RedFlagId>();

  const textTokens = normalizedText
    .split(/\s+/)
    .filter(Boolean);

  for (const entry of index) {
    for (
      let i = 0;
      i < textTokens.length;
      i++
    ) {
      if (
        matchesTokens(
          textTokens,
          i,
          entry.tokens,
        )
      ) {
        if (!isNegated(textTokens, i)) {
          result.add(entry.redFlagId);
        }
      }
    }
  }

  return result;
};

/*
|--------------------------------------------------------------------------
| FUZZY SINGLE-WORD SYMPTOM MATCHING
|--------------------------------------------------------------------------
|
| Fuse.js is responsible for typo/variation matching.
|
| Examples:
|
| fever    -> fevir
| fever    -> fiver
| cough    -> coough
| headache -> headche
| wheezing -> wheezng
|
| No hard-coded typo map is used.
|--------------------------------------------------------------------------
*/

const findFuzzySingleWordSymptoms = (
  normalizedText: string,
  existingSymptoms: Set<SymptomId>,
): Set<SymptomId> => {
  const result = new Set<SymptomId>();

  const tokens = normalizedText
    .split(/\s+/)
    .filter(Boolean);

  /*
   * Use all symptom phrase entries.
   */
  const allPhraseEntries = [
    ...PHRASE_INDEX,
    ...EXTRA_SYMPTOM_INDEX,
  ];

  /*
   * Only single-word symptom phrases can be used
   * for automatic typo correction.
   */
  const singleWordEntries =
    allPhraseEntries.filter(
      (entry) =>
        entry.tokens.length === 1 &&
        entry.phrase.length >= 4,
    );

  /*
   * Remove duplicate phrase/symptom entries.
   */
  const uniqueEntries = Array.from(
    new Map(
      singleWordEntries.map((entry) => [
        `${entry.symptomId}:${entry.phrase}`,
        entry,
      ]),
    ).values(),
  );

  const fuse = new Fuse(uniqueEntries, {
    keys: ["phrase"],
    includeScore: true,

    /*
     * Fuse is only the similarity checker.
     * Additional checks below prevent unrelated
     * sentence words from becoming symptoms.
     */
    threshold: 0.55,
    distance: 3,
    minMatchCharLength: 3,
    ignoreLocation: true,
  });

  for (let i = 0; i < tokens.length; i++) {
    const word = tokens[i];

    if (word.length < 4) {
      continue;
    }

    /*
     * Exact matches are already handled by the
     * normal exact matcher.
     */
    const exactEntry = uniqueEntries.find(
      (entry) => entry.phrase === word,
    );

    if (exactEntry) {
      continue;
    }

    const matches = fuse.search(word);

    if (matches.length === 0) {
      continue;
    }

    const best = matches[0];

    if (
      best.score === undefined ||
      best.score > 0.25
    ) {
      continue;
    }

    const candidate =
      best.item.phrase;

    /*
     * IMPORTANT:
     *
     * Only accept a typo when:
     *
     * 1. The first character is the same.
     * 2. The word length differs by at most one.
     *
     * This prevents normal words such as:
     *
     * having
     * lasted
     * severe
     * temperature
     *
     * from being interpreted as symptoms.
     */
    if (
      word.charAt(0) !==
      candidate.charAt(0)
    ) {
      continue;
    }

    if (
      Math.abs(
        word.length - candidate.length,
      ) > 1
    ) {
      continue;
    }

    const symptomId =
      best.item.symptomId;

    if (
      !existingSymptoms.has(symptomId) &&
      !isNegated(tokens, i)
    ) {
      result.add(symptomId);
    }
  }

  return result;
};
/*
|--------------------------------------------------------------------------
| CONTEXTUAL WHEEZING
|--------------------------------------------------------------------------
*/

const findContextualFuzzySymptoms = (
  normalizedText: string,
  existingSymptoms: Set<SymptomId>,
): Set<SymptomId> => {
  const result = new Set<SymptomId>();

  if (existingSymptoms.has("wheezing")) {
    return result;
  }

  const tokens = normalizedText
    .split(/\s+/)
    .filter(Boolean);

  const hasChestContext =
    tokens.includes("chest") ||
    tokens.includes("dibdib") ||
    tokens.includes("dughan");

  if (!hasChestContext) {
    return result;
  }

  const whistleFuse = new Fuse(
    [
      {
        word: "whistling",
        symptomId:
          "wheezing" as SymptomId,
      },
      {
        word: "whistle",
        symptomId:
          "wheezing" as SymptomId,
      },
      {
        word: "wheeze",
        symptomId:
          "wheezing" as SymptomId,
      },
      {
        word: "wheezing",
        symptomId:
          "wheezing" as SymptomId,
      },
      {
        word: "huni",
        symptomId:
          "wheezing" as SymptomId,
      },
      {
        word: "sipol",
        symptomId:
          "wheezing" as SymptomId,
      },
    ],
    {
      keys: ["word"],
      includeScore: true,
      threshold: 0.22,
      distance: 3,
    },
  );

  for (const token of tokens) {
    const matches =
      whistleFuse.search(token);

    if (matches.length === 0) {
      continue;
    }

    const best = matches[0];

    if (
      best.score !== undefined &&
      best.score <= 0.22
    ) {
      const tokenIndex =
        tokens.indexOf(token);

      if (
        !isNegated(
          tokens,
          tokenIndex,
        )
      ) {
        result.add("wheezing");
      }
    }
  }

  return result;
};

/*
|--------------------------------------------------------------------------
| COUGH REFERENCE
|--------------------------------------------------------------------------
*/

const hasCoughReference = (
  normalizedText: string,
): boolean => {
  const coughPatterns = [
    /\bcough\b/,
    /\bcoughing\b/,
    /\bcoughed\b/,
    /\bubo\b/,
    /\bumuubo\b/,
    /\binuubo\b/,
    /\bpag-ubo\b/,
    /\bgaubo\b/,
    /\bnag-ubo\b/,
    /\bnagubo\b/,
  ];

  return coughPatterns.some((pattern) =>
    pattern.test(normalizedText),
  );
};

/*
|--------------------------------------------------------------------------
| NUMBER WORDS
|--------------------------------------------------------------------------
*/

const NUMBER_WORDS: Record<
  string,
  number
> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
};

/*
|--------------------------------------------------------------------------
| COUGH DURATION
|--------------------------------------------------------------------------
*/

const findCoughDurationSymptoms = (
  normalizedText: string,
): Set<SymptomId> => {
  const result = new Set<SymptomId>();

  if (!hasCoughReference(normalizedText)) {
    return result;
  }

  /*
   * Explicit 2+ weeks.
   */
  const twoWeeksOrMorePatterns = [
    /\b(?:two|2)\s+(?:or\s+more\s+)?weeks?\b/,

    /\b(?:three|3|four|4|five|5|six|6|seven|7|eight|8|nine|9|ten|10|eleven|11|twelve|12|thirteen|13|fourteen|14|fifteen|15|sixteen|16|seventeen|17|eighteen|18|nineteen|19|twenty|20)\s+weeks?\b/,

    /\b(?:fourteen|14|fifteen|15|sixteen|16|seventeen|17|eighteen|18|nineteen|19|twenty|20)\s+days?\b/,

    /\bmore\s+than\s+two\s+weeks?\b/,

    /\bover\s+two\s+weeks?\b/,

    /\bseveral\s+weeks?\b/,

    /\b(?:many|several)\s+weeks?\b/,

    /\bmonths?\b/,
  ];

  if (
    twoWeeksOrMorePatterns.some(
      (pattern) =>
        pattern.test(normalizedText),
    )
  ) {
    result.add(
      "cough_2_weeks_or_more",
    );

    return result;
  }

  /*
   * Explicit >1 week.
   */
  const moreThanOneWeekPatterns = [
    /\bmore\s+than\s+(?:one|1)\s+weeks?\b/,

    /\bover\s+(?:one|1)\s+weeks?\b/,

    /\b(?:eight|8|nine|9|ten|10|eleven|11|twelve|12|thirteen|13)\s+days?\b/,
  ];

  if (
    moreThanOneWeekPatterns.some(
      (pattern) =>
        pattern.test(normalizedText),
    )
  ) {
    result.add(
      "cough_more_than_one_week",
    );

    return result;
  }

  /*
   * Numeric / written number of days.
   */
  const dayMatch = normalizedText.match(
    /\b(?:for|since)\s+([a-z]+|\d+)\s+days?\b/,
  );

  if (dayMatch) {
    const rawNumber = dayMatch[1];

    const days =
      NUMBER_WORDS[rawNumber] ??
      Number(rawNumber);

    if (!Number.isNaN(days)) {
      if (days >= 14) {
        result.add(
          "cough_2_weeks_or_more",
        );

        return result;
      }

      if (days > 7) {
        result.add(
          "cough_more_than_one_week",
        );

        return result;
      }
    }
  }

  /*
   * Numeric / written number of weeks.
   */
  const weekMatch = normalizedText.match(
    /\b(?:for|since)\s+([a-z]+|\d+)\s+weeks?\b/,
  );

  if (weekMatch) {
    const rawNumber = weekMatch[1];

    const weeks =
      NUMBER_WORDS[rawNumber] ??
      Number(rawNumber);

    if (!Number.isNaN(weeks)) {
      if (weeks >= 2) {
        result.add(
          "cough_2_weeks_or_more",
        );

        return result;
      }

      if (weeks > 1) {
        result.add(
          "cough_more_than_one_week",
        );

        return result;
      }
    }
  }

  /*
   * Tagalog 2+ weeks.
   */
  const tagalogTwoWeeksOrMore = [
    /\bdalawang\s+linggo\b/,
    /\bmahigit\s+dalawang\s+linggo\b/,
    /\blampas\s+dalawang\s+linggo\b/,
    /\bmaraming\s+linggo\b/,
    /\bilang\s+linggo\s+na\b/,
    /\bilang\s+buwan\b/,
  ].some((pattern) =>
    pattern.test(normalizedText),
  );

  if (tagalogTwoWeeksOrMore) {
    result.add(
      "cough_2_weeks_or_more",
    );

    return result;
  }

  /*
   * Tagalog >1 week.
   */
  const tagalogMoreThanOneWeek = [
    /\bmahigit\s+isang\s+linggo\b/,
    /\blampas\s+isang\s+linggo\b/,
    /\bmahigit\s+pitong\s+araw\b/,
    /\blampas\s+pitong\s+araw\b/,
    /\bwalong\s+araw\b/,
    /\bsiyam\s+na\s+araw\b/,
    /\bsampung\s+araw\b/,
    /\blabing\s+isang\s+araw\b/,
    /\blabindalawang\s+araw\b/,
    /\blabintatlong\s+araw\b/,
  ].some((pattern) =>
    pattern.test(normalizedText),
  );

  if (tagalogMoreThanOneWeek) {
    result.add(
      "cough_more_than_one_week",
    );

    return result;
  }

  /*
   * Cebuano 2+ weeks.
   */
  const bisayaTwoWeeksOrMore = [
    /\bduha\s+na\s+ka\s+semana\b/,
    /\bsobra\s+duha\s+ka\s+semana\b/,
    /\bkapin\s+duha\s+ka\s+semana\b/,
    /\bdaghang\s+semana\b/,
    /\bpila\s+na\s+ka\s+semana\b/,
    /\bpila\s+na\s+ka\s+bulan\b/,
    /\bdugay\s+na\b/,
  ].some((pattern) =>
    pattern.test(normalizedText),
  );

  if (bisayaTwoWeeksOrMore) {
    result.add(
      "cough_2_weeks_or_more",
    );

    return result;
  }

  /*
   * Cebuano >1 week.
   */
  const bisayaMoreThanOneWeek = [
    /\bsobra\s+usa\s+ka\s+semana\b/,
    /\bkapin\s+usa\s+ka\s+semana\b/,
    /\bsobra\s+pito\s+ka\s+adlaw\b/,
    /\bwalo\s+ka\s+adlaw\b/,
    /\bsyam\s+ka\s+adlaw\b/,
    /\bsiyam\s+ka\s+adlaw\b/,
    /\bnapulo\s+ka\s+adlaw\b/,
    /\bonse\s+ka\s+adlaw\b/,
    /\bdose\s+ka\s+adlaw\b/,
    /\btrese\s+ka\s+adlaw\b/,
  ].some((pattern) =>
    pattern.test(normalizedText),
  );

  if (bisayaMoreThanOneWeek) {
    result.add(
      "cough_more_than_one_week",
    );
  }

  return result;
};

/*
|--------------------------------------------------------------------------
| FEVER REFERENCE
|--------------------------------------------------------------------------
*/

const hasFeverReference = (
  normalizedText: string,
): boolean => {
  const feverPatterns = [
    /\bfever\b/,
    /\bfeverish\b/,
    /\blagnat\b/,
    /\bnilalagnat\b/,
    /\bhilanat\b/,
    /\bgihilantan\b/,
    /\bhilantan\b/,
    /\btemperature\b/,
  ];

  return feverPatterns.some((pattern) =>
    pattern.test(normalizedText),
  );
};

/*
|--------------------------------------------------------------------------
| FEVER SEVERITY
|--------------------------------------------------------------------------
*/

const findFeverSeveritySymptoms = (
  normalizedText: string,
): Set<SymptomId> => {
  const result = new Set<SymptomId>();

  if (!hasFeverReference(normalizedText)) {
    return result;
  }

  const feverTokens = [
    "fever",
    "fivir",
    "fevir",
    "fivir",
    "feverish",
    "lagnat",
    "nilalagnat",
    "hilanat",
    "gihilantan",
    "hilantan",
    "temperature",
  ];

  const textTokens = normalizedText
    .split(/\s+/)
    .filter(Boolean);

  const hasPositiveFever = textTokens.some(
    (token, index) => {
      return (
        feverTokens.includes(token) &&
        !isNegated(
          textTokens,
          index,
        )
      );
    },
  );

  if (!hasPositiveFever) {
    return result;
  }

  /*
   * Any positive fever / temperature reference
   * gets the general fever symptom.
   */
  result.add("fever");

  /*
   * High fever.
   */
  const highFeverPatterns = [
    /\bhigh\s+fever\b/,
    /\b39\s+degrees?\b/,
    /\babove\s+39\s+degrees?\b/,
    /\btaas\s+ang\s+lagnat\b/,
    /\btaas\s+akong\s+hilanat\b/,
    /\bgrabe\s+akong\s+hilanat\b/,
  ];

  if (
    highFeverPatterns.some(
      (pattern) =>
        pattern.test(normalizedText),
    )
  ) {
    result.add("high_fever");
    return result;
  }

  /*
   * Mild fever.
   */
  const mildFeverPatterns = [
    /\bmild\s+fever\b/,
    /\blow\s+fever\b/,
    /\blow[\s-]grade\s+fever\b/,
    /\bslight\s+fever\b/,
    /\bmildly\s+elevated\s+temperature\b/,
    /\bslightly\s+elevated\s+temperature\b/,
    /\bmababa\s+ang\s+lagnat\b/,
    /\bbanayad\s+ang\s+lagnat\b/,
    /\bkaunti\s+lang\s+ang\s+lagnat\b/,
    /\bbahagyang\s+lang\s+ang\s+lagnat\b/,
    /\bmababa\s+lang\s+ang\s+temperatura\b/,
    /\bmubo\s+ra\s+akong\s+hilanat\b/,
    /\bgamay\s+ra\s+akong\s+hilanat\b/,
    /\bhinay\s+ra\s+akong\s+hilanat\b/,
    /\bbanayad\s+ra\s+akong\s+hilanat\b/,
  ];

  if (
    mildFeverPatterns.some(
      (pattern) =>
        pattern.test(normalizedText),
    )
  ) {
    result.add("mild_fever");
  }

  return result;
};

/*
|--------------------------------------------------------------------------
| BLOOD / PHLEGM / COUGH RELATIONSHIP
|--------------------------------------------------------------------------
*/

function addBloodAndPhlegmContext(
  normalizedText: string,
  result: Set<SymptomId>,
): void {
  /*
   * Explicit negation must take priority.
   */
  const negativeBloodInPhlegmPatterns = [
    /\bno\s+blood\s+in\s+my\s+phlegm\b/,
    /\bno\s+blood\s+in\s+my\s+sputum\b/,
    /\bthere\s+is\s+no\s+blood\s+in\s+my\s+phlegm\b/,
    /\bthere\s+is\s+no\s+blood\s+in\s+my\s+sputum\b/,
  ];

  if (
    negativeBloodInPhlegmPatterns.some(
      (pattern) =>
        pattern.test(normalizedText),
    )
  ) {
    return;
  }

  const bloodInPhlegmPatterns = [
    /\bblood\s+in\s+my\s+phlegm\b/,
    /\bblood\s+in\s+my\s+sputum\b/,
    /\bphlegm\s+with\s+blood\b/,
    /\bphlegm\s+has\s+blood\b/,
    /\bsputum\s+with\s+blood\b/,
    /\bsputum\s+is\s+bloody\b/,
    /\bsputum\s+has\s+blood\b/,
    /\bmay\s+dugo\s+sa\s+plema\b/,
    /\bmay\s+dugo\s+ang\s+plema\b/,
    /\bnaa\s+koy\s+dugo\s+sa\s+plema\b/,
    /\bplema\s+naay\s+dugo\b/,
  ];

  if (
    bloodInPhlegmPatterns.some(
      (pattern) =>
        pattern.test(normalizedText),
    )
  ) {
    result.add("coughing_blood");
    result.add("phlegm");
  }

  /*
   * Blood mentioned in a respiratory context.
   */
  const bloodWithRespiratoryContextPatterns = [
    /\bnoticed\s+some\s+blood\b/,
    /\bnoticed\s+blood\b/,
    /\bsaw\s+some\s+blood\b/,
    /\bsaw\s+blood\b/,
  ];

  const hasRespiratoryContext =
    /\bphlegm\b/.test(normalizedText) ||
    /\bsputum\b/.test(normalizedText) ||
    /\bcough\b/.test(normalizedText) ||
    /\bcoughing\b/.test(normalizedText) ||
    /\bubo\b/.test(normalizedText) ||
    /\bumuubo\b/.test(normalizedText) ||
    /\binuubo\b/.test(normalizedText);

  if (
    hasRespiratoryContext &&
    bloodWithRespiratoryContextPatterns.some(
      (pattern) =>
        pattern.test(normalizedText),
    )
  ) {
    result.add("coughing_blood");
  }
}

/*
|--------------------------------------------------------------------------
| OVERLAP CLEANUP
|--------------------------------------------------------------------------
*/

const removeOverlappingSymptoms = (
  symptoms: Set<SymptomId>,
  normalizedText: string,
): Set<SymptomId> => {
  const result = new Set(symptoms);

  /*
   * Coughing blood is a red-flag condition.
   * Do not also classify it as an ordinary cough.
   */
  if (result.has("coughing_blood")) {
    result.delete("cough");
  }

  if (
    result.has("cough_2_weeks_or_more") ||
    result.has("cough_more_than_one_week")
  ) {
    result.delete("cough");
  }

  /*
   * Severe chest pain is a red-flag condition.
   */
  const severeChestPainPatterns = [
    /\bsevere\s+chest\s+pain\b/,
    /\bextreme\s+chest\s+pain\b/,
    /\bintense\s+chest\s+pain\b/,
    /\bcrushing\s+chest\s+pain\b/,
    /\bexcruciating\s+chest\s+pain\b/,
    /\bunbearable\s+chest\s+pain\b/,
    /\bmy\s+chest\s+pain\s+is\s+unbearable\b/,
    /\bmy\s+chest\s+hurts\s+badly\b/,
    /\bmy\s+chest\s+is\s+hurting\s+badly\b/,
    /\bsevere\s+pain\s+in\s+my\s+chest\b/,
    /\bextreme\s+pain\s+in\s+my\s+chest\b/,
    /\bcrushing\s+pain\s+in\s+my\s+chest\b/,
    /\bmatinding\s+sakit\s+sa\s+dibdib\b/,
    /\bgrabe\s+ang\s+sakit\s+ng\s+dibdib\b/,
    /\bgrabe\s+ang\s+sakit\s+sa\s+dibdib\b/,
    /\bgrabe\s+nga\s+sakit\s+sa\s+dughan\b/,
  ];

  if (
    severeChestPainPatterns.some(
      (pattern) =>
        pattern.test(normalizedText),
    )
  ) {
    result.delete("chest_discomfort");
  }

  /*
   * Severe weakness is a red-flag condition.
   */
  const severeWeaknessPatterns = [
    /\bsevere\s+weakness\b/,
    /\bextreme\s+weakness\b/,
    /\bvery\s+weak\b/,
    /\bextremely\s+weak\b/,
    /\bvery\s+weak\s+and\s+exhausted\b/,
    /\bsevere\s+weakness\s+and\s+exhaustion\b/,
    /\bmatinding\s+panghihina\b/,
    /\bsobrang\s+panghihina\b/,
    /\bgrabe\s+nga\s+kaluya\b/,
    /\bgrabe\s+kaayo\s+ang\s+kaluya\b/,
  ];

  if (
    severeWeaknessPatterns.some(
      (pattern) =>
        pattern.test(normalizedText),
    )
  ) {
    result.delete("fatigue");
  }

  /*
   * Very high fever is a red-flag condition.
   */
  const veryHighFeverPatterns = [
    /\bvery\s+high\s+fever\b/,
    /\bextremely\s+high\s+fever\b/,
    /\bsevere\s+fever\b/,
    /\bvery\s+high\s+temperature\b/,
    /\bextremely\s+high\s+temperature\b/,
    /\bmy\s+fever\s+is\s+very\s+high\b/,
    /\bmy\s+fever\s+is\s+extremely\s+high\b/,
    /\bmy\s+fever\s+is\s+severe\b/,
    /\bmy\s+temperature\s+is\s+very\s+high\b/,
    /\bmy\s+temperature\s+is\s+extremely\s+high\b/,
    /\bmy\s+temperature\s+is\s+dangerously\s+high\b/,
    /\b40\s+degrees?\b/,
    /\b40\s+degrees?\s+celsius\b/,
    /\b40\s+c\b/,
    /\babove\s+40\s+degrees?\b/,
    /\bover\s+40\s+degrees?\b/,
    /\bnapakataas\s+na\s+lagnat\b/,
    /\bsobrang\s+taas\s+na\s+lagnat\b/,
    /\bnapakataas\s+na\s+temperatura\b/,
    /\bsobrang\s+taas\s+na\s+temperatura\b/,
    /\btaas\s+kaayo\s+nga\s+hilanat\b/,
    /\bgrabe\s+kaayo\s+nga\s+hilanat\b/,
    /\bsobra\s+kataas\s+nga\s+hilanat\b/,
    /\btaas\s+kaayo\s+nga\s+temperatura\b/,
    /\bsobra\s+kataas\s+nga\s+temperatura\b/,
  ];

  if (
    veryHighFeverPatterns.some(
      (pattern) =>
        pattern.test(normalizedText),
    )
  ) {
    result.delete("high_fever");
  }

  return result;
};

/*
|--------------------------------------------------------------------------
| MAIN SYMPTOM EXTRACTION
|--------------------------------------------------------------------------
*/

export const extractSymptomsFromText = (
  text: string,
): SymptomId[] => {
  if (!text || !text.trim()) {
    return [];
  }

  const normalizedText =
    normalizeText(text);

  if (!normalizedText) {
    return [];
  }

  /*
   * 1. Existing dictionary phrases.
   */
  const exactSymptoms =
    findExactSymptomsFromIndex(
      normalizedText,
      PHRASE_INDEX,
    );

  /*
   * 2. Additional natural phrases.
   */
  const extraSymptoms =
    findExactSymptomsFromIndex(
      normalizedText,
      EXTRA_SYMPTOM_INDEX,
    );

  /*
   * 3. Fuse.js fuzzy correction.
   */
  const fuzzySymptoms =
    findFuzzySingleWordSymptoms(
      normalizedText,
      new Set([
        ...Array.from(exactSymptoms),
        ...Array.from(extraSymptoms),
      ]),
    );

  /*
   * 4. Contextual fuzzy correction.
   */
  const contextualSymptoms =
    findContextualFuzzySymptoms(
      normalizedText,
      new Set([
        ...Array.from(exactSymptoms),
        ...Array.from(extraSymptoms),
        ...Array.from(fuzzySymptoms),
      ]),
    );

  /*
   * 5. Cough duration.
   */
  const coughDurationSymptoms =
    findCoughDurationSymptoms(
      normalizedText,
    );

  /*
   * 6. Fever severity.
   */
  const feverSeveritySymptoms =
    findFeverSeveritySymptoms(
      normalizedText,
    );

  /*
   * 7. Combine everything.
   */
  const allSymptoms =
    new Set<SymptomId>([
      ...Array.from(exactSymptoms),
      ...Array.from(extraSymptoms),
      ...Array.from(fuzzySymptoms),
      ...Array.from(contextualSymptoms),
      ...Array.from(coughDurationSymptoms),
      ...Array.from(feverSeveritySymptoms),
    ]);

  /*
   * 8. Explicit blood + phlegm context.
   */
  addBloodAndPhlegmContext(
    normalizedText,
    allSymptoms,
  );

  /*
   * 9. Remove only genuinely redundant matches.
   */
  const cleaned =
    removeOverlappingSymptoms(
      allSymptoms,
      normalizedText,
    );

  return Array.from(cleaned).sort();
};

/*
|--------------------------------------------------------------------------
| RED FLAG EXTRACTION
|--------------------------------------------------------------------------
*/

export const extractRedFlagsFromText = (
  text: string,
): RedFlagId[] => {
  if (!text || !text.trim()) {
    return [];
  }

  const normalizedText =
    normalizeText(text);

  if (!normalizedText) {
    return [];
  }

  /*
   * 1. Existing red-flag dictionary.
   */
  const exactRedFlags =
    findExactRedFlagsFromIndex(
      normalizedText,
      RED_FLAG_PHRASE_INDEX,
    );

  /*
   * 2. Additional natural expressions.
   */
  const extraRedFlags =
    findExactRedFlagsFromIndex(
      normalizedText,
      EXTRA_RED_FLAG_INDEX,
    );

  const redFlags =
    new Set<RedFlagId>([
      ...Array.from(exactRedFlags),
      ...Array.from(extraRedFlags),
    ]);

  /*
   * 3. Explicit severe / very-high fever detection.
   */
  const veryHighFeverPatterns = [
    /\bsevere\s+fever\b/,
    /\bvery\s+high\s+fever\b/,
    /\bextremely\s+high\s+fever\b/,
    /\bmy\s+fever\s+is\s+severe\b/,
    /\bmy\s+fever\s+is\s+very\s+high\b/,
    /\bmy\s+fever\s+is\s+extremely\s+high\b/,
    /\bvery\s+high\s+temperature\b/,
    /\bextremely\s+high\s+temperature\b/,
    /\bmy\s+temperature\s+is\s+very\s+high\b/,
    /\bmy\s+temperature\s+is\s+extremely\s+high\b/,
    /\bmy\s+temperature\s+is\s+dangerously\s+high\b/,
    /\b40\s+degrees?\b/,
    /\b40\s+degrees?\s+celsius\b/,
    /\b40\s+c\b/,
    /\babove\s+40\s+degrees?\b/,
    /\babove\s+40\s+degrees?\s+celsius\b/,
    /\babove\s+40\s+c\b/,
    /\bover\s+40\s+degrees?\b/,
    /\bover\s+40\s+degrees?\s+celsius\b/,
    /\bover\s+40\s+c\b/,
    /\bnapakataas\s+na\s+lagnat\b/,
    /\bsobrang\s+taas\s+na\s+lagnat\b/,
    /\bnapakataas\s+na\s+temperatura\b/,
    /\bsobrang\s+taas\s+na\s+temperatura\b/,
    /\btaas\s+kaayo\s+nga\s+hilanat\b/,
    /\bgrabe\s+kaayo\s+nga\s+hilanat\b/,
    /\bsobra\s+kataas\s+nga\s+hilanat\b/,
    /\btaas\s+kaayo\s+nga\s+temperatura\b/,
    /\bsobra\s+kataas\s+nga\s+temperatura\b/,
  ];

  if (
    veryHighFeverPatterns.some(
      (pattern) =>
        pattern.test(normalizedText),
    )
  ) {
    redFlags.add("very_high_fever");
  }

  /*
   * 4. Do not classify "cannot breathe comfortably"
   * as severe breathing difficulty.
   */
  if (
    /\bcannot\s+breathe\s+comfortably\b/.test(
      normalizedText,
    )
  ) {
    redFlags.delete(
      "severe_breathing_difficulty",
    );
  }

  return Array.from(redFlags).sort();
};

/*
|--------------------------------------------------------------------------
| COMPLETE TEXT INTERPRETATION
|--------------------------------------------------------------------------
*/

export type TextInterpretationResult = {
  symptoms: SymptomId[];
  redFlags: RedFlagId[];
};

export const interpretSymptomsFromText = (
  text: string,
): TextInterpretationResult => {
  return {
    symptoms:
      extractSymptomsFromText(text),

    redFlags:
      extractRedFlagsFromText(text),
  };
};