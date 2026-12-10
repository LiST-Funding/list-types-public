export const UA_PERIODS = ['7d', '30d', 'mtd'] as const;
export type UaPeriod = (typeof UA_PERIODS)[number];

export const UA_METRICS = [
  'logins', 'pccPushes', 'referralResponses', 'eligibilityChecks', 'cortexQuestions', 'messages', 'notifications', 'dashboardViews',
  'referralOpens',
] as const;
export type UaMetric = (typeof UA_METRICS)[number];

export const UA_MAX_FACILITY_IDS = 200;

export const UA_ACTIVITY_BUCKETS = ['active', 'low', 'inactive'] as const;
export type UaActivityBucket = (typeof UA_ACTIVITY_BUCKETS)[number];

export const UA_ACTIVE_MIN_DAYS_FLOOR = 2;
export const UA_ACTIVE_DAY_SHARE = 1 / 3;

export function uaActiveMinDays(dayCount: number): number {
  return Math.max(UA_ACTIVE_MIN_DAYS_FLOOR, Math.ceil(dayCount * UA_ACTIVE_DAY_SHARE));
}

export function uaActivityBucketOf(activeDays: number, activeMinDays: number): UaActivityBucket {
  if (activeDays <= 0) return 'inactive';
  return activeDays >= activeMinDays ? 'active' : 'low';
}

export const UA_HEATMAP_FIRST_HOUR = 7;
export const UA_HEATMAP_HOURS = 13;

export type UaDayKey = string;
export type UaIsoInstant = string;

export interface UaRequestWire {
  period: UaPeriod;
  facilityIds?: number[];
}

export interface UaCountWire {
  current: number;
  previous: number;
}

export interface UaMedianWire {
  current: number | null;
  previous: number | null;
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
  series: Record<UaMetric, number[]>;
  medianResponseMs: UaMedianWire;
  notificationsByChannel: { email: number; sms: number };
}

export interface UaBuildingRowWire {
  facilityId: number;
  facility: string;
  pushes: UaCountWire;
  residents: number;
  staff: number;
  lastPushAt: UaIsoInstant | null;
}

// lastPushAt null = no delivered push in the lookback window.
export interface UaQuietBuildingWire {
  facilityId: number;
  facility: string;
  lastPushAt: UaIsoInstant | null;
}

export interface UaBuildingsWire {
  rows: UaBuildingRowWire[];
  notSending: UaQuietBuildingWire[];
}

export interface UaResponseWire {
  period: UaPeriod;
  collectingSince: UaDayKey;
  days: UaDayKey[];
  previousDays: UaDayKey[];
  totals: Record<UaMetric, UaCountWire>;
  series: Record<UaMetric, { current: number[]; previous: number[] }>;
  medianResponseMs: UaMedianWire;
  heatmaps: { messagesByWeekdayHour: number[][]; eligibilityByDay: number[] };
  activeMinDays: number;
  activeDaysBuckets: Record<UaActivityBucket, number>;
  cortexAdoption: { users: number; of: number };
  notifications: { emailPerUserPerDay: number; smsPerUserPerDay: number };
  rows: UaUserRowWire[];
  buildings: UaBuildingsWire;
}
