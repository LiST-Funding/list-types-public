// Run with `npm run check:userAnalytics`. Each @ts-expect-error must stay an error: if a shape loosens, the unused directive fails the check.
import * as roles from '../../../user/roles.helper';
import type { RegionUiSettings } from '../../../settings/region';
import {
  UA_ADDED_METRICS,
  UA_CARDS,
  UA_COLLECTING_SINCE_METRICS,
  UA_CORTEX_CONTEXTS,
  UA_DASHBOARD_HEADER,
  UA_DASHBOARD_IDS,
  UA_APP_DEVICES,
  UA_ESIGN_OUTCOMES,
  UA_PUSH_FAILURE_REASONS,
  UA_PUSH_TYPES,
  UA_EXPORT_KINDS,
  UA_LIVE_ONLY_METRICS,
  UA_METRICS,
  UA_OTHER,
  UA_ROLE_GROUPS,
  UA_UNNAMED_REPORT,
  UA_UNSPECIFIED,
  UaActivityBucket,
  UaAddedMetric,
  UaBreakdownsWire,
  UaBuildingsWire,
  UaCardId,
  UaCortexContext,
  UaDashboardId,
  UaErrorWire,
  UaAppDevice,
  UaAppReportWire,
  UaAppWire,
  UaEsignOutcome,
  UaEsignWire,
  UaExportKind,
  UaLiveOnlyMetric,
  UaMetric,
  UaPeriod,
  UaPushFailureReason,
  UaPushType,
  UaRequestWire,
  UaResponseWire,
  UaSeriesPairWire,
  uaActiveMinDays,
  uaActivityBucketOf,
  uaBreakdownKeyOf,
  uaFoldBreakdown,
  uaRoleGroupOf,
} from '../index';

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
const assertType = <T extends true>(): T | undefined => undefined;

assertType<Equal<UaPeriod, '7d' | '30d' | 'mtd'>>();
assertType<Equal<UaActivityBucket, 'active' | 'low' | 'inactive'>>();
assertType<Equal<UaMetric,
  'logins' | 'pccPushes' | 'referralResponses' | 'eligibilityChecks' | 'cortexQuestions' | 'messages' | 'notifications'
  | 'dashboardViews' | 'referralOpens' | 'reportRuns' | 'reportExports' | 'dischargePlanUpdates' | 'pdpmCaseOpens'>>();
assertType<Equal<UaLiveOnlyMetric,
  'logins' | 'cortexQuestions' | 'notifications' | 'dashboardViews' | 'reportRuns' | 'reportExports' | 'dischargePlanUpdates' | 'pdpmCaseOpens'>>();
assertType<Equal<UaCortexContext, 'referral' | 'pdpm' | 'pre_auth' | 'report_builder'>>();
assertType<Equal<UaDashboardId, 'manager' | 'kpi' | 'complai' | 'mds' | 'corporate_overview' | 'bed_board' | 'trends' | 'kpi_reports'>>();
assertType<Equal<UaResponseWire['collectingSinceByMetric'], Partial<Record<UaLiveOnlyMetric, string>> | undefined>>();
// Fails when a metric joins UA_METRICS without joining UA_ADDED_METRICS: it would become a required key older servers do not send.
assertType<Equal<Exclude<UaMetric, UaAddedMetric>,
  'logins' | 'pccPushes' | 'referralResponses' | 'eligibilityChecks' | 'cortexQuestions' | 'messages' | 'notifications'
  | 'dashboardViews' | 'referralOpens'>>();
assertType<Equal<UaExportKind,
  'kpi' | 'trends' | 'referrals_summary' | 'referral_conversions' | 'adt' | 'average_los' | 'triple_check' | 'uda_audit' | 'census'
  | 'assessment_type' | 'hospital_tracker' | 'bed_setup' | 'drug_quote' | 'global_adt'>>();
