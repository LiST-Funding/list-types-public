import type { UaCardId } from '../reports/userAnalytics';

/** Defines the configuration for an external account stored in secret manager */
export interface ExternalAccountConfig {
  /** The service string that displays in the UI */
  displayName: string;

  /** The type which the credentials are stored under in the secret manager (e.g. "Aidin", "PCC") */
  type: string;

  /** The task type that is used for login validation (e.g. "referralResponse") */
  loginTaskType: string;

  /** The task subtype which is used for the credential check task (e.g. "login", "checkLogin") */
  loginTaskSubType?: string;

  /** Whether this account is visible for credential updates in the UI */
  isEnabled: boolean;
}

export interface RegionNewVersionPages {
  jobInfo?: boolean;
  referralResponseReport?: boolean;
  /** Opt-in: true shows the new Hospital Tracker page; absent or false keeps the old one. */
  hospitalTracker?: boolean;
}

/** Defines which system srcTypes are enabled for the referral response feature */
export type RegionReferralResponse = Record<string, boolean>;

/** Defines the external accounts that are enabled to be stored in secret manager */
export type RegionExternalAccounts = Record<string, ExternalAccountConfig>;

/** Defines region-specific feature flags and configurations */
export interface RegionUiSettings {
  newVersionPages?: RegionNewVersionPages;

  /** Defines which system srcTypes are enabled for the referral response feature */
  referralResponse?: RegionReferralResponse;

  /** Defines the external accounts that are enabled to be stored in secret manager */
  externalAccounts?: RegionExternalAccounts;

  /** Whether SMS is available for this region (drives client SMS UI visibility). Absent/false ⇒ unavailable. */
  smsEnabled?: boolean;

  /**
   * Whether internal decline reasons are available to this region — the admin catalog
   * governs which reasons exist, this governs whether the feature is offered at all.
   * Absent/false ⇒ unavailable, which is the default for every region: nothing writes
   * this key until an admin toggles it, so it must be read with `=== true`.
   */
  internalDeclineReasonsEnabled?: boolean;

  /** Whether the AI decision logic UI is shown for this region. Display gate only — the AI pipeline runs regardless. Absent ⇒ disabled. */
  aiDecisionLogicEnabled?: boolean;

  /** User Analytics cards this region does not show. Absent = never saved: every card is hidden; an empty list shows every card. Display only, not an access gate. Stored as sent; readers ignore ids outside UA_CARDS. */
  userAnalyticsHiddenCards?: readonly UaCardId[];
}
