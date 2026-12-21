// Run with `npm run check:userAnalytics`. Each @ts-expect-error must stay an error: if a shape loosens, the unused directive fails the check.
import {
  UA_LIVE_ONLY_METRICS,
  UA_METRICS,
  UA_UNSPECIFIED,
  UaActivityBucket,
  UaBreakdownsWire,
  UaBuildingsWire,
  UaCortexContext,
  UaDashboardId,
  UaErrorWire,
  UaLiveOnlyMetric,
  UaMetric,
  UaPeriod,
  UA_ROLE_GROUPS,
  uaRoleGroupOf,
  UaRequestWire,
  UaSeriesPairWire,
  uaActiveMinDays,
  uaActivityBucketOf,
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
assertType<Equal<UaDashboardId, 'manager' | 'kpi' | 'complai' | 'mds' | 'corporate_overview' | 'bed_board' | 'trends' | 'kpis'>>();

const selectedFacilities: ReadonlyArray<number> = [1, 2];
export const readonlyRequest: UaRequestWire = { period: '30d', facilityIds: selectedFacilities };

const mutableSeries: number[] = [0, 1];
export const builtPair: UaSeriesPairWire = { current: mutableSeries, previous: mutableSeries };

export const unavailableBuildings: UaBuildingsWire = { rows: [], notSending: [], unavailable: true };
export const outOfScope: UaErrorWire = { error: 'No access to facility', code: 'facility_out_of_scope' };

export const partialBreakdowns: UaBreakdownsWire = {
  cortexByContext: { pdpm: { current: 1, previous: 0 }, [UA_UNSPECIFIED]: { current: 2, previous: 3 } },
  dashboardsById: {},
};
// @ts-expect-error cortex context is a closed union
export const badContext: UaBreakdownsWire = { cortexByContext: { complai: { current: 1, previous: 0 } }, dashboardsById: {} };
// @ts-expect-error period is a closed union
export const badPeriod: UaRequestWire = { period: '90d' };
// @ts-expect-error error code is a closed literal
export const badCode: UaErrorWire = { error: 'x', code: 'forbidden' };
export const frozenPair = (pair: UaSeriesPairWire): void => {
  // @ts-expect-error wire arrays are readonly
  pair.current.push(1);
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

equal(UA_METRICS.join(','), 'logins,pccPushes,referralResponses,eligibilityChecks,cortexQuestions,messages,notifications,dashboardViews,referralOpens,reportRuns,reportExports,dischargePlanUpdates,pdpmCaseOpens', 'card order');
equal(UA_LIVE_ONLY_METRICS.every((m) => (UA_METRICS as readonly string[]).includes(m)), true, 'live-only metrics are metrics');

equal([141, 142, 144, 133, 136, 132, 151, 152].map(uaRoleGroupOf).join(','), 'admissions,admissions,clinical,clinical,mds,mds,management,management', 'role groups');
equal([177, 131, null, undefined].map(uaRoleGroupOf).join(','), 'other,other,other,other', 'roles outside the named groups');
equal(UA_ROLE_GROUPS.includes(uaRoleGroupOf(701)), true, 'every role lands in a listed group');

if (failures > 0) {
  console.error(`${failures} userAnalytics contract check(s) failed`);
  process.exit(1);
}
console.log('userAnalytics contract checks passed');