assertType<Equal<UaCardId, UaMetric | 'activeDays' | 'esignRequests' | 'appInstalls' | 'appNotifications'>>();
assertType<Equal<UaEsignOutcome, 'sent' | 'notDelivered' | 'cancelled' | 'notSent'>>();
assertType<Equal<UaResponseWire['esign'], UaEsignWire | undefined>>();
assertType<Equal<UaResponseWire['esignUnavailable'], true | undefined>>();
assertType<Equal<Extract<UaMetric, 'esignRequests'>, never>>();
assertType<Equal<UaResponseWire['app'], UaAppWire | undefined>>();
assertType<Equal<UaResponseWire['appUnavailable'], true | undefined>>();
assertType<Equal<keyof UaAppWire['installsByDay'], UaAppDevice>>();
assertType<Equal<keyof UaAppWire['pushOnByType'], UaPushType>>();
assertType<Equal<keyof UaAppWire['pushFailedUsersByReason'], UaPushFailureReason>>();
assertType<Equal<UaResponseWire['hiddenCards'], readonly UaCardId[] | undefined>>();
assertType<Equal<RegionUiSettings['userAnalyticsHiddenCards'], readonly UaCardId[] | undefined>>();
assertType<Equal<typeof UA_UNSPECIFIED, 'unspecified'>>();
assertType<Equal<typeof UA_OTHER, 'other'>>();
assertType<Equal<typeof UA_UNNAMED_REPORT, 'unnamed'>>();
assertType<Equal<typeof UA_DASHBOARD_HEADER, 'X-UA-Dashboard'>>();
assertType<Equal<UaResponseWire['roleGroups'], readonly ('admissions' | 'clinical' | 'mds' | 'management')[] | undefined>>();

const selectedFacilities: ReadonlyArray<number> = [1, 2];
export const readonlyRequest: UaRequestWire = { period: '30d', facilityIds: selectedFacilities };
export const withoutBuildings: UaRequestWire = { period: '30d', skipBuildings: true };

const mutableSeries: number[] = [0, 1];
export const builtPair: UaSeriesPairWire = { current: mutableSeries, previous: mutableSeries };

export const unavailableBuildings: UaBuildingsWire = { rows: [], notSending: [], unavailable: true };
export const skippedBuildings: UaBuildingsWire = { rows: [], notSending: [], skipped: true };
export const outOfScope: UaErrorWire = { error: 'No access to facility', code: 'facility_out_of_scope' };

export const partialBreakdowns: UaBreakdownsWire = {
  cortexByContext: { pdpm: { current: 1, previous: 0 }, [UA_UNSPECIFIED]: { current: 2, previous: 3 } },
  dashboardsById: {},
  exportsByKind: { adt: { current: 1, previous: 0 } },
  reportsById: { 'any-report-id': { current: 2, previous: 1 } },
};
// @ts-expect-error export kind is a closed union
export const badExportKind: UaBreakdownsWire = { cortexByContext: {}, dashboardsById: {}, exportsByKind: { pdf: { current: 1, previous: 0 } }, reportsById: {} };
// @ts-expect-error cortex context is a closed union
export const badContext: UaBreakdownsWire = { cortexByContext: { complai: { current: 1, previous: 0 } }, dashboardsById: {}, exportsByKind: {}, reportsById: {} };
// @ts-expect-error only live-only metrics carry their own start day
export const badSince: keyof NonNullable<UaResponseWire['collectingSinceByMetric']> = 'messages';
export const partialSince: UaResponseWire['collectingSinceByMetric'] = { logins: '2026-12-01' };
// @ts-expect-error hidden card ids are a closed union
export const badHiddenCard: UaResponseWire['hiddenCards'] = ['revenue'];
export const baseCount = (totals: UaResponseWire['totals']): number => totals.logins.current;
// @ts-expect-error an older server omits the added metrics
export const addedCount = (totals: UaResponseWire['totals']): number => totals.reportRuns.current;
// @ts-expect-error a report id can be missing
export const reportCount = (breakdowns: UaBreakdownsWire): number => breakdowns.reportsById['any-report-id'].current;
// @ts-expect-error 'other' is not a selectable group
export const badGroup: UaRequestWire = { period: '7d', roleGroups: ['other'] };
// @ts-expect-error period is a closed union
export const badPeriod: UaRequestWire = { period: '90d' };
// @ts-expect-error error code is a closed literal
export const badCode: UaErrorWire = { error: 'x', code: 'forbidden' };
export const esignBlock: UaEsignWire = {
  byDay: { sent: [2, 0], notDelivered: [1, 0], cancelled: [0, 1], notSent: [0, 0] },
  totals: { sent: 2, notDelivered: 1, cancelled: 1, notSent: 0, created: 4, signed: 1 },
  byCreator: { 'any-user-id': 4 },
};
// @ts-expect-error every outcome has its per-day array
export const missingOutcome: UaEsignWire['byDay'] = { sent: [], notDelivered: [], cancelled: [] };
// @ts-expect-error signed and created are part of the totals
export const missingTotals: UaEsignWire['totals'] = { sent: 0, notDelivered: 0, cancelled: 0, notSent: 0 };
// @ts-expect-error totals keys are closed
export const unknownTotal: UaEsignWire['totals'] = { sent: 0, notDelivered: 0, cancelled: 0, notSent: 0, created: 0, signed: 0, expired: 0 };
export const timedOutEsign: Pick<UaResponseWire, 'esign' | 'esignUnavailable'> = { esignUnavailable: true };
// @ts-expect-error a creator can be missing
export const creatorCount = (esign: UaEsignWire): number => esign.byCreator['any-user-id'];

