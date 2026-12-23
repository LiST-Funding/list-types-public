// Shared types for the report builder.
// Consumed by both WorkflowServer (Mongoose model) and Workflow-Front (form +
// wire adapters). Keep this file framework-agnostic — no mongoose, no Angular.
//
// Each side keeps a thin local layer:
//   - Server: Mongoose schemas + a `CustomAssessmentReport` shell with `Date`
//     timestamps.
//   - Frontend: `PatientFilterForm` + wire adapters + UI-only lookup types,
//     and a `CustomAssessmentReport` shell with `string` (JSON) timestamps.

// ---------------------------------------------------------------------------
// General
// ---------------------------------------------------------------------------

export const FILTER_OPERATORS = ['and', 'or'] as const;
export type FilterOperator = typeof FILTER_OPERATORS[number];

export const FILTER_TYPES = ['census', 'bedHold', 'medicationCategory', 'order', 'diagnosis', 'payer', 'pdpm', 'carePlan', 'assessment', 'assessmentResponse', 'advancedDirective', 'progressNote', 'vitals', 'labResult'] as const;
export type FilterType = typeof FILTER_TYPES[number];

export const MONITORING_CHECK_TYPES = ['order', 'medication', 'diagnosis', 'payer', 'pdpm', 'carePlan', 'assessment', 'assessmentResponse', 'advancedDirective', 'progressNote', 'vitals', 'labResult'] as const;
export type MonitoringCheckType = typeof MONITORING_CHECK_TYPES[number];

// Patient columns a report can show or hide, in table order. No saved choice means the default; an empty list means none.
export const PATIENT_COLUMNS = ['room', 'age', 'dob', 'gender'] as const;
export type PatientColumn = typeof PATIENT_COLUMNS[number];
export const DEFAULT_PATIENT_COLUMNS: PatientColumn[] = ['room'];

// Time window: only rows whose start date falls inside it count. Absent means no limit,
// i.e. the mirror's own window. Every filter and check carries one; census ignores it.
export const LOOKBACK_UNITS = ['day', 'week', 'month'] as const;
export type LookbackUnit = typeof LOOKBACK_UNITS[number];
// Caps `value` per unit, so the longest window any unit can express is one year.
export const LOOKBACK_MAX_BY_UNIT: Record<LookbackUnit, number> = { day: 365, week: 52, month: 12 };

export interface Lookback {
  value: number; // whole number of `unit`s, at least 1
  unit: LookbackUnit;
}

interface PatientFilterBase {
  id: string;
  lookback?: Lookback;
}

interface MonitoringCheckBase {
  id: string;
  label: string;
  lookback?: Lookback;
}

// ---------------------------------------------------------------------------
// Census
// ---------------------------------------------------------------------------

export interface CensusFilter extends PatientFilterBase {
  type: 'census';
}

// ---------------------------------------------------------------------------
// Bed hold
// ---------------------------------------------------------------------------

// On hold = what the bed board shows today (Hold-Paid or Hold-Unpaid). 'all' keeps everyone,
// 'holdOnly' keeps only patients on hold, 'notOnHold' leaves them out.
export const BED_HOLD_MODES = ['all', 'holdOnly', 'notOnHold'] as const;
export type BedHoldMode = typeof BED_HOLD_MODES[number];

// Alone it applies to every patient in census; the editor shows it as the bed hold switch, not as a condition.
export interface BedHoldFilter extends PatientFilterBase {
  type: 'bedHold';
  mode: BedHoldMode;
}

// ---------------------------------------------------------------------------
// Medication category
// ---------------------------------------------------------------------------

// One row: a category, optionally narrowed to one medication. `medication` must equal an
// order's whole drug or generic name in that category (case and spacing ignored); never a partial match.
export interface MedicationEntry {
  category: string;
  medication?: string;
}

// Keeps matched orders by their PRN ("as needed") schedules. Absent reads as 'all'.
// An order with both a PRN and a non-PRN schedule passes 'prnOnly' and 'notPrn'.
export const MEDICATION_PRN_MODES = ['all', 'prnOnly', 'notPrn'] as const;
export type MedicationPrnMode = typeof MEDICATION_PRN_MODES[number];

// A filter without `entries` (every filter saved before them) reads as one row per
// category with no medication. With `entries`, `categories` is empty. Rows combine with OR.
export interface MedicationCategoryFilter extends PatientFilterBase {
  type: 'medicationCategory';
  categories: string[];
  entries?: MedicationEntry[];
  prnMode?: MedicationPrnMode;
}

