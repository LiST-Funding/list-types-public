import { ListStatusType } from "./listStatus/listStatus";

/**
 * @deprecated aim to use ListStatus from /listStatus.ts instead of ListPatientStatus
 */
export enum ListPatientStatus {
  Accepted = 'accepted',
  Received = 'received',
  Interested = 'interested',
  Declined = 'declined',
  Selected = 'selected',
  NotSelected = 'not-selected',
  Cancelled = 'cancelled',
  New = 'new',
  Admitted = 'admitted',
  ReAdmitted = 're-admitted',
}

export interface SnfPatientResponseHistoryItemAllScripts {
  contactName: string;
  responseReceivedTime: string;
  responseText: string;
  reason: string;
  comment: string;
}

export interface SnfPatientResponseHistoryItemBase {
    fromHospital?: boolean;
  fromSite?: boolean;

  /**sender name */
  sentFrom: string
  /**rciver name if provided */
  sentTo: string;
  /** the original status value */
  messageStatus: string
  /**original timestamp as displayed in the EHR */
  timestamp: string;
  /** ISO UTC Date */
  timestampDate: string;
  /**file names if attached to the message */
  files?: string[];
  listStatus?: ListPatientStatus; //ListStatusType;;
  /** the message text */
  comment:string;
}

export interface SnfPatientResponseHistoryItemEpic  extends SnfPatientResponseHistoryItemBase {


  //*Epic specific fields */
    messageTexts: string[],
  unhandledTds: string[],
  rawMessage: string;
}

export interface SnfPatientResponseHistoryItemEnsocare extends SnfPatientResponseHistoryItemBase {

  //*Ensocare specific fields */
  /** responseReasons descriptions of an inquiry response (e.g. "No bed available") */
  reasons?: string[];
  /** the EHR id of the source item (inquiryResponse id / clinicalDocument id), stringified */
  ehrMessageId?: string;
}
  
export interface SnfPatientSite {
  _id?: string;
  siteName: string;
  listSiteName: string;
  listSiteId: number;
  regionId?: number;
  siteStatus: string;
  listSiteStatus: string; //ListStatusType;;
  lastSiteStatusDate?: Date;
  hospitalStatus: string;
  listHospitalStatus: string; //ListStatusType;; 
  lastHospitalStatusDate?: Date;
  ehrSiteReadStatus?: boolean;
  listStatus: string; //ListStatusType;;
  ehrRequestStatus:string;
  /** the identifier the EHR uses to identify and respond to this site's referral/request.
   * this is not the EHR Site ID! its the id taht asociate the enry/row/item of this patient to that site.
   * ensocare calls it "referralId" (which is per a site referral, multiple sites for the same referral will have different referral IDs,
   * allscripts calls it "connectionId*/
  ehrReferralIdOfSite?: string;
  /** the change detection state of this site, a string the scraper builds from what the EHR shows (MorCare: format v1).
   * the server only stores it and compares it by equality, it never parses it. */
  ehrSiteState?: string;
  srcReadStatus: string;
  responseStatus: string;
  // FK to internal_decline_reasons._id. Null once the reason is cleared or deleted.
  internalDeclineReasonId?: string | null;
  lastActivityDate: string;
  respondByDate:string
  assigned: string;
  naviHospitalStatus?: string;
  responseHistories: (SnfPatientResponseHistoryItemAllScripts | SnfPatientResponseHistoryItemEpic | SnfPatientResponseHistoryItemEnsocare)[];
  displayStatus: string;
  
  userStatus: string;
  userStatusDate: Date;
  userStatusBy: string;
  userStatusByUsername: string;
  userStatusSnapshot?: string;
  userHospitalStatus?: string;
  userHospitalStatusDate?: Date;
  userHospitalStatusBy?: string;
  userHospitalStatusByUsername?: string;
  userHospitalStatusSnapshot?: string;

  userStatusHistory: {
    fromStatus: string;
    fromUserStatus: string;
    status: string;
    byUser?: string;
    byUsername?: string;
    date: Date;
    side?: 'snf' | 'hospital';
    automated?: boolean;
    fromUserStatusByUsername?: string;
    fromUserStatusDate?: Date;
    toStatus?: string;
  }[];
  firstPostingDate: Date;
  isArchived?: boolean;
  isArchivedOnDate?: Date;
  isArchivedByUser?: {
    isArchived: boolean;
    userId?: string;
    userName?: string;
    date: Date;
    siteStatusSnapshot?: string;
    hospitalStatusSnapshot?: string;
    automated?: boolean;
    archivedDate?: Date;
    archivedUserId?: string;
    archivedUserName?: string;
  };
  lastSeenOnEhrDate?: Date;

  //Aidin Fields
  isClosed?: boolean;

}