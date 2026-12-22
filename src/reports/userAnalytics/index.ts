import {
  ROLE_NUMBER_ADMINISTRATOR, ROLE_NUMBER_CI, ROLE_NUMBER_CI_MANAGER, ROLE_NUMBER_CLINICAL, ROLE_NUMBER_CLINICAL_CI, ROLE_NUMBER_CLINICAL_MANAGER,
  ROLE_NUMBER_MDS_COORDINATOR, ROLE_NUMBER_MDS_NURSE, ROLE_NUMBER_MDS_REGIONAL, ROLE_NUMBER_SOCIAL_WORKER, ROLE_NUMBER_TRIPLE_CHECK,
} from '../../user/roles.helper';

export const UA_PERIODS = ['7d', '30d', 'mtd'] as const;
export type UaPeriod = (typeof UA_PERIODS)[number];

export const UA_METRICS = [
  'logins', 'pccPushes', 'referralResponses', 'eligibilityChecks', 'cortexQuestions', 'messages', 'notifications', 'dashboardViews',
  'referralOpens', 'reportRuns', 'reportExports', 'dischargePlanUpdates', 'pdpmCaseOpens',
] as const;
export type UaMetric = (typeof UA_METRICS)[number];

export const UA_CARDS = [
  'logins', 'activeDays', 'referralOpens', 'pccPushes', 'referralResponses', 'eligibilityChecks', 'cortexQuestions', 'messages',
  'notifications', 'dashboardViews', 'reportRuns', 'reportExports', 'dischargePlanUpdates', 'pdpmCaseOpens',
] as const satisfies readonly (UaMetric | 'activeDays')[];
export type UaCardId = (typeof UA_CARDS)[number];

// Counts before a metric's collectingSinceByMetric day are missing, so its previous-period delta is not comparable until then.
export const UA_LIVE_ONLY_METRICS = [
  'logins', 'cortexQuestions', 'notifications', 'dashboardViews', 'reportRuns', 'reportExports', 'dischargePlanUpdates', 'pdpmCaseOpens',
] as const satisfies readonly UaMetric[];
export type UaLiveOnlyMetric = (typeof UA_LIVE_ONLY_METRICS)[number];

export const UA_MAX_FACILITY_IDS = 200;

export const UA_ACTIVITY_BUCKETS = ['active', 'low', 'inactive'] as const;
export type UaActivityBucket = (typeof UA_ACTIVITY_BUCKETS)[number];

export const UA_ACTIVE_MIN_DAYS_FLOOR = 2;
export const UA_ACTIVE_DAY_SHARE = 1 / 3;

// Capped at the window length so a one-day window (mtd on the 1st) can still have active users.
export function uaActiveMinDays(dayCount: number): number {
  const threshold = Math.max(UA_ACTIVE_MIN_DAYS_FLOOR, Math.ceil(dayCount * UA_ACTIVE_DAY_SHARE));
  return dayCount >= 1 ? Math.min(dayCount, threshold) : threshold;
}

export function uaActivityBucketOf(activeDays: number, activeMinDays: number): UaActivityBucket {
  if (activeDays <= 0) return 'inactive';
  return activeDays >= activeMinDays ? 'active' : 'low';
}

export const UA_HEATMAP_WEEKDAYS = 7;
export const UA_HEATMAP_FIRST_HOUR = 7;
export const UA_HEATMAP_HOURS = 13;

export const UA_BUILDINGS_LOOKBACK_DAYS = 90;

// America/New_York calendar date, YYYY-MM-DD. Eastern is the product's reporting zone for every region.
export type UaDayKey = string;
// UTC ISO-8601 instant.
export type UaIsoInstant = string;

export interface UaRequestWire {
  period: UaPeriod;
  // Omitted or empty = every active facility in the caller's scope; an id outside that scope is a 400 with code UA_FACILITY_OUT_OF_SCOPE.
  facilityIds?: readonly number[];
  // Omitted or empty = every role. Totals, series and rows cover only the users in these groups; buildings do not follow this filter.
  roleGroups?: readonly UaRoleGroup[];
  // Only exactly true skips the buildings queries; buildings then comes back with empty rows and notSending.
  skipBuildings?: boolean;
}

