
export type ItemReportType = 'lost' | 'found';

export type ItemCategory =
  | 'electronics'
  | 'accessories'
  | 'bags'
  | 'documents'
  | 'clothing'
  | 'miscellaneous';

export type ItemStatus =
  | 'active'
  | 'matching'
  | 'claim_pending'
  | 'resolved';

export type ReportScope = 'campus' | 'public';

export type LocationVisibility = 'approximate' | 'authorized_exact';

export type LocationAccuracy = 'exact' | 'approximate' | 'manual';

export type ConfidenceTier = 'strong' | 'moderate' | 'possible';

export type RecoveryRequestStatus =
  | 'pending_verification'
  | 'under_review'
  | 'meetup_scheduled'
  | 'approved'
  | 'returned'
  | 'declined';

export type NotificationType =
  | 'match_found'
  | 'recovery_update'
  | 'verification_needed'
  | 'system';

export type AppView =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'explore-map'
  | 'report-lost'
  | 'report-found';

export type DashboardTab =
  | 'overview'
  | 'explore-map'
  | 'my-lost'
  | 'my-found'
  | 'matches'
  | 'notifications'
  | 'recovery'
  | 'profile'
  | 'settings';

export interface UserPreferences {
  defaultScope: ReportScope;
  publicLocationPrivacy: boolean;
  matchNotifications: boolean;
  recoveryNotifications: boolean;
}

export interface ReportedItem {
  id: string;
  type: ItemReportType;
  title: string;
  category: ItemCategory;
  description: string;
  location: string;
  locationName: string;
  approximateLocation: string;
  latitude?: number;
  longitude?: number;
  locationVisibility: LocationVisibility;
  locationAccuracy: LocationAccuracy;
  scope: ReportScope;
  date: string;
  imageUrl: string;
  status: ItemStatus;
  ownerId: string;
  reporterName: string;
  createdAt: string;
  /**
   * Private verification clue supplied by owner/finder.
   * Never exposed in public listings or candidate previews.
   */
  privateClue?: string;
  tags: string[];
  colorTone?: string;
}

export interface MatchAttribute {
  label: string;
  detail: string;
  weight: 'high' | 'medium' | 'supporting';
  matched: boolean;
}

export interface MatchCandidate {
  id: string;
  sourceItemId: string;
  candidateItemId: string;
  score: number;
  tier: ConfidenceTier;
  summary: string;
  attributes: MatchAttribute[];
  status: 'unreviewed' | 'saved' | 'claim_requested' | 'dismissed';
  ownershipVerified: boolean;
  analyzedAt: string;
}

export interface RecoveryRequest {
  id: string;
  matchId: string;
  lostItemId: string;
  foundItemId: string;
  direction: 'outgoing' | 'incoming';
  counterpartyName: string;
  status: RecoveryRequestStatus;
  verificationPrompt: string;
  submittedClueResponse: string;
  meetupLocation?: string;
  updatedAt: string;
  notes: string;
}

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetTab: DashboardTab;
  relatedId?: string;
}

export interface ActivityEntry {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  accent: 'blue' | 'green' | 'yellow' | 'red';
}

export interface NewItemFormPayload {
  type: ItemReportType;
  title: string;
  category: ItemCategory;
  description: string;
  location: string;
  locationName: string;
  latitude?: number;
  longitude?: number;
  locationAccuracy: LocationAccuracy;
  locationVisibility: LocationVisibility;
  scope: ReportScope;
  date: string;
  imageUrl: string;
  privateClue: string;
}

export interface IntegrationStatus {
  auth: {
    provider: string;
    connected: boolean;
    modeLabel: string;
  };
  storage: {
    provider: string;
    connected: boolean;
    modeLabel: string;
  };
  aiMatching: {
    provider: string;
    connected: boolean;
    modeLabel: string;
  };
  maps: {
    provider: string;
    connected: boolean;
    modeLabel: string;
  };
}