export interface MedicationMonitoringCheck extends MonitoringCheckBase {
  type: 'medication';
  entries: MedicationEntry[];
  prnMode?: MedicationPrnMode;
}

// ---------------------------------------------------------------------------
// Order
// ---------------------------------------------------------------------------

// Which order text a condition's entries are matched against.
export const ORDER_SEARCH_FIELDS = ['description', 'directions', 'diet'] as const;
export type OrderSearchField = typeof ORDER_SEARCH_FIELDS[number];

// One row of an order block. Without `templateId`, `text` is matched (quoted = contains the phrase, unquoted = contains
// all the words). With `templateId` (description only), orders made from that PCC template (`std_order_id`) match; `text` is only its name.
export interface OrderCondition {
  searchIn: OrderSearchField;
  text: string;
  templateId?: number;
}

// A block without `conditions` (every block saved before them) reads as `description` rows
// over `descriptions`. With `conditions`, `descriptions` is empty. Rows combine with OR.
export interface OrderFilter extends PatientFilterBase {
  type: 'order';
  descriptions: string[];
  conditions?: OrderCondition[];
}

export interface OrderMonitoringCheck extends MonitoringCheckBase {
  type: 'order';
  descriptions: string[];
  conditions?: OrderCondition[];
}

// ---------------------------------------------------------------------------
// Diagnosis
// ---------------------------------------------------------------------------

export interface DiagnosisFilter extends PatientFilterBase {
  type: 'diagnosis';
  icdCodes: string[];
}

export interface DiagnosisMonitoringCheck extends MonitoringCheckBase {
  type: 'diagnosis';
  icdCodes?: string[];
}

// ---------------------------------------------------------------------------
// Payer
// ---------------------------------------------------------------------------

export const PAYER_RANKS = ['primary', 'secondary'] as const;
export type PayerRank = typeof PAYER_RANKS[number];

export const PAYER_CHECK_MODES = ['type', 'name'] as const;
export type PayerCheckMode = typeof PAYER_CHECK_MODES[number];

export interface PayerEntry {
  rank: PayerRank;
  payerType: string;
  payerId?: number;
}

export interface PayerFilter extends PatientFilterBase {
  type: 'payer';
  entries: PayerEntry[];
}

export interface PayerMonitoringCheck extends MonitoringCheckBase {
  type: 'payer';
  mode: PayerCheckMode;
  entries?: PayerEntry[];
}

// ---------------------------------------------------------------------------
// Advanced directive
// ---------------------------------------------------------------------------

// The keys dr_sync writes to `dr_pho_phys_order.snf_normalized_directives`, in picker order.
// 'CONFORT_ONLY' is the stored spelling.
export const ADVANCED_DIRECTIVES = [
  'FULL_CODE', 'CPR', 'DNR', 'INTUBATE', 'DNI', 'DNV', 'DNH', 'HOSPICE', 'CONFORT_ONLY',
  'NURSE_MAY_PRONOUNCE', 'HCP', 'TRANSFER_ACUTE_ONLY', 'NO_TRANSFER', 'NO_ARTIFICIAL_NUTRITION',
  'NO_ARTIFICIAL_HYDRATION', 'NO_NON_INVASIVE_VENTILATION', 'NO_DIALYSIS', 'NO_BLOOD_TRANSFUSION',
] as const;
export type AdvancedDirective = typeof ADVANCED_DIRECTIVES[number];

export const ADVANCED_DIRECTIVE_LABELS: Record<AdvancedDirective, string> = {
  FULL_CODE: 'Full Code',
  CPR: 'CPR',
  DNR: 'DNR',
  INTUBATE: 'Intubate',
  DNI: 'DNI',
  DNV: 'DNV',
  DNH: 'DNH',
  HOSPICE: 'Hospice',
  CONFORT_ONLY: 'Comfort Measures Only',
  NURSE_MAY_PRONOUNCE: 'Nurse May Pronounce',
  HCP: 'Health Care Proxy',
  TRANSFER_ACUTE_ONLY: 'Transfer Acute Only',
  NO_TRANSFER: 'No Transfer',
  NO_ARTIFICIAL_NUTRITION: 'No Artificial Nutrition',
  NO_ARTIFICIAL_HYDRATION: 'No Artificial Hydration',
  NO_NON_INVASIVE_VENTILATION: 'No Non-Invasive Ventilation',
  NO_DIALYSIS: 'No Dialysis',
  NO_BLOOD_TRANSFUSION: 'No Blood Transfusion',
};

export interface AdvancedDirectiveEntry {
  directive: AdvancedDirective;
}

