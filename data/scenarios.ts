export type Risk = "Low" | "Moderate" | "High";

export type Scenario = {
  id: string;
  title: string;
  risk: Risk;
  keywords: Array<{ k: string; w: number }>; // keyword + weight
  summary: string;
  steps: string[];
  callNowIf: string[];
};

export const SCENARIOS: Scenario[] = [
  {
    id: "choking_adult",
    title: "Choking (Adult/Child)",
    risk: "High",
    keywords: [
      { k: "choking", w: 5 },
      { k: "can't breathe", w: 5 },
      { k: "cannot breathe", w: 5 },
      { k: "turning blue", w: 4 },
      { k: "blue lips", w: 4 },
      { k: "can't talk", w: 5 },
      { k: "cannot talk", w: 5 },
      { k: "coughing", w: 3 },
      { k: "food stuck", w: 4 },
      { k: "throat blocked", w: 4 },
    ],
    summary: "Help remove the blockage so the person can breathe.",
    steps: [
      "Ask: 'Are you choking?' If they can cough/speak, encourage strong coughing.",
      "If they cannot breathe/speak/cough effectively: call emergency services.",
      "Give 5 firm back blows between the shoulder blades.",
      "If not relieved: give 5 abdominal thrusts (Heimlich) for adults/children.",
      "Repeat cycles of 5 back blows + 5 thrusts until it clears or help arrives.",
      "If the person becomes unresponsive: start CPR and follow emergency dispatcher instructions.",
    ],
    callNowIf: [
      "The person cannot breathe, speak, or cough effectively",
      "They turn blue or lose consciousness",
      "Choking does not resolve quickly",
    ],
  },

  {
    id: "choking_infant",
    title: "Choking (Infant under 1 year)",
    risk: "High",
    keywords: [
      { k: "baby choking", w: 6 },
      { k: "infant choking", w: 6 },
      { k: "can't breathe", w: 5 },
      { k: "cannot breathe", w: 5 },
      { k: "blue", w: 4 },
      { k: "silent cough", w: 4 },
      { k: "no sound", w: 4 },
    ],
    summary: "Use back blows and chest thrusts (NOT abdominal thrusts) for infants.",
    steps: [
      "Call emergency services if severe (no effective cough/cry/breathing).",
      "Place the infant face-down along your forearm, support head and neck.",
      "Give 5 back blows between the shoulder blades.",
      "Turn infant face-up, give 5 chest thrusts (two fingers on the center of chest).",
      "Repeat 5 back blows + 5 chest thrusts until relief or help arrives.",
      "If unresponsive: start CPR and follow dispatcher instructions.",
    ],
    callNowIf: [
      "Infant has no effective breathing/cry/cough",
      "Turns blue or becomes unresponsive",
    ],
  },

  {
    id: "severe_bleeding",
    title: "Severe Bleeding (External)",
    risk: "High",
    keywords: [
      { k: "bleeding", w: 4 },
      { k: "severe bleeding", w: 6 },
      { k: "blood", w: 3 },
      { k: "won't stop", w: 4 },
      { k: "soaking", w: 4 },
      { k: "spurting", w: 6 },
      { k: "cut", w: 2 },
      { k: "wound", w: 3 },
    ],
    summary: "Control bleeding fast with direct pressure.",
    steps: [
      "Call emergency services for heavy/uncontrolled bleeding.",
      "Apply direct pressure with a clean cloth or bandage.",
      "If cloth soaks through, add more layers—do not remove the first layer.",
      "If possible, keep the injured area raised (only if it doesn’t cause more pain).",
      "Use a pressure bandage if available.",
      "Monitor for shock: pale/clammy skin, confusion, weakness. Keep them warm and still.",
    ],
    callNowIf: [
      "Bleeding is heavy, spurting, or doesn’t stop with pressure",
      "Signs of shock appear",
      "Wound is deep or caused by serious injury",
    ],
  },

  {
    id: "burns",
    title: "Burns (Thermal)",
    risk: "Moderate",
    keywords: [
      { k: "burn", w: 5 },
      { k: "burned", w: 5 },
      { k: "hot water", w: 3 },
      { k: "scald", w: 4 },
      { k: "blister", w: 3 },
      { k: "fire", w: 3 },
    ],
    summary: "Cool the burn and protect the area.",
    steps: [
      "Cool the burn with cool running water for 20 minutes (as soon as possible).",
      "Remove rings/jewelry/tight items before swelling (do NOT remove stuck clothing).",
      "Cover with a clean non-stick dressing or cling film (plastic wrap).",
      "Do NOT pop blisters. Do NOT apply ice, toothpaste, oils, or creams on serious burns.",
      "Pain relief if appropriate (follow local guidance).",
    ],
    callNowIf: [
      "Burn is large, deep, or on face/hands/genitals/major joints",
      "Chemical/electrical burns",
      "Breathing issues or smoke inhalation",
      "Infant/elderly with significant burns",
    ],
  },

  {
    id: "stroke",
    title: "Stroke (FAST)",
    risk: "High",
    keywords: [
      { k: "stroke", w: 6 },
      { k: "face droop", w: 6 },
      { k: "arm weakness", w: 6 },
      { k: "slurred speech", w: 6 },
      { k: "one side", w: 5 },
      { k: "confusion", w: 3 },
      { k: "sudden", w: 3 },
    ],
    summary: "Act fast—time is critical.",
    steps: [
      "Use FAST: Face drooping? Arm weakness? Speech trouble? Time to call emergency now.",
      "Call emergency services immediately.",
      "Keep the person safe, seated or lying comfortably with head slightly raised.",
      "Do not give food/drink/medication unless instructed by professionals.",
      "Note the time symptoms started (important for treatment).",
    ],
    callNowIf: ["Any FAST sign is present", "Sudden severe headache, vision loss, or collapse"],
  },

  {
    id: "seizure",
    title: "Seizure",
    risk: "Moderate",
    keywords: [
      { k: "seizure", w: 6 },
      { k: "convulsion", w: 6 },
      { k: "shaking", w: 4 },
      { k: "fit", w: 4 },
      { k: "epilepsy", w: 4 },
    ],
    summary: "Protect from injury—don’t restrain.",
    steps: [
      "Protect their head and remove nearby hazards.",
      "Do NOT restrain them and do NOT put anything in their mouth.",
      "Time the seizure if possible.",
      "When the shaking stops, place them in the recovery position if breathing normally.",
      "Stay with them until fully recovered and reassure them.",
    ],
    callNowIf: [
      "Seizure lasts longer than 5 minutes",
      "Repeated seizures without recovery",
      "Breathing problems after seizure",
      "First-time seizure, injury, pregnancy, diabetes, or water-related incident",
    ],
  },

  {
    id: "chest_pain",
    title: "Chest Pain (Possible Heart Attack)",
    risk: "High",
    keywords: [
      { k: "chest pain", w: 6 },
      { k: "heart attack", w: 6 },
      { k: "pressure", w: 4 },
      { k: "tightness", w: 4 },
      { k: "left arm", w: 4 },
      { k: "jaw pain", w: 4 },
      { k: "shortness of breath", w: 4 },
      { k: "sweating", w: 3 },
    ],
    summary: "Call emergency—keep them calm and still.",
    steps: [
      "Call emergency services immediately.",
      "Help them rest in a comfortable position (often seated, leaning slightly forward).",
      "Loosen tight clothing and keep them calm.",
      "If they become unresponsive and not breathing normally: start CPR.",
    ],
    callNowIf: ["Any suspected heart attack symptoms", "Collapse or abnormal breathing"],
  },

  {
    id: "anaphylaxis",
    title: "Anaphylaxis (Severe Allergic Reaction)",
    risk: "High",
    keywords: [
      { k: "anaphylaxis", w: 7 },
      { k: "allergic reaction", w: 4 },
      { k: "swelling", w: 4 },
      { k: "throat swelling", w: 6 },
      { k: "hives", w: 3 },
      { k: "wheezing", w: 5 },
      { k: "epipen", w: 6 },
    ],
    summary: "Use epinephrine if available and call emergency.",
    steps: [
      "Call emergency services immediately.",
      "If they have an epinephrine auto-injector, help them use it right away.",
      "Keep them lying down; if breathing is difficult, allow them to sit up slightly.",
      "Monitor breathing and be ready to start CPR if they become unresponsive.",
    ],
    callNowIf: ["Breathing difficulty, throat swelling, fainting, or widespread hives after exposure"],
  },

  {
    id: "breathing_asthma",
    title: "Breathing Difficulty / Asthma Attack",
    risk: "High",
    keywords: [
      { k: "asthma", w: 6 },
      { k: "inhaler", w: 5 },
      { k: "wheezing", w: 4 },
      { k: "can't breathe", w: 5 },
      { k: "shortness of breath", w: 5 },
      { k: "tight chest", w: 4 },
    ],
    summary: "Help with inhaler and monitor closely.",
    steps: [
      "Help them sit upright and stay calm.",
      "Assist with their reliever inhaler (follow their action plan if they have one).",
      "Encourage slow, steady breathing.",
      "If not improving quickly or worsening: call emergency services.",
    ],
    callNowIf: [
      "Severe breathing difficulty, blue lips, exhaustion, or no improvement",
      "They don’t have their inhaler or can’t use it",
    ],
  },

  {
    id: "fainting",
    title: "Fainting",
    risk: "Moderate",
    keywords: [
      { k: "faint", w: 6 },
      { k: "fainted", w: 6 },
      { k: "passed out", w: 6 },
      { k: "dizzy", w: 3 },
      { k: "lightheaded", w: 3 },
      { k: "collapsed", w: 4 },
    ],
    summary: "Check breathing and help blood flow to the brain.",
    steps: [
      "Check responsiveness and breathing.",
      "If breathing normally: lay them on their back and raise legs ~30 cm (12 inches).",
      "Loosen tight clothing and ensure fresh air.",
      "When they wake: keep them lying/sitting until fully recovered; offer water only if fully alert.",
    ],
    callNowIf: [
      "They are unresponsive for more than a short time",
      "Abnormal breathing, chest pain, seizure-like activity, injury from fall, or repeated fainting",
    ],
  },
];