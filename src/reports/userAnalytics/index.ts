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

// A server older than these metrics omits their keys from every per-metric record. Absent is not zero, and a consumer built without
// strictNullChecks gets no compile guard. Every metric added after the original nine goes here too, and never leaves.
export const UA_ADDED_METRICS = ['reportRuns', 'reportExports', 'dischargePlanUpdates', 'pdpmCaseOpens'] as const satisfies readonly UaMetric[];
export type UaAddedMetric = (typeof UA_ADDED_METRICS)[number];
export type UaMetricRecord<T> = Record<Exclude<UaMetric, UaAddedMetric>, T> & Partial<Record<UaAddedMetric, T>>;

// Stored in region uiSettings.userAnalyticsHiddenCards: append only, a renamed or removed id shows its card again where it was hidden.
// A region that never saved a list hides every card. Once a list is saved, a card added later shows until it is turned off.
export const UA_CARDS = [
  'logins', 'activeDays', 'referralOpens', 'pccPushes', 'referralResponses', 'eligibilityChecks', 'cortexQuestions', 'messages',
  'notifications', 'dashboardViews', 'reportRuns', 'reportExports', 'dischargePlanUpdates', 'pdpmCaseOpens', 'esignRequests',
  'appInstalls', 'appNotifications',
] as const satisfies readonly (UaMetric | 'activeDays' | 'esignRequests' | 'appInstalls' | 'appNotifications')[];
export type UaCardId = (typeof UA_CARDS)[number];

// Metrics without full history: counts before a metric's collectingSinceByMetric day are missing or only partly backfilled,
// so its previous-period delta is not comparable until then.
export const UA_LIVE_ONLY_METRICS = [
  'logins', 'cortexQuestions', 'notifications', 'dashboardViews', 'reportRuns', 'reportExports', 'dischargePlanUpdates', 'pdpmCaseOpens',
] as const satisfies readonly UaMetric[];
export type UaLiveOnlyMetric = (typeof UA_LIVE_ONLY_METRICS)[number];

// Frozen: the only metrics collectingSince covers. Adding a backfilled metric would move that date back for fronts that read nothing else.
export const UA_COLLECTING_SINCE_METRICS = ['logins', 'cortexQuestions', 'notifications', 'dashboardViews'] as const satisfies readonly UaLiveOnlyMetric[];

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
  // One difference: for a viewer of the whole region, esign counts requests with no facility only when this is omitted or empty.
  facilityIds?: readonly number[];
  // Omitted or empty = every role. Every per-user aggregate covers only the users in these groups;
  // buildings, collectingSince, collectingSinceByMetric and the byDay and totals of esign do not follow this filter.
  roleGroups?: readonly UaRoleGroup[];
  // Only exactly true skips the buildings queries; buildings then comes back empty with skipped: true.
  skipBuildings?: boolean;
}

export const UA_ROLE_GROUPS = ['admissions', 'clinical', 'mds', 'management'] as const;
export type UaRoleGroup = (typeof UA_ROLE_GROUPS)[number];

const UA_ROLE_GROUP_ROLES: Readonly<Record<UaRoleGroup, readonly number[]>> = {
  admissions: [ROLE_NUMBER_CI, ROLE_NUMBER_CLINICAL_CI],
  clinical: [ROLE_NUMBER_CLINICAL, ROLE_NUMBER_CLINICAL_MANAGER, ROLE_NUMBER_SOCIAL_WORKER],
  mds: [ROLE_NUMBER_TRIPLE_CHECK, ROLE_NUMBER_MDS_REGIONAL, ROLE_NUMBER_MDS_NURSE, ROLE_NUMBER_MDS_COORDINATOR],
  management: [ROLE_NUMBER_ADMINISTRATOR, ROLE_NUMBER_CI_MANAGER],
};

