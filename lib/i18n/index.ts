import en from "./en";
import tl from "./tl";
import ceb from "./ceb";

export const translations = {
  en,
  tl,
  ceb,
};

export type Language = keyof typeof translations;

export const getTranslations = (language: Language) => {
  return translations[language] || translations.en;
};