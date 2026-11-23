export type SymptomId =
  | "cough"
  | "cough_2_weeks_or_more"
  | "cough_more_than_one_week"
  | "coughing_blood"
  | "phlegm"
  | "difficulty_breathing"
  | "rapid_breathing"
  | "wheezing"
  | "difficulty_feeding"
  | "apnea"
  | "chest_discomfort"
  | "fever"
  | "high_fever"
  | "mild_fever"
  | "night_sweats"
  | "weight_loss"
  | "fatigue"
  | "loss_of_appetite"
  | "body_aches"
  | "headache"
  | "chills"
  | "sleepy_or_irritable"
  | "sore_throat"
  | "runny_or_stuffy_nose"
  | "sudden_onset"
  | "recent_cold_or_flu";

export type RedFlagId =
  | "severe_breathing_difficulty"
  | "blue_lips_or_face"
  | "loss_of_consciousness"
  | "severe_chest_pain"
  | "confusion"
  | "severe_weakness"
  | "very_high_fever";

export type SymptomDefinition = {
  id: SymptomId;
  category: string;
  phrases: string[];
};

export type RedFlagDefinition = {
  id: RedFlagId;
  category: string;
  phrases: string[];
};

/* =========================================================
   RED FLAG DEFINITIONS
   ========================================================= */

