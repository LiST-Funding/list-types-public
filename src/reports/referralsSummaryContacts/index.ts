// Contact filters on Referrals Summary (physician, social worker, hospital): the wire contract shared by
// WorkflowServer and Workflow-Front. Values are free-text names as received on the referral.

// Each key is also the request field holding that filter's picked names.
export const CONTACT_FILTER_KEYS = ['physicians', 'socialWorkers', 'hospitals'] as const;
export type ContactFilterKey = (typeof CONTACT_FILTER_KEYS)[number];

// Response field carrying each filter's option list. Indexed by ContactFilterKey, so a new key needs its field here.
export const CONTACT_OPTIONS_FIELDS = {
  physicians: 'physicianOptions',
  socialWorkers: 'socialWorkerOptions',
  hospitals: 'hospitalOptions',
} as const;
export type ContactOptionsField = (typeof CONTACT_OPTIONS_FIELDS)[ContactFilterKey];

// One more pick, or a longer name, is a 400.
export const MAX_CONTACT_FILTER_PICKS = 100;
export const MAX_CONTACT_FILTER_LENGTH = 200;
