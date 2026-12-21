export const ROLE_NUMBER_MINIMAL_CI = 131; // Minimal CI (referrals only; not offered on the Users page)
export const ROLE_NUMBER_TRIPLE_CHECK = 132; // MDS - triple check
export const ROLE_NUMBER_SOCIAL_WORKER = 133; // Social Services
export const ROLE_NUMBER_MDS_REGIONAL = 134; // MDS Regional
export const ROLE_NUMBER_MDS_NURSE = 135; // MDS Nurse
export const ROLE_NUMBER_MDS_COORDINATOR = 136; // MDS Coordinator (MDS Nurse plus PDPM and Pre-Authorizations)
export const ROLE_NUMBER_CI = 141; // CI/Liason (Full Access)
export const ROLE_NUMBER_CLINICAL_CI = 142; // Clinical + Admissions (Clinical and CI merged)
export const ROLE_NUMBER_CLINICAL = 144; // Clinical
export const ROLE_NUMBER_CLINICAL_MANAGER = 145; // Clinical Manager (Manage Users)
export const ROLE_NUMBER_ADMINISTRATOR = 151; // Administrator (Reports Only)
export const ROLE_NUMBER_CI_MANAGER = 152; // Manager (Admin Access + Second Approval + Extra Reports)
export const ROLE_NUMBER_SNF_ADMIN = 177;
export const ROLE_NUMBER_GLOBAL_ADMIN = 190; // Global Admin (cross-region portal; region-admin page set)
export const ROLE_NUMBER_SUPER_ADMIN_MIN = 701;
export const ROLE_NUMBER_SUPER_ADMIN_MAX = 900;

export function isSuperAdmin(roleNumber?: number | null): boolean {
  if (roleNumber == null) return false;
  return roleNumber >= ROLE_NUMBER_SUPER_ADMIN_MIN && roleNumber <= ROLE_NUMBER_SUPER_ADMIN_MAX;
}

// Exactly the SNF-admin tier (177) — not super-admin, not the lower manager roles.
export function isSnfAdmin(roleNumber?: number | null): boolean {
  if (roleNumber == null) return false;
  return roleNumber === ROLE_NUMBER_SNF_ADMIN;
}

// Exactly the Global Admin tier (190). Not part of `isAdmin`: it gets the
// region-admin page set, not the full admin one.
export function isGlobalAdmin(roleNumber?: number | null): boolean {
  if (roleNumber == null) return false;
  return roleNumber === ROLE_NUMBER_GLOBAL_ADMIN;
}

export function isAdmin(roleNumber?: number | null): boolean {
  if (roleNumber == null) return false;
  return (
    isSuperAdmin(roleNumber) ||
    roleNumber === ROLE_NUMBER_SNF_ADMIN ||
    roleNumber === ROLE_NUMBER_CI_MANAGER
  );
}

export function isReportsAdmin(roleNumber?: number | null): boolean {
  if (roleNumber == null) return false;
  return (
    isSuperAdmin(roleNumber) ||
    roleNumber === ROLE_NUMBER_SNF_ADMIN ||
    roleNumber === ROLE_NUMBER_CI_MANAGER ||
    roleNumber === ROLE_NUMBER_ADMINISTRATOR ||
    roleNumber === ROLE_NUMBER_CLINICAL_MANAGER
  );
}

// Authorization for managing another user's stored EHR credentials (SNF-370):
// the SNF-admin tier (177) and every higher role number may act on a foreign
// user's credentials. Every role below 177 is excluded — CI (141), Clinical
// (144), Clinical Manager (145), Administrator (151) and Manager (152). This is
// NOT a subset of `isAdmin`: `isAdmin` allows the Manager (152) tier this
// excludes, while this allows any role >= 177 that `isAdmin` does not.
export function canManageUserCredentials(roleNumber?: number | null): boolean {
  if (roleNumber == null) return false;
  return roleNumber >= ROLE_NUMBER_SNF_ADMIN;
}

// Who may manage integration API keys / secrets (e.g. the Approved Admissions
// eligibility key, SNF-383). Same SNF-admin tier (177+) as credential management,
// but a distinct capability so the two can diverge later without coupling.
export function canManageIntegrationApiKey(roleNumber?: number | null): boolean {
  if (roleNumber == null) return false;
  return roleNumber >= ROLE_NUMBER_SNF_ADMIN;
}