// A patient matches when an active order carries any row's directive. `operator` joins the rows:
// absent reads as 'or', and only 'or' is built ('and' is reserved).
export interface AdvancedDirectiveFilter extends PatientFilterBase {
  type: 'advancedDirective';
  entries: AdvancedDirectiveEntry[];
  operator?: FilterOperator;
}

// No entries: the cell shows the patient's directives without color. `operator` as on the filter.
export interface AdvancedDirectiveMonitoringCheck extends MonitoringCheckBase {
  type: 'advancedDirective';
  entries?: AdvancedDirectiveEntry[];
  operator?: FilterOperator;
}

// ---------------------------------------------------------------------------
// PDPM
// ---------------------------------------------------------------------------

export const PDPM_CATEGORIES = ['pt/ot', 'slp', 'nta', 'nursing', 'hipps'] as const;
export type PdpmCategory = typeof PDPM_CATEGORIES[number];

export const PDPM_CATEGORY_LABELS: Record<PdpmCategory, string> = {
  'pt/ot': 'PT/OT',
  'slp': 'SLP',
  'nta': 'NTA',
  'nursing': 'Nursing',
  'hipps': 'HIPPS',
};

export interface PdpmEntry {
  category: PdpmCategory;
  group: string;
}

export interface PdpmFilter extends PatientFilterBase {
  type: 'pdpm';
  entries: PdpmEntry[];
}

export interface PdpmMonitoringCheck extends MonitoringCheckBase {
  type: 'pdpm';
  category: PdpmCategory;
  entries?: PdpmEntry[];
}

// ---------------------------------------------------------------------------
// Care plan
// ---------------------------------------------------------------------------

export const CARE_PLAN_LEVELS = ['need', 'goal', 'intervention'] as const;
export type CarePlanLevel = typeof CARE_PLAN_LEVELS[number];

// One row of a care plan block: which level to search and the free-text entries to match.
export interface CarePlanCondition {
  level: CarePlanLevel;
  descriptions: string[];
}

// A block without `conditions` (every block saved before levels existed) reads as one
// `need` row over `descriptions`. With `conditions`, `descriptions` is empty.
export interface CarePlanFilter extends PatientFilterBase {
  type: 'carePlan';
  descriptions: string[];
  conditions?: CarePlanCondition[];
  operator?: FilterOperator; // defaults to 'or'
}

export interface CarePlanMonitoringCheck extends MonitoringCheckBase {
  type: 'carePlan';
  descriptions?: string[];
  conditions?: CarePlanCondition[];
  operator?: FilterOperator; // defaults to 'or'
}

// ---------------------------------------------------------------------------
// Progress note
// ---------------------------------------------------------------------------

export interface ProgressNoteEntry {
  noteType: string; // PCC note type name, matched trimmed and case-insensitive
}

// Patients with a completed note of any entry's type in the lookback (required). With `words`, only notes
// whose text holds them (quoted = the phrase, unquoted = all the words, as in descriptions).
export interface ProgressNoteFilter extends PatientFilterBase {
  type: 'progressNote';
  entries: ProgressNoteEntry[];
  words?: string;
}

// The same notes as the filter, read per patient for the cell.
export interface ProgressNoteMonitoringCheck extends MonitoringCheckBase {
  type: 'progressNote';
  entries: ProgressNoteEntry[];
  words?: string;
}

// ---------------------------------------------------------------------------
// Value rules (vitals and lab results)
// ---------------------------------------------------------------------------

export const VALUE_RULE_OPERATORS = ['gt', 'gte', 'lt', 'lte', 'eq', 'between', 'outside'] as const;
export type ValueRuleOperator = typeof VALUE_RULE_OPERATORS[number];

// A limit on the newest value. between / outside take `value` to `value2`, both ends inclusive.
export interface ValueRule {
  operator: ValueRuleOperator;
  value: number;
  value2?: number;
}

// ---------------------------------------------------------------------------
// Vitals
// ---------------------------------------------------------------------------

export const BP_PARTS = ['systolic', 'diastolic'] as const;
export type BpPart = typeof BP_PARTS[number];

// Blood pressure holds two numbers; `bpPart` picks the one the rule compares. Other vital types ignore it.
export interface VitalValueRule extends ValueRule {
  bpPart?: BpPart;
}

// One PCC vital type. With `valueRules`, the newest reading counts when it meets any of them.
export interface VitalTypeEntry {
  stdVitalsId: number;
  valueRules?: VitalValueRule[];
}

// Several vital types in one patient group condition, joined by `operator` (absent reads as 'or').
// A patient meets a row when their newest reading of that type in the lookback (required) meets one of its rules.
export interface VitalsFilter extends PatientFilterBase {
  type: 'vitals';
  entries: VitalTypeEntry[];
  operator?: FilterOperator;
}

