// The Risk Log incident form: one fixed form for every client. Choice lists are PCC's built-in incident pick lists.

export const RISK_INCIDENT_TYPES = ['fall', 'skinWound'] as const;
export type RiskIncidentType = typeof RISK_INCIDENT_TYPES[number];

export const RISK_INCIDENT_TYPE_LABELS: Record<RiskIncidentType, string> = { fall: 'Fall', skinWound: 'Skin and wound' };

// A PCC incident report is of a type when its PCC type name has one of these words, in any case.
export const RISK_INCIDENT_LABEL_WORDS: Record<RiskIncidentType, readonly string[]> = {
  fall: ['fall'],
  skinWound: ['skin', 'wound', 'pressure', 'bruise', 'tear'],
};

// Closes every choice list. Its answer carries the typed text, or the PCC wording that matched no choice.
export const RISK_OTHER_CHOICE = 'Other (Describe)';

export interface RiskChoiceAnswer {
  choice: string;
  // Set when choice is RISK_OTHER_CHOICE.
  other?: string;
}

export const RISK_CHOICE_FIELDS = [
  'locationOfIncident', 'relation', 'mentalStatusPrior', 'mentalStatusAfter', 'mobility', 'levelOfConsciousness',
  'physiological', 'environmental', 'situational', 'injury', 'locationOfInjury', 'notifiedWho',
] as const;
export type RiskChoiceField = typeof RISK_CHOICE_FIELDS[number];

export interface RiskChoiceFieldDef {
  label: string;
  // PCC's incident pick list the field follows.
  pickListId: number;
  // Several choices can be picked.
  multiple: boolean;
  choices: readonly string[];
}

const MENTAL_STATUS = ['Oriented to Person', 'Oriented to Place', 'Oriented to Time', 'Oriented to Situation'];

const BODY_SITES = [
  'Top of Scalp', 'Right ear', 'Left ear', 'Face', 'Back of head', 'Right shoulder (front)', 'Left shoulder (front)',
  'Right shoulder (rear)', 'Left shoulder (rear)', 'Right scapula', 'Left scapula', 'Chest', 'Vertebrae (upper-mid)', 'Abdomen',
  'Right antecubital', 'Left antecubital', 'Right elbow', 'Left elbow', 'Right iliac crest (front)', 'Left iliac crest (front)',
  'Right iliac crest (rear)', 'Left iliac crest (rear)', 'Coccyx', 'Groin', 'Right trochanter (hip)', 'Left trochanter (hip)',
  'Right hand (palm)', 'Left hand (palm)', 'Right hand (back)', 'Left hand (back)', 'Right buttock', 'Left buttock',
  'Right thigh (front)', 'Left thigh (front)', 'Right thigh (rear)', 'Left thigh (rear)', 'Right knee (front)', 'Left knee (front)',
  'Right knee (rear)', 'Left knee (rear)', 'Right lower leg (front)', 'Left lower leg (front)', 'Right lower leg (rear)',
  'Left lower leg (rear)', 'Right ankle (inner)', 'Left ankle (inner)', 'Right ankle (outer)', 'Left ankle (outer)', 'Right heel',
  'Left heel', 'Right toe(s)', 'Left toe(s)', 'Sacrum', 'Right gluteal fold', 'Left gluteal fold',
].map((site, index) => `${index + 1}) ${site}`);

