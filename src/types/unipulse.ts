export type CampusCategory =
  | 'Lecture Hall'
  | 'Lab'
  | 'Power'
  | 'Water'
  | 'Wi-Fi';

export type CampusStatus =
  | 'Available'
  | 'In Session'
  | 'Fault Reported'
  | 'In Progress'
  | 'Resolved';

export type ApiConnectionMode = 'live' | 'demo';

export interface CampusItem {
  id: string;
  locationName: string;
  zone?: string;
  category: CampusCategory;
  status: CampusStatus;
  note: string;
  reportedBy?: string;
  photoUrl?: string;
  updatedAt: string;
}

export interface CreateReportPayload {
  locationName: string;
  zone?: string;
  category: CampusCategory;
  status: CampusStatus;
  note: string;
  reportedBy?: string;
  photoUrl?: string;
}

export interface UpdateReportStatusPayload {
  status: CampusStatus;
  note?: string;
}

export interface ApiState {
  mode: ApiConnectionMode;
  apiBaseUrl: string;
  awsRegion: string;
  lastError: string | null;
  lastCheckedAt: string | null;
}

export const CAMPUS_CATEGORIES: CampusCategory[] = [
  'Lecture Hall',
  'Lab',
  'Power',
  'Water',
  'Wi-Fi',
];

export const CAMPUS_STATUSES: CampusStatus[] = [
  'Available',
  'In Session',
  'Fault Reported',
  'In Progress',
  'Resolved',
];

export const REPORTABLE_STATUSES: CampusStatus[] = [
  'Available',
  'In Session',
  'Fault Reported',
  'Resolved',
];