export const appBlock: UaAppWire = {
  installsByDay: { iphone: [1], ipad: [0], android: [0], other_mobile: [0], mac: [0], windows: [0], other_computer: [0] },
  installsByUser: { 'any-user-id': 1 },
  installedUsers: 1,
  pushOnUsers: 1,
  pushOnByType: { newReferral: 1, newMessageFromHospital: 0, newMessageFromClient: 0, unhandledReferralAlert: 0, notifyOnComment: 0, notifyOnStatusChange: 0 },
  pushTypesByUser: { 'any-user-id': 1 },
  pushFailedUsersByReason: { blocked: 0, unsupported: 0, timeout: 0, not_saved: 0 },
};
export const failedApp: Pick<UaResponseWire, 'app' | 'appUnavailable'> = { appUnavailable: true };
// @ts-expect-error a user with no install is absent from the map
export const userInstalls = (app: UaAppWire): number => app.installsByUser['any-user-id'];
// @ts-expect-error a user with no push type on is absent from the map
export const userPushTypes = (app: UaAppWire): number => app.pushTypesByUser['any-user-id'];

export const installReport: UaAppReportWire = { kind: 'install', device: 'iphone' };
export const failureReport: UaAppReportWire = { kind: 'push_enable_failed', device: 'windows', reason: 'blocked' };
// @ts-expect-error a failure names its reason
export const failureWithoutReason: UaAppReportWire = { kind: 'push_enable_failed', device: 'windows' };
// @ts-expect-error an install has no reason
export const installWithReason: UaAppReportWire = { kind: 'install', device: 'iphone', reason: 'blocked' };
export const frozenPair = (pair: UaSeriesPairWire): void => {
  // @ts-expect-error wire arrays are readonly
  pair.current.push(1);
};
export const frozenEsign = (esign: UaEsignWire): void => {
  // @ts-expect-error per-day outcome arrays are readonly
  esign.byDay.sent.push(1);
};

let failures = 0;
const equal = <T>(actual: T, expected: T, message: string): void => {
  if (actual === expected) return;
  failures += 1;
  console.error(`  FAIL  ${message}: expected ${String(expected)}, got ${String(actual)}`);
};

equal(uaActiveMinDays(1), 1, 'one-day mtd window');
equal(uaActiveMinDays(2), 2, 'two-day window');
equal(uaActiveMinDays(7), 3, '7d');
equal(uaActiveMinDays(30), 10, '30d');
equal(uaActiveMinDays(31), 11, '31-day mtd');

equal(uaActivityBucketOf(0, 1), 'inactive', 'zero days is inactive even when threshold is 1');
equal(uaActivityBucketOf(1, 1), 'active', 'one active day on a one-day window');
equal(uaActivityBucketOf(2, 3), 'low', 'below threshold');
equal(uaActivityBucketOf(3, 3), 'active', 'at threshold');

equal(UA_METRICS.join(','), 'logins,pccPushes,referralResponses,eligibilityChecks,cortexQuestions,messages,notifications,dashboardViews,referralOpens,reportRuns,reportExports,dischargePlanUpdates,pdpmCaseOpens', 'metric order');
equal(UA_CARDS.join(','), 'logins,activeDays,referralOpens,pccPushes,referralResponses,eligibilityChecks,cortexQuestions,messages,notifications,dashboardViews,reportRuns,reportExports,dischargePlanUpdates,pdpmCaseOpens,esignRequests,appInstalls,appNotifications', 'card order');
equal(new Set(UA_CARDS).size, UA_CARDS.length, 'card ids are distinct');
equal(UA_ADDED_METRICS.join(','), 'reportRuns,reportExports,dischargePlanUpdates,pdpmCaseOpens', 'metrics an older server omits');
equal(UA_COLLECTING_SINCE_METRICS.join(','), 'logins,cortexQuestions,notifications,dashboardViews', 'collectingSince metrics are frozen');
equal(UA_CORTEX_CONTEXTS.join(','), 'referral,pdpm,pre_auth,report_builder', 'cortex context order');
equal(UA_DASHBOARD_IDS.join(','), 'manager,kpi,complai,mds,corporate_overview,bed_board,trends,kpi_reports', 'dashboard order');
equal(UA_ESIGN_OUTCOMES.join(','), 'sent,notDelivered,cancelled,notSent', 'e-sign outcome order');
equal(UA_APP_DEVICES.join(','), 'iphone,ipad,android,other_mobile,mac,windows,other_computer', 'app device order');
equal(UA_PUSH_FAILURE_REASONS.join(','), 'blocked,unsupported,timeout,not_saved', 'push failure reason order');
equal(UA_PUSH_TYPES.join(','), 'newReferral,newMessageFromHospital,newMessageFromClient,unhandledReferralAlert,notifyOnComment,notifyOnStatusChange', 'push type order');
equal(UA_EXPORT_KINDS.join(','), 'kpi,trends,referrals_summary,referral_conversions,adt,average_los,triple_check,uda_audit,census,assessment_type,hospital_tracker,bed_setup,drug_quote,global_adt', 'export kind order');
const storedKeys: readonly string[] = [...UA_CORTEX_CONTEXTS, ...UA_DASHBOARD_IDS, ...UA_EXPORT_KINDS];
equal([UA_UNSPECIFIED, UA_OTHER, UA_UNNAMED_REPORT].some((sentinel) => storedKeys.includes(sentinel)), false, 'sentinels never collide with a key');

