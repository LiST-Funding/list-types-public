export const UA_PERIODS = ['7d', '30d', 'mtd'] as const;
export type UaPeriod = (typeof UA_PERIODS)[number];

export const UA_METRICS = [
  'logins', 'pccPushes', 'referralResponses', 'eligibilityChecks', 'cortexQuestions', 'messages', 'notifications', 'dashboardViews',
] as const;
export type UaMetric = (typeof UA_METRICS)[number];

export const UA_MAX_FACILITY_IDS = 200;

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
  lastActiveAt: string | null;
  lastLoginAt: string | null;
  activeDays: number;
  metrics: Record<UaMetric, UaCountWire>;
  series: Record<UaMetric, number[]>;
  medianResponseMs: UaMedianWire;
  notificationsByChannel: { email: number; sms: number };
}

export interface UaResponseWire {
  period: UaPeriod;
  collectingSince: string;
  days: string[];
  previousDays: string[];
  totals: Record<UaMetric, UaCountWire>;
  series: Record<UaMetric, { current: number[]; previous: number[] }>;
  medianResponseMs: UaMedianWire;
  heatmaps: { messagesByWeekdayHour: number[][]; eligibilityByDay: number[] };
  activeDaysBuckets: { active: number; low: number; inactive: number };
  cortexAdoption: { users: number; of: number };
  notifications: { emailPerUserPerDay: number; smsPerUserPerDay: number };
  rows: UaUserRowWire[];
}
