import type { SymptomId } from "./symptoms";

export type DiseaseName =
  | "tuberculosis"
  | "pneumonia"
  | "acute_bronchitis"
  | "influenza";

export type DiseaseProfile = {
  name: DiseaseName;
  displayName: string;
  symptoms: Partial<Record<SymptomId, number>>;
};

export const DISEASE_PROFILES: Record<
  DiseaseName,
  DiseaseProfile
> = {
  tuberculosis: {
    name: "tuberculosis",
    displayName: "Tuberculosis",
    symptoms: {
    
      cough_2_weeks_or_more: 4,
      coughing_blood: 35,
      night_sweats: 3,
      weight_loss: 3,
      fatigue: 1,
      chest_discomfort: 1,
      loss_of_appetite: 2,
      mild_fever: 1,
    },
  },

  pneumonia: {
    name: "pneumonia",
    displayName: "Pneumonia",
    symptoms: {
      
      cough_more_than_one_week: 5,
      phlegm: 4,
      high_fever: 7,
      chills: 4,
      difficulty_breathing: 5,
      rapid_breathing: 5,
      chest_discomfort: 3,
      fatigue: 3,
    },
  },

  acute_bronchitis: {
    name: "acute_bronchitis",
    displayName: "Acute Bronchitis",
    symptoms: {
      
      cough_more_than_one_week: 6,
      phlegm: 4,
      wheezing: 8,
      mild_fever: 5,
      chest_discomfort: 4,
      recent_cold_or_flu: 3,
    },
  },



  influenza: {
    name: "influenza",
    displayName: "Influenza",
    symptoms: {
      sudden_onset: 5,
      mild_fever: 4,     
      sore_throat: 6,
      runny_or_stuffy_nose: 7,
      body_aches: 4,
      headache: 5,
      fatigue: 5,
    },
  },
};