// The newest reading of the type in the lookback; with rules, the cell is colored by them.
export interface VitalsMonitoringCheck extends MonitoringCheckBase {
  type: 'vitals';
  vitalType: VitalTypeEntry;
}

// ---------------------------------------------------------------------------
// Lab result
// ---------------------------------------------------------------------------

// One lab test by its exact PCC test name. With `valueRules`, the newest result, read as a number,
// counts when it meets any of them; a text result never does.
export interface LabTestEntry {
  testName: string;
  valueRules?: ValueRule[];
}

// Several lab tests in one patient group condition, joined by `operator` (absent reads as 'or').
// A patient meets a row when their newest result of that test in the lookback (required) meets one of its rules.
export interface LabResultFilter extends PatientFilterBase {
  type: 'labResult';
  entries: LabTestEntry[];
  operator?: FilterOperator;
}

// The newest result of the test in the lookback; with rules, the cell is colored by them.
export interface LabResultMonitoringCheck extends MonitoringCheckBase {
  type: 'labResult';
  labTest: LabTestEntry;
}

// ---------------------------------------------------------------------------
// Assessment
// ---------------------------------------------------------------------------

export const PERIOD_RESOLUTIONS = ['week', 'month', 'quarter', 'year'] as const;
export type PeriodResolution = typeof PERIOD_RESOLUTIONS[number];

// Only used when resolution === 'year' (periodCount is ignored for year). Two fixed windows:
// 'ytd' = start of calendar year to now; 'trailing12' (the default when absent) = rolling last 12 months.
export const YEAR_MODES = ['trailing12', 'ytd'] as const;
export type YearMode = typeof YEAR_MODES[number];

// How an assessment check lays out its columns: calendar periods, or the patient's N newest assessments.
export const ASSESSMENT_COLUMN_MODES = ['period', 'recent'] as const;
export type AssessmentColumnMode = typeof ASSESSMENT_COLUMN_MODES[number];
export const ASSESSMENT_RECENT_COUNT_MAX = 6;

// In PCC every MDS is the one assessment type of this name; `mdsTypes` narrows a check's or a filter's rows of it.
export const MDS_ASSESSMENT_NAME = 'MDS 3.0';
export const MDS_TYPES = [
  'tracking', 'admission', 'fiveDay', 'quarterly', 'annual', 'significantChange', 'significantCorrection',
  'interimPayment', 'endOfPps', 'discharge',
] as const;
export type MdsType = typeof MDS_TYPES[number];
// One name per type for the editor and the report cells; no slash, since the cell joins types with " / ".
export const MDS_TYPE_LABELS: Record<MdsType, string> = {
  tracking: 'Entry or Death', admission: 'Admission', fiveDay: '5-Day', quarterly: 'Quarterly', annual: 'Annual',
  significantChange: 'Significant change', significantCorrection: 'Significant correction', interimPayment: 'IPA',
  endOfPps: 'End of PPS', discharge: 'Discharge',
};

// Presence filter: the patient has at least one assessment of a listed type, dated up to today.
export interface AssessmentFilter extends PatientFilterBase {
  type: 'assessment';
  descriptions: string[];
  completedOnly?: boolean;
  mdsTypes?: MdsType[]; // only with MDS_ASSESSMENT_NAME in `descriptions`; absent = every MDS
}

export interface AssessmentMonitoringCheck extends MonitoringCheckBase {
  type: 'assessment';
  descriptions: string[];
  columnMode?: AssessmentColumnMode; // absent = 'period'
  resolution?: PeriodResolution; // period mode only, required there
  periodCount?: number; // period mode only, required there
  yearMode?: YearMode;
  recentCount?: number; // recent mode only, 1..ASSESSMENT_RECENT_COUNT_MAX, required there; newest assessments dated up to today
  validityPeriod?: ValidityPeriod; // both modes: an assessment older than this reads as outside validity
  mdsTypes?: MdsType[]; // only with MDS_ASSESSMENT_NAME in `descriptions`; absent = every MDS
  showPlanned?: boolean; // recent mode only: a Planned column with the next In Progress assessment dated after today
}

// ---------------------------------------------------------------------------
// Assessment response
// ---------------------------------------------------------------------------

export const VALIDITY_PERIODS = ['week', 'month', 'quarter', 'year'] as const;
export type ValidityPeriod = typeof VALIDITY_PERIODS[number];