// Every list also offers RISK_OTHER_CHOICE as its last choice.
export const RISK_CHOICE_FIELD_DEFS: Record<RiskChoiceField, RiskChoiceFieldDef> = {
  locationOfIncident: {
    label: 'Location of Incident', pickListId: 2, multiple: false,
    choices: [
      "Resident's Room", "Resident's Bathroom", 'Hallway', 'Lounge', 'Dining Room', 'Nursing Station', 'Common Bathroom', 'Activity Room',
      'Shower', 'Auditorium', 'Reception/Lobby', 'Administration/Office', 'Salon/Hairdressers', 'Laundry Room', 'Kitchen',
      'Servery/Kitchenette', 'Outside', 'Unknown',
    ],
  },
  relation: { label: 'Relation', pickListId: 10, multiple: false, choices: ['Staff', 'Resident', 'Relative', 'Guest/Visitor'] },
  mentalStatusPrior: { label: 'Mental Status prior to incident', pickListId: 3, multiple: true, choices: MENTAL_STATUS },
  mentalStatusAfter: { label: 'Mental Status after incident', pickListId: 3, multiple: true, choices: MENTAL_STATUS },
  mobility: {
    label: 'Mobility', pickListId: 4, multiple: false,
    choices: ['Ambulatory without assistance', 'Ambulatory with assistance', 'Wheelchair bound', 'Bedridden'],
  },
  levelOfConsciousness: {
    label: 'Level of Consciousness', pickListId: 5, multiple: false,
    choices: [
      'Alert', 'Lethargic (Drowsy)', 'Stuporus (Responsive only to vigorous stimulation)',
      'Comatose (Un-arousable to verbal or physical stimuli)',
    ],
  },
  physiological: {
    label: 'Physiological', pickListId: 6, multiple: true,
    choices: [
      'Recent Illness', 'Recent change in Cognition', 'Recent change in Medications/New Medications', 'Gait Imbalance', 'Drowsy',
      'Impaired Memory', 'Confused', 'Sedated', 'Incontinent', 'Weakness/Fainted', 'Hypotensive', 'Current UTI',
    ],
  },
  environmental: {
    label: 'Environmental', pickListId: 7, multiple: true,
    choices: ['Poor Lighting', 'Crowding', 'Noise', 'Clutter', 'Wet Floor', 'Rugs/Carpeting', 'Furniture', 'Pets'],
  },
  situational: {
    label: 'Situational', pickListId: 8, multiple: true,
    choices: [
      'Recent Room Change', 'Admitted within Last 72h', 'Dislikes Roommate', 'Large Groups', 'Side Rails Up', 'Restrained',
      'During Transfer', 'Wanderer', 'Active Exit Seeker', 'Using Walker', 'Using Cane', 'Using Wheeled Walker',
      'Ambulating with Assist', 'Ambulating without Assist', 'Improper Footwear',
    ],
  },
  injury: {
    label: 'Injury', pickListId: 9, multiple: false,
    // 'No injury' is ours: PCC's list has none, and Injury is required on the Risk Log form.
    choices: ['No injury', 'Unable to determine', 'Abrasion', 'Bruise', 'Burn', 'Fracture', 'Hematoma', 'Laceration', 'Skin Tear'],
  },
  locationOfInjury: { label: 'Location of Injury', pickListId: 12, multiple: false, choices: BODY_SITES },
  notifiedWho: { label: 'Person/Agency', pickListId: 11, multiple: false, choices: ['Physician', 'Family Member'] },
};

export const RISK_VITAL_KEYS = ['bloodPressure', 'pulse', 'temperature', 'respiration', 'o2', 'pain', 'fingerStick'] as const;
export type RiskVitalKey = typeof RISK_VITAL_KEYS[number];

export const RISK_VITAL_LABELS: Record<RiskVitalKey, string> = {
  bloodPressure: 'Blood pressure', pulse: 'Pulse', temperature: 'Temperature', respiration: 'Respiration', o2: 'O2',
  pain: 'Pain', fingerStick: 'Finger stick',
};

export interface RiskVitalReading {
  key: RiskVitalKey;
  // As shown: "120/80" for blood pressure.
  value: string;
  // When PCC took the reading; absent on a value typed in the Risk Log.
  at?: string;
  // True when a person typed or corrected the value. It is never written to PCC.
  entered: boolean;
}

export interface RiskNotified {
  who: RiskChoiceAnswer;
  // Facility wall clock, ISO without offset.
  at?: string;
}

export type RiskYesNo = 'Yes' | 'No';

// What the nurse fills in besides facility, resident, time and type. A PCC report leaves the non-PCC fields empty.
export interface RiskIncidentEntry {
  reportedAt?: string;
  highSeverity?: boolean;
  locationOfIncident?: RiskChoiceAnswer;
  activity?: string;
  relation?: RiskChoiceAnswer;
  witnessed?: RiskYesNo;
  renderingCare?: RiskYesNo;
  caregiverPrior?: string;
  caregiverAt?: string;
  description?: string;
  mentalStatusPrior?: RiskChoiceAnswer[];
  mentalStatusAfter?: RiskChoiceAnswer[];
  mobility?: RiskChoiceAnswer;
  levelOfConsciousness?: RiskChoiceAnswer;
  physiological?: RiskChoiceAnswer[];
  environmental?: RiskChoiceAnswer[];
  situational?: RiskChoiceAnswer[];
  injury?: RiskChoiceAnswer;
  locationOfInjury?: RiskChoiceAnswer;
  notified?: RiskNotified[];
  vitals?: RiskVitalReading[];
  orthostatic?: boolean;
  firstActions?: string;
}

// The answers a report needs before Submit; a draft may lack them.
export const RISK_REQUIRED_ANSWERS = ['locationOfIncident', 'witnessed', 'description', 'injury'] as const;
export type RiskRequiredAnswer = typeof RISK_REQUIRED_ANSWERS[number];
export const RISK_REQUIRED_ANSWER_LABELS: Record<RiskRequiredAnswer, string> = {
  locationOfIncident: 'Location of Incident', witnessed: 'Witnessed', description: 'Description', injury: 'Injury',
};

// Form answers a follow-up row can depend on.
export const RISK_WHEN_QUESTIONS = ['witnessed'] as const;
export type RiskWhenQuestion = typeof RISK_WHEN_QUESTIONS[number];
