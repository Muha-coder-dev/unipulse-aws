export type UserRole = 'student' | 'admin';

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

export type CampusCategory =
  | 'Lecture Hall'
  | 'Lab'
  | 'Power'
  | 'Water'
  | 'Wi-Fi'
  | 'Hostel Facility';

export type VenueStatus = 'Available' | 'In Session' | 'Booked';

export type FaultStatus = 'Fault Reported' | 'In Progress' | 'Resolved';

export type CampusStatus = VenueStatus | FaultStatus;

export type FaultPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface VenueBookingInfo {
  bookedBy: string;
  courseOrPurpose: string;
  timeSlot: string;
  bookedAt: string;
}

export interface VenueItem {
  id: string;
  kind: 'venue';
  locationName: string;
  zone: string;
  category: CampusCategory;
  status: VenueStatus;
  capacity?: number;
  imageUrl?: string;
  note: string;
  updatedAt: string;
  activeBooking?: VenueBookingInfo;
}

export interface FaultItem {
  id: string;
  kind: 'fault';
  locationName: string;
  zone: string;
  category: CampusCategory;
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

export interface CreateBookingPayload {
  venueId: string;
  locationName: string;
  timeSlot: string;
  courseOrPurpose: string;
  bookedBy: string;
}

export interface CreateFaultPayload {
  locationName: string;
  zone?: string;
  category: CampusCategory;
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

export interface UpdateVenueStatusPayload {
  status: VenueStatus;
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

export type TransitCrowdLevel = 'Free / Walk-On' | 'Moderate Queue' | 'Heavy Rush';

export interface TransitStop {
  id: string;
  stopName: string;
  corridor: string;
  crowdLevel: TransitCrowdLevel;
  estimatedWaitMins: number;
  shuttleFrequency: string;
  checkInCount: number;
  imageUrl?: string;
  lastUpdatedAt: string;
  note: string;
}

export interface TransitCheckInPayload {
  stopId: string;
  crowdLevel: TransitCrowdLevel;
}

export const CAMPUS_CATEGORIES: CampusCategory[] = [
  'Lecture Hall',
  'Lab',
  'Power',
  'Water',
  'Wi-Fi',
  'Hostel Facility',
];

export const VENUE_STATUSES: VenueStatus[] = ['Available', 'In Session', 'Booked'];

export const FAULT_STATUSES: FaultStatus[] = ['Fault Reported', 'In Progress', 'Resolved'];

export const FAULT_PRIORITIES: FaultPriority[] = ['Low', 'Medium', 'High', 'Urgent'];

export const TRANSIT_CROWD_LEVELS: TransitCrowdLevel[] = [
  'Free / Walk-On',
  'Moderate Queue',
  'Heavy Rush',
];

export const BOOKING_TIME_SLOTS: string[] = [
  'Today · 08:00 AM – 10:00 AM',
  'Today · 10:00 AM – 12:00 PM',
  'Today · 12:00 PM – 02:00 PM',
  'Today · 02:00 PM – 04:00 PM',
  'Today · 04:00 PM – 06:00 PM',
];
