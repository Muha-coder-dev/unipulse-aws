export type UserRole = 'student' | 'admin' | 'park_admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
}

export interface AuthSession {
  user: AuthUser;
  jwtToken: string;
  provider: 'cognito' | 'local';
  expiresAt: string;
}

export type FaultCategory =
  | 'Dead Bulbs / Lighting'
  | 'Broken Fan / AC'
  | 'Faulty Socket'
  | 'Projector / PA'
  | 'Water / Plumbing';

export type VenueCategory = 'Lecture Hall' | 'Theatre' | 'Lab' | 'Study Library';

export type VenueStatus = 'Available' | 'In Session';

export type FaultStatus = 'Fault Reported' | 'In Progress' | 'Resolved';

export type CampusStatus = VenueStatus | FaultStatus;

export type FaultPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface VenueItem {
  id: string;
  kind: 'venue';
  locationName: string;
  zone: string;
  category: VenueCategory;
  status: VenueStatus;
  capacity?: number;
  imageUrl?: string;
  scheduledCourse: string;
  nextReadingWindow: string;
  note: string;
  updatedBy: string;
  updatedAt: string;
}

export interface FaultItem {
  id: string;
  kind: 'fault';
  locationName: string;
  zone: string;
  category: FaultCategory;
  status: FaultStatus;
  priority: FaultPriority;
  note: string;
  reportedBy: string;
  photoUrl?: string;
  whatsappAlertEnabled?: boolean;
  whatsappPhone?: string;
  snsAlertClosed?: boolean;
  updatedAt: string;
}

export type PulseItem = VenueItem | FaultItem;

export interface UpdateVenueStatusPayload {
  status: VenueStatus;
  nextReadingWindow?: string;
  note?: string;
  updatedBy?: string;
}

export interface CreateFaultPayload {
  locationName: string;
  zone?: string;
  category: FaultCategory;
  priority: FaultPriority;
  note: string;
  reportedBy?: string;
  photoUrl?: string;
  whatsappAlertEnabled?: boolean;
  whatsappPhone?: string;
}

export interface UpdateFaultStatusPayload {
  status: FaultStatus;
  note?: string;
}

export interface PresignUploadRequest {
  fileName: string;
  contentType: string;
}

export interface PresignUploadResponse {
  uploadUrl: string;
  fileUrl: string;
  key?: string;
}

export type TransitCrowdLevel = 'Light' | 'Moderate' | 'Heavy';

export type TransitReporterRole = 'Verified Park Admin' | 'Student Check-In';

export interface TransitStop {
  id: string;
  stopName: string;
  corridor: string;
  crowdLevel: TransitCrowdLevel;
  estimatedWaitMins: number;
  shuttleFrequency: string;
  checkInCount: number;
  lastReporterRole: TransitReporterRole;
  imageUrl?: string;
  lastUpdatedAt: string;
  note: string;
}

export interface TransitCheckInPayload {
  stopId: string;
  crowdLevel: TransitCrowdLevel;
  reporterRole: TransitReporterRole;
}

export type AdminConnectTopic =
  | 'Faculty Timetable Onboarding'
  | 'Works Dept Admin Access'
  | 'Park Coordinator Verification'
  | 'General Feedback';

export interface AdminConnectPayload {
  topic: AdminConnectTopic;
  name: string;
  email: string;
  unitOrFaculty: string;
  message: string;
}

export const FAULT_CATEGORIES: FaultCategory[] = [
  'Dead Bulbs / Lighting',
  'Broken Fan / AC',
  'Faulty Socket',
  'Projector / PA',
  'Water / Plumbing',
];

export const VENUE_STATUSES: VenueStatus[] = ['Available', 'In Session'];

export const FAULT_STATUSES: FaultStatus[] = ['Fault Reported', 'In Progress', 'Resolved'];

export const FAULT_PRIORITIES: FaultPriority[] = ['Low', 'Medium', 'High', 'Urgent'];

export const TRANSIT_CROWD_LEVELS: TransitCrowdLevel[] = ['Light', 'Moderate', 'Heavy'];

export const READING_WINDOWS: string[] = [
  'Open Now · Evening Study (4:00 PM – 7:00 PM)',
  'Open Now · TDB Night Reading (7:00 PM – 11:00 PM)',
  'Open Overnight · TDB Reading (Until 5:30 AM)',
  'Next Free Window · 2:00 PM – 4:00 PM',
  'Next Free Window · 6:00 PM – 10:00 PM (TDB)',
];

export const ADMIN_CONNECT_TOPICS: AdminConnectTopic[] = [
  'Faculty Timetable Onboarding',
  'Works Dept Admin Access',
  'Park Coordinator Verification',
  'General Feedback',
];