const count = (current: number): { current: number; previous: number } => ({ current, previous: 1 });
const folded = uaFoldBreakdown({ pdpm: count(1), newer: count(2), other: count(3), unspecified: count(4) }, UA_CORTEX_CONTEXTS);
equal(Object.keys(folded).sort().join(','), 'other,pdpm,unspecified', 'folded keys');
equal(`${folded.pdpm?.current}/${folded.pdpm?.previous}`, '1/1', 'a known key keeps its count');
equal(`${folded.other?.current}/${folded.other?.previous}`, '5/2', 'unknown keys fold into other');
equal(`${folded.unspecified?.current}/${folded.unspecified?.previous}`, '4/1', 'unknown keys never fold into unspecified');
equal(Object.keys(uaFoldBreakdown(undefined, UA_CORTEX_CONTEXTS)).length, 0, 'an absent map folds to empty');
const withNullCount = JSON.parse('{"pdpm":null,"referral":{"current":2,"previous":0}}') as Partial<Record<string, { current: number; previous: number }>>;
equal(Object.keys(uaFoldBreakdown(withNullCount, UA_CORTEX_CONTEXTS)).join(','), 'referral', 'a null count is skipped, not thrown on');
equal(uaBreakdownKeyOf(null, UA_CORTEX_CONTEXTS), UA_UNSPECIFIED, 'null detail is unspecified');
equal(uaBreakdownKeyOf(undefined, UA_CORTEX_CONTEXTS), UA_UNSPECIFIED, 'undefined detail is unspecified');
equal(uaBreakdownKeyOf(UA_UNSPECIFIED, UA_CORTEX_CONTEXTS), UA_UNSPECIFIED, 'stored unspecified stays unspecified');
equal(uaBreakdownKeyOf('pdpm', UA_CORTEX_CONTEXTS), 'pdpm', 'a known detail keeps its key');
equal(uaBreakdownKeyOf('newer', UA_CORTEX_CONTEXTS), UA_OTHER, 'an unknown detail is other');
equal(uaBreakdownKeyOf(UA_OTHER, UA_CORTEX_CONTEXTS), UA_OTHER, 'stored other stays other');
equal(UA_LIVE_ONLY_METRICS.every((m) => (UA_METRICS as readonly string[]).includes(m)), true, 'live-only metrics are metrics');

equal([141, 142, 144, 145, 133, 132, 134, 135, 136, 151, 152].map(uaRoleGroupOf).join(','),
  'admissions,admissions,clinical,clinical,clinical,mds,mds,mds,mds,management,management', 'role groups');
const UNGROUPED_ROLES: readonly string[] = [
  'ROLE_NUMBER_MINIMAL_CI', 'ROLE_NUMBER_SNF_ADMIN', 'ROLE_NUMBER_GLOBAL_ADMIN', 'ROLE_NUMBER_SUPER_ADMIN_MIN', 'ROLE_NUMBER_SUPER_ADMIN_MAX',
];
for (const [name, value] of Object.entries(roles)) {
  if (typeof value === 'number') equal(uaRoleGroupOf(value) === null, UNGROUPED_ROLES.includes(name), `${name} has a group or is listed as ungrouped`);
}
equal([177, 190, 701, 900, 131, null, undefined].map(uaRoleGroupOf).every((group) => group === null), true, 'roles outside the named groups');
equal(UA_ROLE_GROUPS.join(','), 'admissions,clinical,mds,management', 'selectable groups');

if (failures > 0) {
  console.error(`${failures} userAnalytics contract check(s) failed`);
  process.exit(1);
}
console.log('userAnalytics contract checks passed');