// null = Minimal CI (131), SNF admin (177), Global Admin (190), super admins, no role; the screen never lists those users.
// Manager (152) passes isAdmin but is in management.
export function uaRoleGroupOf(roleNumber: number | null | undefined): UaRoleGroup | null {
  if (roleNumber == null) return null;
  return UA_ROLE_GROUPS.find((group) => UA_ROLE_GROUP_ROLES[group].includes(roleNumber)) ?? null;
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

// The three lists below are stored on activity events: append only, never rename or remove a value. Their order is the CSV column order.
export const UA_CORTEX_CONTEXTS = ['referral', 'pdpm', 'pre_auth', 'report_builder'] as const;
export type UaCortexContext = (typeof UA_CORTEX_CONTEXTS)[number];

export const UA_DASHBOARD_IDS = ['manager', 'kpi', 'complai', 'mds', 'corporate_overview', 'bed_board', 'trends', 'kpi_reports'] as const;
export type UaDashboardId = (typeof UA_DASHBOARD_IDS)[number];

export const UA_EXPORT_KINDS = [
  'kpi', 'trends', 'referrals_summary', 'referral_conversions', 'adt', 'average_los', 'triple_check', 'uda_audit', 'census',
  'assessment_type', 'hospital_tracker', 'bed_setup', 'drug_quote', 'global_adt',
] as const;
export type UaExportKind = (typeof UA_EXPORT_KINDS)[number];

// Sent as 'kpi' on the KPI Dashboard's own table GETs so they are not also counted as KPI Reports views. Manager or KPI attribution
// is the request body field `dashboard`; both are client-asserted, so counts built on them are best effort.
export const UA_DASHBOARD_HEADER = 'X-UA-Dashboard';

// No detail recorded: before the split, or from a route that does not tag one.
export const UA_UNSPECIFIED = 'unspecified';
// A detail was recorded, but this package version does not name it.
export const UA_OTHER = 'other';
// One reportsById key for every report without a public name, so nobody can tell other users' reports apart.
export const UA_UNNAMED_REPORT = 'unnamed';

export type UaBreakdownKey<K extends string> = K | typeof UA_UNSPECIFIED | typeof UA_OTHER;

// A missing key is zero. Each map sums to its metric: cortexByContext to cortexQuestions, dashboardsById to dashboardViews,
// exportsByKind to reportExports, reportsById to reportRuns. Read the first three through uaFoldBreakdown: a newer server can send more keys.
export interface UaBreakdownsWire {
  cortexByContext: Partial<Record<UaBreakdownKey<UaCortexContext>, UaCountWire>>;
  dashboardsById: Partial<Record<UaBreakdownKey<UaDashboardId>, UaCountWire>>;
  exportsByKind: Partial<Record<UaBreakdownKey<UaExportKind>, UaCountWire>>;
  // Keyed by Public report id; other reports sit under UA_UNNAMED_REPORT, runs recorded without a report id under UA_UNSPECIFIED.
  reportsById: Partial<Record<string, UaCountWire>>;
}

export function uaBreakdownKeyOf<K extends string>(detail: string | null | undefined, known: readonly K[]): UaBreakdownKey<K> {
  if (detail == null || detail === UA_UNSPECIFIED) return UA_UNSPECIFIED;
  return known.find((key) => key === detail) ?? UA_OTHER;
}

export function uaFoldBreakdown<K extends string>(
  counts: Readonly<Partial<Record<string, UaCountWire>>> | undefined, known: readonly K[],
): Partial<Record<UaBreakdownKey<K>, UaCountWire>> {
  const folded: Partial<Record<UaBreakdownKey<K>, UaCountWire>> = {};
  for (const [detail, count] of Object.entries(counts ?? {})) {
    if (count == null) continue;
    const key = uaBreakdownKeyOf(detail, known);
    const sum = folded[key];
    folded[key] = { current: (sum?.current ?? 0) + count.current, previous: (sum?.previous ?? 0) + count.previous };
  }
  return folded;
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
  metrics: UaMetricRecord<UaCountWire>;
  // Indexed like UaResponseWire.days.
  series: UaMetricRecord<readonly number[]>;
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
  // Set only when the request's skipBuildings was honoured, so empty rows do not mean "no buildings".
  skipped?: true;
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

// Each request has one outcome, from its state when the report is read, so a past day can change and a deleted request drops out.
//   cancelled: the request was cancelled.
//   notSent: waiting for pre-fill, no link was sent yet. This is not a failed send.
//   notDelivered: still open, and the last email to a signer who has not signed failed, or the last text where the region sends texts.
//   sent: every other request, including fully signed ones.
// The first match in the order listed above wins. Closed list: a consumer drops an outcome it does not know, so its bars would no longer sum to
// created, and rejects a missing one. A new state ships as its own optional field.
export const UA_ESIGN_OUTCOMES = ['sent', 'notDelivered', 'cancelled', 'notSent'] as const;
export type UaEsignOutcome = (typeof UA_ESIGN_OUTCOMES)[number];

// E-sign requests created in the current window. byDay and totals count every creator and ignore roleGroups; byCreator covers only the users in rows.
// Requests with no facility count only for a viewer of the whole region with facilityIds omitted or empty; otherwise only the facilities in scope count.
export interface UaEsignWire {
  // Each array has days.length entries; the outcome arrays of a day sum to the requests created that day.
  byDay: Record<UaEsignOutcome, readonly number[]>;
  // created = all outcomes together. signed = fully signed requests, all of them counted in sent.
  totals: Record<UaEsignOutcome | 'created' | 'signed', number>;
  // Requests created per userId in rows. Other creators are left out, so it can sum to less than created.
  byCreator: Partial<Record<string, number>>;
}

// Append only: devices and reasons are stored on user_activity_events. A consumer built before a value ignores it, and one built after it rejects a
// response without it. So a value added after the first release is an optional key in UaAppWire, and the server that accepts it deploys first.
// The same holds for UA_PUSH_TYPES.
export const UA_APP_DEVICES = ['iphone', 'ipad', 'android', 'other_mobile', 'mac', 'windows', 'other_computer'] as const;
export type UaAppDevice = (typeof UA_APP_DEVICES)[number];
export const UA_PUSH_FAILURE_REASONS = ['blocked', 'unsupported', 'timeout', 'not_saved'] as const;
export type UaPushFailureReason = (typeof UA_PUSH_FAILURE_REASONS)[number];

// The notification types a user can receive as push; the pre-auth reminder has no push.
export const UA_PUSH_TYPES = [
  'newReferral', 'newMessageFromHospital', 'newMessageFromClient', 'unhandledReferralAlert', 'notifyOnComment', 'notifyOnStatusChange',
] as const;
export type UaPushType = (typeof UA_PUSH_TYPES)[number];

// Body of POST snfs/app-usage, sent by a signed-in browser about the installed web app. The user and region come from the session, never the body.
// Safe to repeat: one install is kept per user and device, one failure per user, device, reason and Eastern day.
// Answers 204, 400 for a body outside this type, 429 when the user sends too many.
export type UaAppReportWire =
  | { kind: 'install'; device: UaAppDevice }
  | { kind: 'push_enable_failed'; device: UaAppDevice; reason: UaPushFailureReason };

// Counts the users in rows. installsByDay, installsByUser and pushFailedUsersByReason follow the period; every other count is as of now.
// Reported by the browser, so treat it as usage data and never as proof. Push can be on in a browser tab, so pushOnUsers can exceed installedUsers.
export interface UaAppWire {
  // Day of the first recorded install or failure: earlier zeros are not real. Absent when nothing was recorded yet.
  collectingSince?: UaDayKey;
  // Each array has days.length entries. First opens as an installed app, one per user and device kind.
  installsByDay: Record<UaAppDevice, readonly number[]>;
  // userId to first opens in the period; users with none are absent.
  installsByUser: Partial<Record<string, number>>;
  // Users with an install in the last 395 days, on any device: older reports are deleted.
  installedUsers: number;
  // Users with a usable device and at least one push type on.
  pushOnUsers: number;
  pushOnByType: Record<UaPushType, number>;
  // userId to push types on; users with none are absent.
  pushTypesByUser: Partial<Record<string, number>>;
  // Users with a failure in the period and still no usable device, each once under the latest reason.
  pushFailedUsersByReason: Record<UaPushFailureReason, number>;
}

export interface UaResponseWire {
  period: UaPeriod;
  // First day with any event of UA_COLLECTING_SINCE_METRICS. Use collectingSinceByMetric for every other metric.
  collectingSince: UaDayKey;
  // Day of each live-only metric's first event in its current shape; recording can have gaps after it. Bounds its total and breakdown.
  // A metric with no events yet reports today. A missing key, or no map from an older server, falls back to collectingSince.
  collectingSinceByMetric?: Partial<Record<UaLiveOnlyMetric, UaDayKey>>;
  // The role groups that filtered this response, distinct and in UA_ROLE_GROUPS order; empty = every role, also when all groups were sent.
  // Absent from a server older than the filter.
  roleGroups?: readonly UaRoleGroup[];
  days: readonly UaDayKey[];
  // Can be shorter than days on mtd; pair series by days, never by previousDays. totals[m].previous is the authoritative previous total.
  previousDays: readonly UaDayKey[];
  totals: UaMetricRecord<UaCountWire>;
  series: UaMetricRecord<UaSeriesPairWire>;
  medianResponseMs: UaMedianWire;
  heatmaps: UaHeatmapsWire;
  activeMinDays: number;
  activeDaysBuckets: Record<UaActivityBucket, number>;
  cortexAdoption: UaCortexAdoptionWire;
  notifications: UaNotificationRatesWire;
  // Absent from a server older than the split.
  breakdowns?: UaBreakdownsWire;
  // Names of the Public reports in breakdowns.reportsById. Absent = the name lookup failed, so UA_UNNAMED_REPORT may include Public reports.
  // Names are written by users and not unique: key by id, and escape names in CSV and HTML.
  reportNames?: Partial<Record<string, string>>;
  // Cards to hide, with the never-saved rule of UA_CARDS already applied: empty shows every card. Absent only from a server older than the setting.
  // The server may leave out esign and app when their cards are hidden; every other hidden card's numbers are still sent.
  hiddenCards?: readonly UaCardId[];
  // Absent when the region's e-sign product is off, its card is hidden, a read timed out (esignUnavailable is set), or the server is older than the card.
  esign?: UaEsignWire;
  // true = the check of the e-sign product or a read of its requests timed out, so the region may not have e-sign at all: esign is absent and the rest of the response is valid.
  esignUnavailable?: true;
  // Absent when both app cards are hidden, a read failed (appUnavailable is set), or the server is older than the cards.
  app?: UaAppWire;
  // true = an app read failed or timed out: app is absent and the rest of the response is valid. Say so on both cards, never show zeros.
  appUnavailable?: true;
  rows: readonly UaUserRowWire[];
  buildings: UaBuildingsWire;
}