export const RED_FLAG_DEFINITIONS: RedFlagDefinition[] = [
  {
    id: "severe_breathing_difficulty",
    category: "emergency_breathing",
    phrases: [
      // English
      "I cannot breathe",
      "I can't breathe",
      "I am unable to breathe",
      "I am having severe difficulty breathing",
      "I am having extreme difficulty breathing",
      "I am struggling to breathe",
      "I am struggling for breath",
      "I am gasping for air",
      "I am gasping for breath",
      "I cannot get enough air",
      "I cannot get enough oxygen",
      "I am severely short of breath",
      "I am extremely short of breath",
      "I can barely breathe",
      "I can hardly breathe",
      "I am having a hard time breathing",
      "I am having severe trouble breathing",
      "my breathing is severely difficult",
      "my breathing is getting very difficult",
      "I feel like I cannot breathe",

      // Tagalog
      "hindi ako makahinga",
      "hindi ako makalanghap",
      "hindi ako makahinga nang maayos",
      "hirap na hirap akong huminga",
      "sobrang hirap kong huminga",
      "matindi ang hirap sa paghinga",
      "nahihirapan akong huminga nang sobra",
      "parang hindi ako makahinga",
      "parang kulang ang hangin",
      "parang hindi sapat ang hangin",
      "hingal na hingal ako",
      "sobrang hingal ko",
      "halos hindi ako makahinga",
      "hindi ako makakuha ng sapat na hangin",

      // Cebuano / Bisaya
      "dili ko makaginhawa",
      "dili ko makahawa og tarong",
      "lisod kaayo ko moginhawa",
      "lisod kaayo ang akong pagginhawa",
      "grabe ka lisod ang pagginhawa",
      "grabe ang kalisod sa pagginhawa",
      "naglisod kaayo ko og ginhawa",
      "hingal kaayo ko",
      "murag dili ko makaginhawa",
      "murag kulang ang hangin",
      "dili igo ang hangin",
      "halos dili ko makaginhawa",
    ],
  },

  {
    id: "blue_lips_or_face",
    category: "emergency",
    phrases: [
      // English
      "my lips are blue",
      "my lips look blue",
      "my lips are turning blue",
      "my lips have turned blue",
      "my face is blue",
      "my face looks blue",
      "my face is turning blue",
      "my face has turned blue",
      "my lips are bluish",
      "my face is bluish",
      "bluish lips",
      "bluish face",
      "blue discoloration on my lips",
      "blue discoloration on my face",

      // Tagalog
      "asul ang labi ko",
      "namumula asul ang labi ko",
      "nangingitim ang labi ko",
      "naging asul ang labi ko",
      "asul ang mukha ko",
      "nangingitim ang mukha ko",
      "naging asul ang mukha ko",
      "bluish ang labi ko",
      "bluish ang mukha ko",
      "namumula asul ang mukha ko",

      // Cebuano / Bisaya
      "asul ang akong ngabil",
      "nangitom ang akong ngabil",
      "nangahimong asul ang akong ngabil",
      "asul ang akong nawong",
      "nangitom ang akong nawong",
      "nangahimong asul ang akong nawong",
      "bluish ang akong ngabil",
      "bluish ang akong nawong",
    ],
  },

  {
    id: "loss_of_consciousness",
    category: "emergency",
    phrases: [
      // English
      "I lost consciousness",
      "I lost my consciousness",
      "I passed out",
      "I fainted",
      "I blacked out",
      "I became unconscious",
      "I was unconscious",
      "I suddenly became unconscious",
      "I suddenly passed out",
      "I suddenly fainted",
      "I lost awareness",

      // Tagalog
      "nawalan ako ng malay",
      "nahimatay ako",
      "bigla akong nahimatay",
      "nawalan ako ng ulirat",
      "nawalan ako ng kamalayan",
      "bigla akong nawalan ng malay",
      "nawalan ako ng malay sandali",

      // Cebuano / Bisaya
      "nawad an ko og panimuot",
      "nawad-an ko og panimuot",
      "nahimatay ko",
      "nawad-an ko og panabot",
      "nawad-an ko og kahibalo",
      "kalit ko nga nahimatay",
      "kalit ko nga nawad-an og panimuot",
    ],
  },

  {
    id: "severe_chest_pain",
    category: "emergency_chest",
    phrases: [
      // English
      "unbearable chest pain",
      "my chest pain is unbearable",
      "I have severe chest pain",
      "I have extreme chest pain",
      "I have intense chest pain",
      "I have crushing chest pain",
      "I have excruciating chest pain",
      "I have unbearable chest pain",
      "my chest pain is severe",
      "my chest pain is extremely painful",
      "my chest hurts badly",
      "my chest is hurting badly",
      "severe pain in my chest",
      "extreme pain in my chest",
      "crushing pain in my chest",

      // Tagalog
      "matinding sakit sa dibdib",
      "sobrang sakit ng dibdib ko",
      "napakasakit ng dibdib ko",
      "grabe ang sakit ng dibdib ko",
      "matindi ang sakit ng dibdib ko",
      "parang dinudurog ang dibdib ko",
      "hindi matiis ang sakit ng dibdib ko",
      "masakit na masakit ang dibdib ko",

      // Cebuano / Bisaya
      "grabe ang sakit sa akong dughan",
      "sobra ka sakit ang akong dughan",
      "matindi ang sakit sa akong dughan",
      "kusog kaayo ang sakit sa akong dughan",
      "dili maagwanta ang sakit sa akong dughan",
      "murag gidugmok ang akong dughan",
      "sakit kaayo akong dughan",
    ],
  },

  {
    id: "confusion",
    category: "emergency",
    phrases: [
      // English
      
    
      "I am suddenly confused",
      "I feel disoriented",
      "I am disoriented",
      "I am not thinking clearly",
      "I cannot think clearly",
      "I am having trouble thinking clearly",
      "I do not know where I am",
      "I do not know what is happening",
      "I am having sudden confusion",

      // Tagalog
      "nalilito ako",
      "bigla akong nalito",
      "magulo ang isip ko",
      "hindi malinaw ang isip ko",
      "hindi ako makapag-isip nang maayos",
      "hindi ko alam kung nasaan ako",
      "hindi ko alam ang nangyayari",
      "parang nalilito ako",
      "bigla akong nalilito",

      // Cebuano / Bisaya
      "naglibog ko",
      "kalit ko nga naglibog",
      "libog ang akong huna-huna",
      "dili klaro ang akong huna-huna",
      "dili ko makahunahuna og tarong",
      "dili ko kahibalo asa ko",
      "dili ko kahibalo unsay nahitabo",
      "murag naglibog ko",
    ],
  },

  {
    id: "severe_weakness",
    category: "emergency",
    phrases: [
      // English
      "I am extremely weak",
      "I am severely weak",
      "I feel extremely weak",
      "I feel severely weak",
      "I am very weak",
      "I feel very weak",
      "I am very weak and exhausted",
      "I feel very weak and exhausted",
      "I am too weak to stand",
      "I am too weak to walk",
      "I am too weak to get up",
      "I cannot stand because I am weak",
      "I cannot walk because I am weak",
      "I can barely stand because of weakness",
      "I can barely walk because of weakness",
      "I suddenly became extremely weak",
      "I suddenly became very weak",

      // Tagalog
      "sobrang hina ko",
      "matindi ang panghihina ko",
      "napakahina ko",
      "hindi ako makatayo dahil sa panghihina",
      "hindi ako makalakad dahil sa panghihina",
      "halos hindi ako makatayo",
      "halos hindi ako makalakad",
      "bigla akong nanghina nang sobra",
      "sobrang nanghihina ako",

      // Cebuano / Bisaya
      "grabe kaayo akong kaluya",
      "sobra kaayo akong kaluya",
      "luya kaayo ko",
      "dili ko makatindog tungod sa kaluya",
      "dili ko makalakaw tungod sa kaluya",
      "halos dili ko makatindog",
      "halos dili ko makalakaw",
      "kalit ko nga nangaluya kaayo",
      "grabe akong kaluya",
    ],
  },

    {
    id: "very_high_fever",
    category: "emergency_fever",
    phrases: [
      // English - explicit very high temperature
      "very high temperature",
      "very high fever",
      "burning high fever",
      "extremely high temperature",
      "extreme high fever",
      "my temperature is 40 degrees",
      "my temperature is 40 degrees celsius",
      "my temperature is 40 c",
      "my temperature is above 40 degrees",
      "my temperature is above 40 degrees celsius",
      "my temperature is above 40 c",
      "my temperature is over 40 degrees",
      "my temperature is over 40 degrees celsius",
      "my temperature is over 40 c",
      "I have a temperature of 40 degrees",
      "I have a temperature of 40 degrees celsius",
      "I have a temperature of 40 c",

      // English - very severe fever
      "I have an extremely high fever",
      "my fever is extremely high",
      "my temperature is extremely high",
      "my fever is dangerously high",
      "my temperature is dangerously high",

      // Tagalog - explicit very high temperature
      "40 degrees ang temperatura ko",
      "40 degrees celsius ang temperatura ko",
      "40 c ang temperatura ko",
      "lampas 40 degrees ang temperatura ko",
      "lampas 40 degrees celsius ang temperatura ko",
      "lampas 40 c ang temperatura ko",
      "napakataas na temperatura",
      "napakataas na lagnat",
      "sobrang taas at nakapapasong lagnat",
      "sobrang taas na temperatura",
      "sobrang taas na lagnat",

      // Tagalog - very high fever
      "sobrang taas ng lagnat ko",
      "napakataas ng lagnat ko",
      "grabe ang taas ng lagnat ko",
      "sobrang taas ng temperatura ko",
      "napakataas ng temperatura ko",

      // Cebuano / Bisaya - explicit very high temperature
      "40 degrees akong temperatura",
      "40 degrees celsius akong temperatura",
      "40 c akong temperatura",
      "sobra 40 degrees akong temperatura",
      "sobra 40 degrees celsius akong temperatura",
      "sobra 40 c akong temperatura",
      "taas kaayo nga temperatura",
      "taas kaayo nga hilanat",
      "grabe kaayo nga hilanat",
      "sobra kataas nga temperatura",
      "sobra kataas nga hilanat",

      // Cebuano / Bisaya - very high fever
      "grabe kaayo akong hilanat",
      "sobra kataas akong hilanat",
      "taas kaayo akong hilanat",
      "grabe kaayo akong temperatura",
      "taas kaayo akong temperatura",
    ],
  },
];

/* =========================================================
   SYMPTOM DICTIONARY
   ========================================================= */