export const UA_ROLE_GROUPS = ['admissions', 'clinical', 'mds', 'management'] as const;
export type UaRoleGroup = (typeof UA_ROLE_GROUPS)[number];

const UA_ROLE_GROUP_ROLES: Record<UaRoleGroup, readonly number[]> = {
  admissions: [ROLE_NUMBER_CI, ROLE_NUMBER_CLINICAL_CI],
  clinical: [ROLE_NUMBER_CLINICAL, ROLE_NUMBER_CLINICAL_MANAGER, ROLE_NUMBER_SOCIAL_WORKER],
  mds: [ROLE_NUMBER_TRIPLE_CHECK, ROLE_NUMBER_MDS_REGIONAL, ROLE_NUMBER_MDS_NURSE, ROLE_NUMBER_MDS_COORDINATOR],
  management: [ROLE_NUMBER_ADMINISTRATOR, ROLE_NUMBER_CI_MANAGER],
};

// null = outside every group (admins, Minimal CI, no role); the screen never lists those users.
export function uaRoleGroupOf(roleNumber: number | null | undefined): UaRoleGroup | null {
  if (roleNumber == null) return null;
  if (UA_ROLE_GROUP_ROLES.admissions.includes(roleNumber)) return 'admissions';
  if (UA_ROLE_GROUP_ROLES.clinical.includes(roleNumber)) return 'clinical';
  if (UA_ROLE_GROUP_ROLES.mds.includes(roleNumber)) return 'mds';
  if (UA_ROLE_GROUP_ROLES.management.includes(roleNumber)) return 'management';
  return null;
}

export const UA_FACILITY_OUT_OF_SCOPE = 'facility_out_of_scope';

export interface UaErrorWire {
  error: string;
  code?: typeof UA_FACILITY_OUT_OF_SCOPE;
}

export interface UaCountWire {
  current: number;
  previous: number;
}

export interface UaMedianWire {
  current: number | null;
  previous: number | null;
}

export interface UaChannelCountsWire {
  email: number;
  sms: number;
}

export const UA_CORTEX_CONTEXTS = ['referral', 'pdpm', 'pre_auth', 'report_builder'] as const;
export type UaCortexContext = (typeof UA_CORTEX_CONTEXTS)[number];

export const UA_DASHBOARD_IDS = ['manager', 'kpi', 'complai', 'mds', 'corporate_overview', 'bed_board', 'trends', 'kpi_reports'] as const;
export type UaDashboardId = (typeof UA_DASHBOARD_IDS)[number];

export const UA_EXPORT_KINDS = [
  'kpi', 'trends', 'referrals_summary', 'referral_conversions', 'adt', 'average_los', 'triple_check', 'uda_audit', 'census',
  'assessment_type', 'hospital_tracker', 'bed_setup', 'drug_quote', 'global_adt',
] as const;
export type UaExportKind = (typeof UA_EXPORT_KINDS)[number];

// Events recorded before the split carry no context or dashboard id.
export const UA_UNSPECIFIED = 'unspecified';
// One reportsById key for every report without a public name, so nobody can tell other users' reports apart.
export const UA_UNNAMED_REPORT = 'unnamed';

// A missing key is zero. Each map sums to its metric: cortexByContext to cortexQuestions, dashboardsById to dashboardViews,
// exportsByKind to reportExports, reportsById to reportRuns. The last two are absent from a server older than that split.
export interface UaBreakdownsWire {
  cortexByContext: Partial<Record<UaCortexContext | typeof UA_UNSPECIFIED, UaCountWire>>;
  dashboardsById: Partial<Record<UaDashboardId | typeof UA_UNSPECIFIED, UaCountWire>>;
  exportsByKind?: Partial<Record<UaExportKind | typeof UA_UNSPECIFIED, UaCountWire>>;
  // Keyed by Public report id; other reports sit under UA_UNNAMED_REPORT, runs recorded before the split under UA_UNSPECIFIED.
  reportsById?: Record<string, UaCountWire>;
}

