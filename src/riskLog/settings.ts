import { RiskWhenQuestion } from './form';

// What a region saves in Risk Log Settings, and the statuses the screens share with the server.

export const RISK_PROOF_KINDS = ['assessment', 'carePlan', 'progressNote', 'order', 'vital', 'score', 'formField', 'person'] as const;
export type RiskProofKind = typeof RISK_PROOF_KINDS[number];

export const RISK_FORM_PROOF_FIELDS = ['physicianNotified', 'representativeNotified'] as const;
export type RiskFormProofField = typeof RISK_FORM_PROOF_FIELDS[number];

// names: PCC catalog names, any of them counts. words: wording to find in the PCC text.
export type RiskProof =
  | { kind: 'assessment' | 'progressNote' | 'vital' | 'score'; names: string[] }
  | { kind: 'carePlan' | 'order'; words: string[] }
  | { kind: 'formField'; field: RiskFormProofField }
  | { kind: 'person' };

export interface RiskFollowUpRow {
  // Kept when the row is edited or moved, so its lines and flags stay tied to it.
  rowId: string;
  label: string;
  proof: RiskProof;
  // Time allowed after the incident or the admission.
  hours: number;
  // The row applies only when the form answer is one of these.
  when?: { question: RiskWhenQuestion; answers: string[] };
}

// One answer of a PCC assessment: the question key and the answer values that count.
export interface RiskFormAnswer {
  question: string;
  answers: string[];
}

// The PCC assessment that records one incident of the type, by template name.
export interface RiskPccFormSource {
  enabled: boolean;
  names: string[];
}

// The fall's PCC assessment, and which of its answers mean what.
export interface RiskFallForm extends RiskPccFormSource {
  unwitnessed?: RiskFormAnswer;
  headInjury?: RiskFormAnswer;
  hospitalTransfer?: RiskFormAnswer;
}

export interface RiskFallSignals {
  // Wording of the care plan items that close a falls signal.
  carePlanWords: string[];
  fallRiskScore: { enabled: boolean; scoreName: string; threshold: number };
  // Medication classes (PCC drug library classes) that count as high-risk.
  highRiskMedication: { enabled: boolean; medicationClasses: string[] };
  bims: { enabled: boolean; threshold: number };
}

export interface RiskSkinWoundSignals {
  // Wording of the care plan items that close a skin signal.
  carePlanWords: string[];
  // The PCC assessment of the skin check, by template name.
  skinCheckForm: string[];
  pressureInjury: { enabled: boolean; form: string[]; stage?: RiskFormAnswer; treatmentOrderWords: string[] };
  braden: { enabled: boolean; scoreName: string; threshold: number; drop: number };
  skinCheckNewFinding: { enabled: boolean; answer?: RiskFormAnswer };
  skinCheckCarePlanNotReviewed: { enabled: boolean; answer?: RiskFormAnswer };
  weightLoss: { enabled: boolean; vitalNames: string[]; percent: number; days: number; carePlanWords: string[] };
  albumin: { enabled: boolean; below: number };
  weeklySkinCheckOverdue: { enabled: boolean; days: number };
}

// Where a type's incidents come from besides the Risk Log form, each one on or off.
export interface RiskIncidentSources<Form extends RiskPccFormSource = RiskPccFormSource> {
  // PCC incident reports whose PCC type name has one of the type's words (RISK_INCIDENT_LABEL_WORDS).
  pccIncident: { enabled: boolean };
  pccForm: Form;
}

export interface RiskFallSettings {
  sources: RiskIncidentSources<RiskFallForm>;
  followUps: RiskFollowUpRow[];
  signals: RiskFallSignals;
}

export interface RiskSkinWoundSettings {
  sources: RiskIncidentSources;
  followUps: RiskFollowUpRow[];
  signals: RiskSkinWoundSignals;
}

export interface RiskAdmissionSettings {
  followUps: RiskFollowUpRow[];
}

export interface RiskLogSettings {
  types: { fall: RiskFallSettings; skinWound: RiskSkinWoundSettings };
  admission: RiskAdmissionSettings;
  // Hours a risk signal flag is given before it is due.
  signalDueHours: number;
}

export const RISK_FLAG_STATUSES = [
  'new', 'open', 'waitingForPcc', 'overdue', 'waitingForApproval', 'reopened',
  'closedEvidence', 'closedAddressed', 'closedWithdrawn', 'closedNotApplicable',
] as const;
export type RiskFlagStatus = typeof RISK_FLAG_STATUSES[number];

export const RISK_FLAG_DISPOSITIONS = ['accept', 'addressed', 'notApplicable', 'escalate'] as const;
export type RiskFlagDisposition = typeof RISK_FLAG_DISPOSITIONS[number];

export type RiskFlagKind = 'followUp' | 'signal';
export type RiskLevel = 'high' | 'medium';

export const RISK_SIGNAL_RULES = [
  'highSeverityFall', 'fallRiskScore', 'highRiskMedication', 'bims',
  'pressureInjury', 'braden', 'skinCheckNewFinding', 'skinCheckCarePlanNotReviewed', 'weightLoss', 'albumin',
  'weeklySkinCheckOverdue',
] as const;
export type RiskSignalRule = typeof RISK_SIGNAL_RULES[number];

export type RiskFollowUpLineStatus = 'found' | 'missing' | 'notYetDue' | 'confirmed' | 'notApplicable';

// A PCC record waits as `pending` until a person validates it (`submitted`) or says it is not an incident (`dismissed`).
export type RiskIncidentStatus = 'draft' | 'pending' | 'submitted' | 'closed' | 'withdrawn' | 'dismissed';
export type RiskIncidentSourceKind = 'entry' | 'pccIncident' | 'pccForm';
