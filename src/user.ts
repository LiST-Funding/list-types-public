import { EhrType } from "./ehr";
import { ListPatientStatus } from "./patient";


export interface User {
  _id?: string;
  email: string;
  userName: string;
  password: string;
  role: UserRoleName;
  roleNumber: number;
  privateName: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  /** True once the user has verified `phoneNumber` via an OTP code. Reset to
   *  false whenever `phoneNumber` changes. Gates SMS notification delivery. */
  phoneVerified?: boolean;
  CompanyName: string;
  settings: UserSettings;
  ehrCredentials: Partial<Record<EhrType, UserEhrCredential>>;
  meta?: UserMeta;
  deleted?: boolean;
  regionId?: number;

}

export interface UserEhrCredential {
  username: string;
  password: string;
}

export interface UserSettings {
  allFacilities: boolean;
  respondToEhrEnabled?: boolean;
  receiveDoNotAcceptNotification: boolean;
  facilities: number[];
  patientsFilters: UserPatientFilters;
  regionId?: number;
  notificationPreferences: UserNotificationPreferences;
  uiSettings: UiSettings;
}

export interface NotifyOnCommentPreference {
  enabled: boolean;
  delivery: string[];
}

export type NotifyOnStatusChangePreference = NotifyOnCommentPreference;

export interface UserNotificationPreferences {
  notifyOnComment?: NotifyOnCommentPreference;
  notifyOnStatusChange?: NotifyOnStatusChangePreference;
}

export interface UiSettings {
    newVersionPages: NewVersionPages;
}

export interface NewVersionPages {
    jobInfo: boolean;
}

export interface UserPatientFilters {
  status: ListPatientStatus[];
}

export enum UserRoleName {
  SuperAdmin = 'Super Admin',
  Admin = 'Admin',
  
  /**
   * Snfs role represent a user that manages SNF patients and interactions within the system.
   */
  Snfs = 'Snfs',
  
  /**
   * User with Worker role represent a user used as a tool to perform tasks or general actions in the system.
   * that has regular user permissions but is not associated with a human operator.
   */
  Worker = 'Worker',
  GatewAI = 'GatewAI',

}

export interface UserMeta {
  pcc: {
    PW: string;
    User: string;
  }
}