export const SYMPTOM_DICTIONARY: SymptomDefinition[] = [
  /* -------------------------------------------------------
     COUGH
     ------------------------------------------------------- */

  {
    id: "cough",
    category: "cough",
    phrases: [
      // English
      "I have a cough",
      "I have cough",
      "I am coughing",
      "I'm coughing",
      "I keep coughing",
      "I keep on coughing",
      "I cough a lot",
      "I am coughing a lot",
      "I have been coughing",
      "I have a bad cough",
      "I have a persistent cough",
      "I have an annoying cough",
      "I have a dry cough",
      "I have a wet cough",
      "I cough frequently",
      "I cough often",
      "there is coughing",
      "coughing frequently",

      // Mixed English / Tagalog / Cebuano
      "I have ubo",
      "I have an ubo",
      "I have cough and ubo",
      "I am having ubo",

      // Tagalog
      "may ubo ako",
      "may ubo",
      "umuubo ako",
      "inuubo ako",
      "paulit ulit akong umuubo",
      "paulit-ulit akong umuubo",
      "lagi akong umuubo",
      "madalas akong umuubo",
      "madalas akong umubo",
      "marami akong ubo",
      "malakas ang ubo ko",
      "masama ang ubo ko",
      "tuloy tuloy ang ubo ko",
      "tuloy-tuloy ang ubo ko",
      "may tuyong ubo ako",
      "ubo nga",
      "ubo na",

      // Cebuano / Bisaya
      "naa koy ubo",
      "naa ko'y ubo",
      "naa koy wheezing ug ubo",
      "nag ubo ko",
      "nag-ubo ko",
      "gaubo ko",
      "sigeg ubo",
      "sige kog ubo",
      "kanunay ko nga gaubo",
      "kanunay ko gaubo",
      "permi ko gaubo",
      "kusog akong ubo",
      "grabe akong ubo",
    ],
  },

  /* -------------------------------------------------------
     COUGH DURATION
     ------------------------------------------------------- */

  {
    id: "cough_2_weeks_or_more",
    category: "cough",
    phrases: [
      // English
      "coughing for two weeks or more",
      "cough for two weeks or more",
      "cough for two weeks",
      "coughing for two weeks",
      "cough for 2 weeks",
      "coughing for 2 weeks",
      "cough for fourteen days",
      "coughing for fourteen days",
      "cough for 14 days",
      "coughing for 14 days",
      "cough for more than two weeks",
      "coughing for more than two weeks",
      "cough for over two weeks",
      "coughing for over two weeks",
      "cough for several weeks",
      "coughing for several weeks",
      "cough for weeks",
      "coughing for weeks",
      "cough for months",
      "coughing for months",
      "cough has lasted two weeks",
      "cough has lasted more than two weeks",
      "cough has lasted several weeks",
      "cough has lasted for weeks",
      "my cough has lasted for weeks",

      // Tagalog
      "dalawang linggo na akong inuubo",
      "dalawang linggo na ang ubo ko",
      "2 linggo na akong inuubo",
      "mahigit dalawang linggo na akong inuubo",
      "mahigit dalawang linggo na ang ubo ko",
      "lampas dalawang linggo na ang ubo ko",
      "maraming linggo na akong inuubo",
      "ilang linggo na akong inuubo",
      "ilang linggo na ang ubo ko",
      "ilang buwan na akong inuubo",
      "matagal na akong inuubo",

      // Cebuano / Bisaya
      "duha na ka semana akong gaubo",
      "duha na ka semana ang akong ubo",
      "2 ka semana na akong gaubo",
      "sobra duha ka semana akong gaubo",
      "kapin duha ka semana akong gaubo",
      "daghang semana na akong gaubo",
      "pila na ka semana akong gaubo",
      "pila na ka semana ang akong ubo",
      "pila na ka bulan akong gaubo",
      "dugay na akong gaubo",
    ],
  },

  {
    id: "cough_more_than_one_week",
    category: "cough",
    phrases: [
      // English
      "cough for more than a week",
      "My cough has lasted for weeks",
      "My cough lasted for weeks",
      "coughing for more than a week",
      "cough for over a week",
      "coughing for over a week",
      "cough for more than seven days",
      "coughing for more than seven days",
      "cough for eight days",
      "coughing for eight days",
      "cough for nine days",
      "coughing for nine days",
      "cough for ten days",
      "coughing for ten days",
      "cough for eleven days",
      "coughing for eleven days",
      "cough for twelve days",
      "coughing for twelve days",
      "cough for thirteen days",
      "coughing for thirteen days",
      "cough has lasted more than a week",
      "cough has lasted over a week",

      // Tagalog
      "mahigit isang linggo na akong inuubo",
      "mahigit isang linggo na ang ubo ko",
      "lampas isang linggo na akong inuubo",
      "lampas isang linggo na ang ubo ko",
      "mahigit pitong araw na akong inuubo",
      "mahigit pitong araw na ang ubo ko",
      "walong araw na akong inuubo",
      "siyam na araw na akong inuubo",
      "sampung araw na akong inuubo",
      "labing isang araw na akong inuubo",
      "labindalawang araw na akong inuubo",
      "labintatlong araw na akong inuubo",

      // Cebuano / Bisaya
      "sobra usa ka semana akong gaubo",
      "sobra usa ka semana na akong gaubo",
      "kapin usa ka semana akong gaubo",
      "kapin usa ka semana na akong gaubo",
      "sobra pito ka adlaw akong gaubo",
      "sobra pito ka adlaw na akong gaubo",
      "walo ka adlaw na akong gaubo",
      "siyam ka adlaw na akong gaubo",
      "napulo ka adlaw na akong gaubo",
      "onse ka adlaw na akong gaubo",
      "dose ka adlaw na akong gaubo",
      "trese ka adlaw na akong gaubo",
    ],
  },

  /* -------------------------------------------------------
     COUGHING BLOOD
     ------------------------------------------------------- */

  {
    id: "coughing_blood",
    category: "cough",
    phrases: [
      // English
      "I am coughing blood",
      "I'm coughing blood",
      "I cough blood",
      "I have blood when I cough",
      "there is blood when I cough",
      "there is blood in my phlegm",
      "there is blood in my mucus",
      "my phlegm has blood",
      "my sputum has blood",
      "blood in my sputum",
      "blood in my mucus",
      "blood in my phlegm",
      "I am coughing up blood",
      "I'm coughing up blood",
      "I cough up blood",
      "I noticed blood in my phlegm",
      "I noticed blood when coughing",
      "hemoptysis",

      // Tagalog
      "umuubo ako ng dugo",
      "may dugo kapag umuubo ako",
      "may dugo sa plema ko",
      "may dugo ang plema ko",
      "may dugo sa uhog ko",
      "may dugo ang uhog ko",
      "may dugo sa plema kapag umuubo ako",
      "may kasamang dugo ang plema ko",
      "may dugo akong inuubo",
      "nakakaubo ako ng dugo",

      // Cebuano / Bisaya
      "gaubo ko og dugo",
      "nag ubo ko og dugo",
      "nag-ubo ko og dugo",
      "naa koy dugo kung moubo ko",
      "naa koy dugo sa akong plema",
      "naay dugo sa akong plema",
      "naay dugo ang akong plema",
      "naay dugo sa akong uhog",
      "naay dugo kung moubo ko",
      "naay dugo akong giubo",
    ],
  },

  /* -------------------------------------------------------
     PHLEGM
     ------------------------------------------------------- */

  {
    id: "phlegm",
    category: "respiratory_secretions",
    phrases: [
      // English
      "I have phlegm",
      "I have mucus",
      "I have sputum",
      "there is phlegm in my throat",
      "there is mucus in my throat",
      "there is sputum in my throat",
      "I am producing phlegm",
      "I am producing mucus",
      "I am producing sputum",
      "I have a lot of phlegm",
      "I have a lot of mucus",
      "I have thick phlegm",
      "I have thick mucus",
      "my throat has mucus",
      "mucus comes up when I cough",
      "phlegm comes up when I cough",
      "I cough up phlegm",
      "I cough up mucus",
      "I cough up sputum",

      // Mixed English / Tagalog / Cebuano
      "I have plema",
      "I have some plema",
      "I have phlegm and plema",

      // Tagalog
      "may plema ako",
      "may plema",
      "may uhog ako",
      "may plema sa lalamunan ko",
      "may uhog sa lalamunan ko",
      "marami akong plema",
      "maraming plema",
      "makapal ang plema ko",
      "marami ang uhog ko",
      "may plema kapag umuubo ako",
      "may lumalabas na plema kapag umuubo ako",
      "umuubo ako ng plema",
      "umuubo ako ng may plema",
      "ng may plema",

      // Cebuano / Bisaya
      "naa koy plema",
      "naay plema",
      "naa koy uhog",
      "naay uhog",
      "naay plema sa akong tutunlan",
      "naay uhog sa akong tutunlan",
      "daghan kog plema",
      "daghan akong plema",
      "baga akong plema",
      "daghan akong uhog",
      "naa koy plema kung moubo ko",
      "mogawas ang plema kung moubo ko",
      "gaubo ko og plema",
      "nag ubo ko og plema",
      "nag-ubo ko og plema",
      "ug plema",
      "ubo nga naay plema",
      "ubo naay plema",
    ],
  },

  /* -------------------------------------------------------
     BREATHING
     ------------------------------------------------------- */

  {
    id: "difficulty_breathing",
    category: "breathing",
    phrases: [
      // English
      "I have difficulty breathing",
      "I have trouble breathing",
      "I am having trouble breathing",
      "I am having difficulty breathing",
      "I find it difficult to breathe",
      "I find breathing difficult",
      "I have shortness of breath",
      "I am short of breath",
      "I feel short of breath",
      "I get short of breath",
      "I feel breathless",
      "I am breathless",
      "I get breathless",
      "breathing feels difficult",
      "breathing feels hard",
      "it is hard to breathe",
      "it is difficult to breathe",
      "it is difficult for me to breathe",
      "difficult for me to breathe",
      "I cannot breathe comfortably",
      "I can't breathe comfortably",
      "breathing is difficult",
      "I get out of breath",
      "I become out of breath",

      // Tagalog
      "nahihirapan akong huminga",
      "nahihirapan akong breathing",
      "hirap akong huminga",
      "may hirap sa paghinga",
      "nahihirapan ako sa paghinga",
      "mahirap huminga",
      "hirap ang paghinga ko",
      "kinukulang ako ng hininga",
      "hinihingal ako",
      "madali akong hingalin",
      "parang kapos ang hininga ko",
      "kapos ang hininga ko",
      "parang kapos ang paghinga ko",

      // Cebuano / Bisaya
      "lisod ko moginhawa",
      "lisod ko'g ginhawa",
      "lisod ang akong pagginhawa",
      "lisod akong pagginhawa",
      "naglisod ko og ginhawa",
      "naglisod ko ug ginhawa",
      "lisod ang pagginhawa",
      "kulang akong ginhawa",
      "ginhawaon ko",
      "hingalon ko",
      "dali ko hingalon",
      "murag kulang akong ginhawa",
    ],
  },

  {
    id: "rapid_breathing",
    category: "breathing",
    phrases: [
      // English
      "I am breathing fast",
      "I am breathing very fast",
      "my breathing is fast",
      "my breathing is very fast",
      "I am breathing rapidly",
      "I have rapid breathing",
      "my breaths are fast",
      "my breaths are very fast",
      "my breaths are unusually fast",
      "my breathing is unusually fast",
      "I am taking fast breaths",
      "I am breathing faster than usual",
      "my breathing is faster than usual",
      "I am breathing unusually fast",
      "breathing unusually fast",

      // Tagalog
      "mabilis akong huminga",
      "mabilis ang paghinga ko",
      "sobrang bilis ng paghinga ko",
      "ang bilis ng paghinga ko",
      "mabilis ang paghinga",
      "mas mabilis ang paghinga ko kaysa dati",
      "mas mabilis akong huminga kaysa dati",

      // Cebuano / Bisaya
      "paspas ko moginhawa",
      "paspas akong pagginhawa",
      "paspas kaayo akong pagginhawa",
      "paspas kaayo ko moginhawa",
      "dali kaayo akong pagginhawa",
      "mas paspas akong pagginhawa kaysa sauna",
      "mas paspas ko moginhawa kaysa sauna",
    ],
  },

  {
    id: "wheezing",
    category: "breathing",
    phrases: [
      // English
      "I am wheezing",
      "I have wheezing",
      "I hear wheezing when I breathe",
      "I hear a wheezing sound",
      "my breathing makes a wheezing sound",
      "my chest makes a wheezing sound",
      "there is a whistling sound when I breathe",
      "there is a whistling sound when I inhale",
      "I hear a whistle when I breathe",
      "my breathing sounds like whistling",
      "I have a whistling sound in my chest",
      "whistling when I breathe",
      "whistling when I inhale",
      "whistling sound when breathing",
      "my breathing makes a musical sound",
      "musical sound when breathing",

      // Tagalog
      "humihinga ako nang may huni",
      "may huni ang paghinga ko",
      "may sipol ang paghinga ko",
      "sumisipol ang paghinga ko",
      "may tunog na sipol kapag humihinga ako",
      "may tunog na huni kapag humihinga ako",
      "may sumisipol sa dibdib ko kapag humihinga ako",
      "parang sumisipol ang paghinga ko",
      "may huni sa dibdib ko",

      // Cebuano / Bisaya
      "nag wheezing ko",
      "naa koy wheezing",
      "naay wheezing akong pagginhawa",
      "naay huni ang akong pagginhawa",
      "naay sipol ang akong pagginhawa",
      "sumisipol ang akong pagginhawa",
      "naay tingog nga sipol kung moginhawa ko",
      "naay tingog nga huni kung moginhawa ko",
      "murag mosipol akong pagginhawa",
      "naay huni sa akong dughan",
      "naay sipol sa akong dughan",
      "chest huni",
      "huni sa dughan",
      "huni/sipol",
    ],
  },

  /* -------------------------------------------------------
     FEEDING
     ------------------------------------------------------- */

  {
    id: "difficulty_feeding",
    category: "feeding",
    phrases: [
      // English
      "I have difficulty feeding",
      "I have trouble feeding",
      "I am having trouble feeding",
      "I have difficulty eating",
      "I have trouble eating",
      "I have difficulty drinking",
      "I have trouble drinking",
      "the baby has difficulty feeding",
      "the baby has trouble feeding",
      "the baby has difficulty breastfeeding",
      "the baby has trouble breastfeeding",
      "the baby does not feed well",
      "the baby is having trouble feeding",
      "the child has difficulty feeding",
      "the child does not feed well",

      // Tagalog
      "nahihirapan kumain",
      "nahihirapan siyang kumain",
      "nahihirapan siyang dumede",
      "nahihirapan siyang uminom",
      "hirap siyang kumain",
      "hirap siyang dumede",
      "hirap siyang uminom",
      "nahihirapan ang bata na kumain",
      "nahihirapan ang sanggol na dumede",
      "hindi makadede nang maayos",
      "hindi nakakakain nang maayos",
      "hindi nakakainom nang maayos",

      // Cebuano / Bisaya
      "lisod siya mokaon",
      "lisod siya mosuso",
      "lisod siya moinom",
      "naglisod siya og kaon",
      "naglisod siya og suso",
      "naglisod siya og inom",
      "lisod ang bata mokaon",
      "lisod ang bata mosuso",
      "dili siya kasuso og tarong",
      "dili siya makaon og tarong",
      "dili siya mainom og tarong",
    ],
  },

  /* -------------------------------------------------------
     APNEA
     ------------------------------------------------------- */

  {
    id: "apnea",
    category: "breathing",
    phrases: [
      // English
      "I stop breathing",
      "I stopped breathing",
      "I stop breathing while sleeping",
      "I stopped breathing while sleeping",
      "my breathing stops",
      "my breathing stops during sleep",
      "I have pauses in breathing",
      "I have pauses in my breathing",
      "my breathing pauses",
      "the baby stops breathing",
      "the baby stopped breathing",
      "the baby has pauses in breathing",
      "the child stops breathing during sleep",
      "the child has pauses in breathing",

      // Tagalog
      "humihinto ang paghinga ko",
      "humihinto ang paghinga ko habang natutulog",
      "huminto ang paghinga ko",
      "huminto ang paghinga ko habang natutulog",
      "may paghinto sa paghinga ko",
      "pumipigil ang paghinga ko habang natutulog",
      "humihinto sa paghinga ang sanggol",
      "humihinto ang paghinga ng sanggol",
      "may paghinto sa paghinga ng sanggol",
      "humihinto ang paghinga ng bata habang natutulog",

      // Cebuano / Bisaya
      "mohunong akong pagginhawa",
      "mihunong akong pagginhawa",
      "mohunong akong pagginhawa samtang natulog",
      "mihunong akong pagginhawa samtang natulog",
      "naay paghunong sa akong pagginhawa",
      "mohunong ang pagginhawa sa bata",
      "mihunong ang pagginhawa sa bata",
      "mohunong ang pagginhawa sa bata samtang natulog",
      "naay paghunong sa pagginhawa sa bata",
    ],
  },

  /* -------------------------------------------------------
     CHEST DISCOMFORT
     ------------------------------------------------------- */

  {
    id: "chest_discomfort",
    category: "chest",
    phrases: [
      // English
      "I have chest discomfort",
      "I feel discomfort in my chest",
      "my chest feels uncomfortable",
      "I have pressure in my chest",
      "I feel pressure in my chest",
      "there is pressure in my chest",
      "my chest feels heavy",
      "I have heaviness in my chest",
      "my chest feels tight",
      "I feel tightness in my chest",
      "there is tightness in my chest",
      "there is discomfort in my chest",
      "my chest feels sore",
      "I have a sore feeling in my chest",
      "my chest does not feel normal",

      // Tagalog
      "may discomfort sa dibdib ko",
      "may hindi komportable sa dibdib ko",
      "hindi komportable ang dibdib ko",
      "may bigat sa dibdib ko",
      "mabigat ang dibdib ko",
      "may presyon sa dibdib ko",
      "parang may pressure sa dibdib ko",
      "naninikip ang dibdib ko",
      "may paninikip sa dibdib ko",
      "masakit nang kaunti ang dibdib ko",
      "may kakaibang pakiramdam sa dibdib ko",

      // Cebuano / Bisaya
      "naay discomfort sa akong dughan",
      "dili komportable akong dughan",
      "dili komportable ang akong dughan",
      "mabug-at akong dughan",
      "naay kabug-at sa akong dughan",
      "naay pressure sa akong dughan",
      "murag naay pressure sa akong dughan",
      "gipis ang akong dughan",
      "murag gipis akong dughan",
      "naay panikip sa akong dughan",
      "naay dili maayong pagbati sa akong dughan",
      "masakit akong chest",
    ],
  },

  /* -------------------------------------------------------
     FEVER
     ------------------------------------------------------- */

  {
    id: "fever",
    category: "fever",
    phrases: [
      // English
      "I have a fever",
      "I have fever",
      "I am feverish",
      "I feel feverish",
      "my temperature is elevated",
      "I feel hot because of fever",
      "I am running a fever",
      "I think I have a fever",

      // Tagalog
      "may lagnat ako",
      "nilalagnat ako",
      "may mataas akong temperatura",
      "mainit ang katawan ko",
      "parang nilalagnat ako",
      "mataas ang temperatura ko",
      "may temperatura ako",

      // Cebuano / Bisaya
      "naa koy hilanat",
      "gihilantan ko",
      "hilantan ko",
      "init akong lawas",
      "murag gihilantan ko",
      "taas akong temperatura",
      "naa koy taas nga temperatura",
    ],
  },

  {
    id: "high_fever",
    category: "fever",
    phrases: [
      // English
      "I have a high fever",
      "I have high fever",
      "my fever is high",
  
    
      "my temperature is above 39 degrees",
      "my temperature is 39 degrees",

      // Tagalog
      "mataas ang lagnat ko",
   
      "39 degrees ang temperatura ko",
      "lampas 39 degrees ang temperatura ko",
      "mataas na lagnat",

      // Cebuano / Bisaya
      "taas akong hilanat",
      
      "39 degrees akong temperatura",
      "sobra 39 degrees akong temperatura",
      "taas nga hilanat",
    ],
  },

  {
    id: "mild_fever",
    category: "fever",
    phrases: [
      // English
      "I have a mild fever",
      "I have a low grade fever",
      "I have a low-grade fever",
      "my fever is mild",
      "the fever is mild",
      "my temperature is slightly elevated",
      "I have a slight fever",
      "I have a small fever",
      "I have a low fever",
      "my temperature is mildly elevated",

      // Tagalog
      "mababa ang lagnat ko",
      "banayad ang lagnat ko",
      "kaunti lang ang lagnat ko",
      "bahagya lang ang lagnat ko",
      "mababa lang ang temperatura ko",
      "bahagyang mataas ang temperatura ko",
      "konti lang ang lagnat ko",
      "medyo hilanat",
      "medyo hilanat lang ko",

      // Cebuano / Bisaya
      "ubos ra akong hilanat",
      "mubo ra akong hilanat",
      "gamay ra akong hilanat",
      "hinay ra akong hilanat",
      "banayad ra akong hilanat",
      "gamay ra ang akong temperatura",
      "gamay ra nga hilanat",
    ],
  },

  /* -------------------------------------------------------
     SYSTEMIC SYMPTOMS
     ------------------------------------------------------- */

  {
    id: "night_sweats",
    category: "systemic",
    phrases: [
      // English
      "night sweats",
      "I have night sweats",
      "I sweat at night",
      "I sweat a lot at night",
      "I sweat a lot while sleeping",
      "I sweat a lot during sleep",
      "I sweat while sleeping",
      "I get sweaty while sleeping",
      "I wake up sweating",
      "I wake up covered in sweat",
      "I get sweaty during the night",
      "I have excessive sweating at night",
      "sweating while sleeping",

      // Tagalog
      "pinagpapawisan ako sa gabi",
      "pinapawisan ako sa gabi",
      "malakas akong pagpawisan sa gabi",
      "sobrang pawis ko sa gabi",
      "nagpapawis ako habang natutulog",
      "nagigising akong pawis na pawis",
      "pinagpapawisan ako habang natutulog",

      // Cebuano / Bisaya
      "magpawis ko sa gabii",
      "pinaningot ko sa gabii",
      "daghan kog singot sa gabii",
      "sobra akong singot sa gabii",
      "singot ko pirmi sa gabii",
      "pirmi ko singot sa gabii",
      "magningot ko samtang natulog",
      "mata ko nga singot kaayo",
      "pinaningot ko samtang natulog",
    ],
  },

  {
    id: "weight_loss",
    category: "systemic",
    phrases: [
      // English
      "I am losing weight",
      "I have lost weight",
      "I am losing weight without trying",
      "I have unexplained weight loss",
      "I lost weight without trying",
      "my weight is going down",
      "I keep losing weight",
      "I have been losing weight recently",

      // Tagalog
      "pumapayat ako",
      "pumayat ako",
      "bigla akong pumapayat",
      "pumapayat ako kahit hindi nagdidiyeta",
      "pumayat ako nang hindi sinasadya",
      "hindi ko sinasadyang pumayat",
      "bumababa ang timbang ko",
      "patuloy na bumababa ang timbang ko",

      // Cebuano / Bisaya
      "naniwang ko",
      "niwang ko",
      "naniwang ko bisan wala ko nagdiyeta",
      "niwang ko nga wala tuyoa",
      "wala tuyoa nga pagniwang",
      "nibanan akong timbang",
      "nagpadayon og ubos akong timbang",
      "naniwang ko karon bag-o lang",
    ],
  },

  {
    id: "fatigue",
    category: "systemic",
    phrases: [
      // English
      "I feel tired",
      "I am tired",
      "I feel very tired",
      "I am very tired",
      "I feel exhausted",
      "I am exhausted",
      "I have fatigue",
      "I feel fatigued",
      "I have no energy",
      "I have low energy",
      "I feel drained",
      "I feel worn out",
      "I get tired easily",
      "I am easily tired",
      "I have been feeling tired lately",

      // Tagalog
      "pagod ako",
      "nakakapagod",
      "sobrang pagod ako",
      "lagi akong pagod",
      "palagi akong pagod",
      "pakiramdam ko pagod ako",
      "wala akong enerhiya",
      "kulang ako sa enerhiya",
      "parang ubos ang lakas ko",
      "madali akong mapagod",
      "mabilis akong mapagod",
      "nakakaramdam ako ng pagod",

      // Cebuano / Bisaya
      "kapoy ko",
      "kapoy kaayo ko",
      "kapoy kaayo",
      "permi ko kapoy",
      "kanunay ko kapoy",
      "wala koy kusog",
      "kulang akong kusog",
      "murag nahurot akong kusog",
      "dali ko kapuyon",
      "sayon ra ko kapuyon",
      "gikapoy ko",
    ],
  },

  {
    id: "loss_of_appetite",
    category: "systemic",
    phrases: [
      // English
      "I have no appetite",
      "I have lost my appetite",
      "I have a loss of appetite",
      "I do not feel hungry",
      "I don't feel hungry",
      "I am not hungry",
      "I have little appetite",
      "I do not want to eat",
      "I don't want to eat",
      "I have been eating less",
      "my appetite is poor",
      "poor appetite",
      "not much appetite",
      "my appetite is low",

      // Tagalog
      "wala akong gana kumain",
      "nawalan ako ng gana kumain",
      "walang gana akong kumain",
      "hindi ako nagugutom",
      "hindi ako nakakaramdam ng gutom",
      "ayaw kong kumain",
      "kaunti lang ang kinakain ko",
      "kumokonti ang kinakain ko",

      // Cebuano / Bisaya
      "wala koy gana mokaon",
      "nawad-an ko og gana mokaon",
      "walay gana ko mokaon",
      "dili ko gutom",
      "dili ko mobati og kagutom",
      "dili ko ganahan mokaon",
      "gamay ra akong kan-on",
      "nagkagamay akong kaon",
    ],
  },

  {
    id: "body_aches",
    category: "systemic",
    phrases: [
      // English
      "I have body aches",
      "my body aches",
      "my whole body aches",
      "I have muscle aches",
      "my muscles hurt",
      "I have body pain",
      "my body feels sore",
      "I feel achy all over",
      "my whole body hurts",
      "I have aches all over my body",

      // Tagalog
      "masakit ang katawan ko",
      "sumasakit ang katawan ko",
      "masakit ang buong katawan ko",
      "masakit ang mga kalamnan ko",
      "masakit ang katawan ko buong buo",
      "nangangawit ang katawan ko",
      "masakit ang mga muscles ko",
      "masakit ang buong katawan",

      // Cebuano / Bisaya
      "sakit akong lawas",
      "nagsakit akong lawas",
      "sakit akong tibuok lawas",
      "sakit akong mga kaunoran",
      "sakit akong mga muscles",
      "nangalisang akong lawas",
      "murag sakit akong tibuok lawas",
      "nagsakit ang akong lawas",
    ],
  },

  {
    id: "headache",
    category: "systemic",
    phrases: [
      // English
      "I have a headache",
      "I have headaches",
      "my head hurts",
      "my head is hurting",
      "I have head pain",
      "my head aches",
      "I feel pain in my head",
      "I have been having headaches",

      // Tagalog
      "masakit ang ulo ko",
      "sumasakit ang ulo ko",
      "may sakit ako sa ulo",
      "masakit ang aking ulo",
      "sakit ng ulo",
      "lagi akong masakit ang ulo",
      "madalas sumakit ang ulo ko",

      // Cebuano / Bisaya
      "sakit akong ulo",
      "nagsakit akong ulo",
      "sakit sa akong ulo",
      "masakit akong ulo",
      "sige kog sakit sa ulo",
      "permi sakit akong ulo",
      "sakit kaayo akong ulo",
    ],
  },

  {
    id: "chills",
    category: "systemic",
    phrases: [
      // English
      "I have chills",
      "I am having chills",
      "I feel chills",
      "I feel cold and shivery",
      "I am shivering",
      "I have shivering",
      "I am shaking from chills",
      "I get chills",

      // Tagalog
      "nilalamig ako",
      "nanginginig ako",
      "may panginginig ako",
      "nanginginig ang katawan ko",
      "giniginaw ako",
      "may ginaw ako",
      "nilalamig at nanginginig ako",
      "nanginginig ako sa ginaw",

      // Cebuano / Bisaya
      "giginaw ko",
      "nangurog ko",
      "nangurog akong lawas",
      "gikurog ko",
      "nangurog tungod sa katugnaw",
      "bugnaw kaayo akong gibati",
      "giginaw ug nangurog ko",
    ],
  },

  /* -------------------------------------------------------
     BEHAVIOR / PEDIATRIC
     ------------------------------------------------------- */

  {
    id: "sleepy_or_irritable",
    category: "behavior",
    phrases: [
      // English
      "I am unusually sleepy",
      "I am very sleepy",
      "I feel unusually sleepy",
      "I am drowsy",
      "I feel drowsy",
      "the baby is sleepy",
      "the baby is unusually sleepy",
      "the baby is drowsy",
      "the baby is irritable",
      "the baby is fussy",
      "the child is unusually sleepy",
      "the child is irritable",
      "the child is fussy",
      "the child is unusually drowsy",

      // Tagalog
      "sobrang antukin ako",
      "inaantok ako nang sobra",
      "antukin ang bata",
      "sobrang antukin ang bata",
      "inaantok nang sobra ang bata",
      "matamlay ang bata",
      "naiirita ang bata",
      "mainisin ang bata",
      "maselan ang bata",
      "iyakin ang bata",
      "hindi mapakali ang bata",

      // Cebuano / Bisaya
      "katulgon kaayo ko",
      "katulgon kaayo ang bata",
      "sige og katulog ang bata",
      "dali ra katulog ang bata",
      "drowsy ang bata",
      "irritable ang bata",
      "masuko-on ang bata",
      "sapoton ang bata",
      "sige og hilak ang bata",
      "dili mahimutang ang bata",
    ],
  },

  /* -------------------------------------------------------
     UPPER RESPIRATORY
     ------------------------------------------------------- */

  {
    id: "sore_throat",
    category: "upper_respiratory",
    phrases: [
      // English
      "I have a sore throat",
      "my throat hurts",
      "my throat is sore",
      "I have throat pain",
      "it hurts when I swallow",
      "my throat hurts when I swallow",
      "I have irritation in my throat",
      "my throat feels irritated",
      "my throat feels scratchy",
      "I have a scratchy throat",

      // Tagalog
      "masakit ang lalamunan ko",
      "sumasakit ang lalamunan ko",
      "may sakit sa lalamunan ko",
      "masakit ang lalamunan",
      "masakit lumunok",
      "sumasakit ang lalamunan kapag lumulunok",
      "naiirita ang lalamunan ko",
      "makati ang lalamunan ko",
      "parang may kati sa lalamunan ko",

      // Cebuano / Bisaya
      "sakit akong tutunlan",
      "nagsakit akong tutunlan",
      "sakit ang akong tutunlan",
      "naay sakit sa akong tutunlan",
      "sakit molunok",
      "masakit kung molunok ko",
      "gikati akong tutunlan",
      "irritated akong tutunlan",
      "murag naay kati sa akong tutunlan",
    ],
  },

  {
    id: "runny_or_stuffy_nose",
    category: "upper_respiratory",
    phrases: [
      // English
      "I have a runny nose",
      "my nose is running",
      "I have a stuffy nose",
      "my nose is stuffy",
      "my nose is blocked",
      "I have a blocked nose",
      "my nose feels blocked",
      "I have nasal congestion",
      "my nose is congested",
      "I cannot breathe through my nose",
      "I have a congested nose",
      "my nose is stuffed up",
      "my nose is stuffed",
      "my nose keeps running",

      // Tagalog
      "may sipon ako",
      "tumutulo ang ilong ko",
      "barado ang ilong ko",
      "may bara sa ilong ko",
      "sipon ang ilong ko",
      "hindi makahinga ang ilong ko",
      "hindi ako makahinga sa ilong",
      "barado ang ilong",

      // Cebuano / Bisaya
      "naa koy sip-on",
      "sige og tulo akong ilong",
      "nagtulo akong ilong",
      "barado akong ilong",
      "barado ang akong ilong",
      "naay bara sa akong ilong",
      "dili ko kaginhawa sa ilong",
      "dili ko makaginhawa pinaagi sa ilong",
    ],
  },

  /* -------------------------------------------------------
     ONSET
     ------------------------------------------------------- */

  {
    id: "sudden_onset",
    category: "onset",
    phrases: [
      // English
      "my symptoms started suddenly",
      "my symptoms started all of a sudden",
      "my symptoms came suddenly",
      "the symptoms started suddenly",
      "I suddenly developed symptoms",
      "I suddenly became sick",
      "I suddenly felt sick",
      "I suddenly started feeling sick",
      "I started feeling sick suddenly",
      "I started feeling sick all of a sudden",
      "it started suddenly",
      "the illness started suddenly",

      // Tagalog
      "biglang nagsimula ang mga sintomas ko",
      "bigla akong nagkaroon ng mga sintomas",
      "bigla akong nagkasakit",
      "bigla akong nakaramdam ng sakit",
      "bigla kong naramdaman ang mga sintomas",
      "bigla ang pagsisimula ng mga sintomas",
      "bigla itong nagsimula",

      // Cebuano / Bisaya
      "kalit nagsugod ang akong mga sintomas",
      "kalit ko nga nakasinati og mga sintomas",
      "kalit ko nga nasakit",
      "kalit ko nga gibati nga sakit",
      "kalit nako gibati ang mga sintomas",
      "kalit ang pagsugod sa mga sintomas",
      "kalit kini nagsugod",
    ],
  },

  /* -------------------------------------------------------
     RECENT COLD OR FLU
     ------------------------------------------------------- */

  {
    id: "recent_cold_or_flu",
    category: "recent_illness",
    phrases: [
      // English
      "I recently had a cold",
      "I recently had the flu",
      "I recently had influenza",
      "I had a cold recently",
      "I had the flu recently",
      "I recently recovered from a cold",
      "I recently recovered from the flu",
      "I am recovering from a cold",
      "I am recovering from the flu",
      "I had a cold before this",
      "I had the flu before this",
      "I was sick with a cold recently",
      "I was sick with the flu recently",

      // Tagalog
      "kakagaling ko lang sa sipon",
      "kakagaling ko lang sa trangkaso",
      "nagkaroon ako ng sipon kamakailan",
      "nagkaroon ako ng trangkaso kamakailan",
      "kamakailan lang akong nagkasipon",
      "kamakailan lang akong nagka trangkaso",
      "kagagaling ko lang sa sipon",
      "kagagaling ko lang sa trangkaso",
      "nagkaroon ako ng trangkaso bago ito",

      // Cebuano / Bisaya
      "bag-o lang ko na sip-on",
      "bag-o lang ko na trangkaso",
      "bag-o lang ko naflu",
      "bag-o lang ko naay sip-on",
      "bag-o lang ko gikan sa sip-on",
      "bag-o lang ko gikan sa trangkaso",
      "bag-o pa ko nakaayo sa sip-on",
      "bag-o pa ko nakaayo sa trangkaso",
      "nagkasip-on ko bag-o lang",
      "nagka trangkaso ko bag-o lang",
    ],
  },
];