export const ASSESSMENT_RESPONSE_OPERATORS = ['and', 'or'] as const;
export type AssessmentResponseOperator = typeof ASSESSMENT_RESPONSE_OPERATORS[number];

export interface AssessmentResponseQuestion {
  questionKey: string;
  questionNo: string;
  controlType: string;
  expectedValue: string;
  displayText?: string;
}

export interface AssessmentResponseMonitoringCheck extends MonitoringCheckBase {
  type: 'assessmentResponse';
  description?: string;
  stdAssessId?: number;
  questions: AssessmentResponseQuestion[];
  operator: AssessmentResponseOperator;
  columnMode?: AssessmentColumnMode; // absent = 'period'
  resolution?: PeriodResolution; // period mode only, required there
  periodCount?: number; // period mode only, required there
  yearMode?: YearMode;
  recentCount?: number; // recent mode only, 1..ASSESSMENT_RECENT_COUNT_MAX, required there; newest assessments dated up to today
  validityPeriod?: ValidityPeriod; // both modes
}

export const ASSESSMENT_RESPONSE_CONDITION_OPERATORS = [
  'eq', 'neq',                    // pick list / checkbox
  'lt', 'lte', 'gt', 'gte',       // numeric
  'contains', 'notContains',      // free text, and multi-select token match
] as const;
export type AssessmentResponseConditionOperator = typeof ASSESSMENT_RESPONSE_CONDITION_OPERATORS[number];

// The aggregate compares a numeric total, so the text operators never apply.
export const ASSESSMENT_RESPONSE_AGGREGATE_OPERATORS = ['eq', 'neq', 'lt', 'lte', 'gt', 'gte'] as const;
export type AssessmentResponseAggregateOperator = typeof ASSESSMENT_RESPONSE_AGGREGATE_OPERATORS[number];
// Control types with no number to add, so a sum cannot include them.
export const ASSESSMENT_RESPONSE_NON_SUMMABLE_CONTROL_TYPES = ['txt', 'mtxt', 'bdy', 'gbdy'] as const;

// Input ceilings the editor and the server both enforce.
export const ASSESSMENT_RESPONSE_MAX_ASSESSMENT_NAMES = 25;
export const ASSESSMENT_RESPONSE_MAX_CONDITIONS = 25;
export const ASSESSMENT_RESPONSE_MAX_ANSWERS = 25;

export interface AssessmentResponseCondition {
  questionKey: string;
  questionNo: string;
  controlType: string;
  displayText?: string;
  assessmentName: string; // one of the filter's `assessmentNames`; named, not keyed by std_assess_id, since one name spans several
  operator?: AssessmentResponseConditionOperator; // required unless the filter sets `aggregate`
  values?: string[]; // accepted answers, OR-ed, then the whole OR negated under `neq`/`notContains`
}

// The total is always a sum, so there is nothing to name.
export interface AssessmentResponseAggregate {
  operator: AssessmentResponseAggregateOperator;
  value: number;
}

export interface AssessmentResponseFilter extends PatientFilterBase {
  type: 'assessmentResponse';
  assessmentNames: string[]; // PCC picker names, mirrored in `dr_as_std_assessment.description`
  conditions: AssessmentResponseCondition[];
  operator: AssessmentResponseOperator; // across conditions; ignored when `aggregate` is set
  aggregate?: AssessmentResponseAggregate; // sum mode: conditions carry only questions, the total is compared
  completedOnly?: boolean; // only assessments with status Complete
}

// ---------------------------------------------------------------------------
// Unions and container
// ---------------------------------------------------------------------------

export type PatientFilter =
  | CensusFilter
  | BedHoldFilter
  | MedicationCategoryFilter
  | OrderFilter
  | DiagnosisFilter
  | PayerFilter
  | PdpmFilter
  | CarePlanFilter
  | AssessmentFilter
  | AssessmentResponseFilter
  | AdvancedDirectiveFilter
  | ProgressNoteFilter
  | VitalsFilter
  | LabResultFilter;

export type MonitoringCheck =
  | OrderMonitoringCheck
  | MedicationMonitoringCheck
  | DiagnosisMonitoringCheck
  | PayerMonitoringCheck
  | PdpmMonitoringCheck
  | CarePlanMonitoringCheck
  | AssessmentMonitoringCheck
  | AssessmentResponseMonitoringCheck
  | AdvancedDirectiveMonitoringCheck
  | ProgressNoteMonitoringCheck
  | VitalsMonitoringCheck
  | LabResultMonitoringCheck;

export interface PatientFilters {
  filters: PatientFilter[];
  operator?: FilterOperator; // defaults to 'or'; AND is reserved for the future
}