export interface UaUserRowWire {
  userId: string;
  name: string;
  role: string;
  roleNumber: number | null;
  facilityId: number | null;
  facility: string;
  lastActiveAt: UaIsoInstant | null;
  lastLoginAt: UaIsoInstant | null;
  lastReferralOpenAt: UaIsoInstant | null;
  activeDays: number;
  metrics: Record<UaMetric, UaCountWire>;
  // Indexed like UaResponseWire.days.
  series: Record<UaMetric, readonly number[]>;
  medianResponseMs: UaMedianWire;
  notificationsByChannel: UaChannelCountsWire;
  // Absent from a server older than the split.
  breakdowns?: UaBreakdownsWire;
}

export interface UaBuildingRowWire {
  facilityId: number;
  facility: string;
  pushes: UaCountWire;
  residents: number;
  staff: number;
  lastPushAt: UaIsoInstant | null;
}

// lastPushAt null = no delivered push in the last UA_BUILDINGS_LOOKBACK_DAYS days.
export interface UaQuietBuildingWire {
  facilityId: number;
  facility: string;
  lastPushAt: UaIsoInstant | null;
}

export interface UaBuildingsWire {
  rows: readonly UaBuildingRowWire[];
  notSending: readonly UaQuietBuildingWire[];
  // true = the buildings reads timed out; rows and notSending are empty, the rest of the response is valid.
  unavailable?: boolean;
}

// Both arrays have days.length entries; previous[i] is day i of the previous window, zero-padded past previousDays.length on mtd.
export interface UaSeriesPairWire {
  current: readonly number[];
  previous: readonly number[];
}

export interface UaHeatmapsWire {
  // UA_HEATMAP_WEEKDAYS rows, row 0 = Monday; column c = Eastern hour UA_HEATMAP_FIRST_HOUR + c; current window only.
  messagesByWeekdayHour: readonly (readonly number[])[];
  // Indexed like days.
  eligibilityByDay: readonly number[];
}

export interface UaCortexAdoptionWire {
  users: number;
  of: number;
}

export interface UaNotificationRatesWire {
  emailPerUserPerDay: number;
  smsPerUserPerDay: number;
}

export interface UaResponseWire {
  period: UaPeriod;
  // First day with any recorded event; bounds only UA_LIVE_ONLY_METRICS, not the window start.
  collectingSince: UaDayKey;
  // First day each live-only metric was recorded in its current shape; a missing key falls back to collectingSince.
  collectingSinceByMetric?: Partial<Record<UaLiveOnlyMetric, UaDayKey>>;
  // The role groups that filtered this response; empty = every role. Absent from a server older than the filter.
  roleGroups?: readonly UaRoleGroup[];
  days: readonly UaDayKey[];
  // Can be shorter than days on mtd; pair series by days, never by previousDays. totals[m].previous is the authoritative previous total.
  previousDays: readonly UaDayKey[];
  totals: Record<UaMetric, UaCountWire>;
  series: Record<UaMetric, UaSeriesPairWire>;
  medianResponseMs: UaMedianWire;
  heatmaps: UaHeatmapsWire;
  activeMinDays: number;
  activeDaysBuckets: Record<UaActivityBucket, number>;
  cortexAdoption: UaCortexAdoptionWire;
  notifications: UaNotificationRatesWire;
  // Absent from a server older than the split.
  breakdowns?: UaBreakdownsWire;
  // Names of the Public reports in breakdowns.reportsById. Absent = the name lookup failed, so UA_UNNAMED_REPORT may include Public reports.
  reportNames?: Record<string, string>;
  // Cards the region's client settings hide; absent or empty shows every card.
  hiddenCards?: readonly UaCardId[];
  rows: readonly UaUserRowWire[];
  buildings: UaBuildingsWire;
}
