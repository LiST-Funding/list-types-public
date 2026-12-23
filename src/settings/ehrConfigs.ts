import { EXECUTING_ACCOUNT_MODE, type ExecutingAccountMode } from "../tasks/referralResponse/constants";

export interface AutoReLoginConfig {
  autoReLoginEnabled?: boolean;
  autoReLoginTime?: number;
  autoReLoginMaxAttempts?: number;
  autoReLoginMaxAttemptsTimeRange?: number;
}

export interface BaseEhrConfig {
  // General EHR fields
  fullUrl: string;
  loginPage: string;
  userDataDir: string;
  srcType: string;
  shouldLoadMore: boolean;
  browserAlertsToApprove?: string[];
  timeForAlert?: number;
  /**
   * @deprecated No longer read. The search runs unless `disableSearch` is true.
   * To be removed from configs by a cleanup migration.
   */
  shouldSearch?: boolean;
  /** Epic only: `true` skips the In Basket search, which runs by default. */
  disableSearch?: boolean;
  /** Epic only: `true` brings back the old behavior of dropping Done rows instead of processing them. */
  disableDoneRowsProcessing?: boolean;

  // SNF user fields
  snfAccountName: string;
  /** number in every ehr_config doc; half of the unique {name, config.snfAccountId} index */
  snfAccountId: number;

  // Credentials
  accountId: string;
  accountPassword: string;

  // Auto re-login fields (optional)
  autoReLoginEnabled?: boolean;
  autoReLoginTime?: number;
  autoReLoginMaxAttempts?: number;
  autoReLoginMaxAttemptsTimeRange?: number;
}

export interface EpicEhrConfig extends BaseEhrConfig {
  refreshListButtonId?: string;
  requestType: string;
  /** mixed in the DB: a single string on some sites, a list on others */
  reportType: string | string[];
  markAsUnReadId: string;
  /** explicitly null on some sites, so null is meaningful and not "missing" */
  listFrameButtonsBarSelector?: string | null;
  responseIsFromHospital_sentFromStrings?: string[];
  responseIsFromHospital_sentToStrings?: string[];
  responseIsFromSite_sentFromStrings?: string[];
  responseIsFromSite_sentToStrings?: string[];
}

export interface EnsocareEhrConfig extends BaseEhrConfig {
  ensocareProviderId: string;
}

export type EhrConfigDocument = BaseEhrConfig | EpicEhrConfig | EnsocareEhrConfig;

/**
 * ehrConfig document of a referral-response process (e.g. "aidinResponse", "ensocareResponse").
 * Extends the srcType's own config document — a response config carries all the fields of its
 * srcType (e.g. `ensocareProviderId` for Ensocare) plus the response-specific fields.
 */
export type ResponseEhrConfigDocument = EhrConfigDocument & {
    /** How the response process pulls tasks and which account executes them. */
    executingAccountMode: ExecutingAccountMode;
};

export { EXECUTING_ACCOUNT_MODE };
export type { ExecutingAccountMode };
