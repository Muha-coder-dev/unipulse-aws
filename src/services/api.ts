import { reactive } from 'vue';
import {
  createInitialFaults,
  createInitialTransitStops,
  createInitialVenues,
} from '../data/mockUnilorinData';
import type {
  CreateBookingPayload,
  CreateFaultPayload,
  FaultItem,
  PresignUploadRequest,
  PresignUploadResponse,
  TransitCheckInPayload,
  TransitCrowdLevel,
  TransitStop,
  UpdateFaultStatusPayload,
  UpdateVenueStatusPayload,
  VenueItem,
} from '../types/unipulse';
import { getAuthToken } from './auth';

const VENUES_STORAGE_KEY = 'unipulse_venues_v3';
const FAULTS_STORAGE_KEY = 'unipulse_faults_v3';
const TRANSIT_STORAGE_KEY = 'unipulse_transit_v3';
const DEPARTURE_ALERTS_KEY = 'unipulse_departure_alerts_v3';
const REQUEST_TIMEOUT_MS = 6000;

function normalizeBaseUrl(rawUrl: string | undefined): string {
  return (rawUrl ?? '').trim().replace(/\/+$/, '');
}

const configuredApiBaseUrl = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL);
const configuredAwsRegion = (import.meta.env.VITE_AWS_REGION ?? 'eu-west-1').trim() || 'eu-west-1';

export const apiConfig = reactive({
  apiBaseUrl: configuredApiBaseUrl,
  awsRegion: configuredAwsRegion,
  cognitoUserPoolId: (import.meta.env.VITE_COGNITO_USER_POOL_ID ?? '').trim(),
  cognitoClientId: (import.meta.env.VITE_COGNITO_CLIENT_ID ?? '').trim(),
  isLiveBackendConfigured: Boolean(configuredApiBaseUrl),
  lastSyncSource: configuredApiBaseUrl ? ('aws' as 'aws' | 'local') : ('local' as 'aws' | 'local'),
});

function loadFromStorage<T>(key: string, fallbackFactory: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw) as T;
    }
  } catch {
    // Ignore parse errors and fall back to seed factory
  }
  const seeded = fallbackFactory();
  saveToStorage(key, seeded);
  return seeded;
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  if (!apiConfig.apiBaseUrl) {
    throw new Error('API base URL is not configured.');
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const token = getAuthToken();

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((init?.headers as Record<string, string>) ?? {}),
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${apiConfig.apiBaseUrl}${path}`, {
      ...init,
      signal: controller.signal,
      headers,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} on ${path}`);
    }
    apiConfig.lastSyncSource = 'aws';
    return response;
  } catch (error) {
    apiConfig.lastSyncSource = 'local';
    throw error;
  } finally {
    window.clearTimeout(timer);
  }
}

function extractCollection<T>(payload: unknown, keys: string[]): T[] {
  if (Array.isArray(payload)) {
    return payload as T[];
  }
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    for (const key of keys) {
      if (Array.isArray(record[key])) {
        return record[key] as T[];
      }
    }
  }
  throw new Error('Unexpected API response structure.');
}

// --- Venues & Bookings (/venues, /bookings) ---

export async function fetchVenues(): Promise<VenueItem[]> {
  if (apiConfig.apiBaseUrl) {
    try {
      const response = await apiFetch('/venues');
      const data = await response.json();
      const venues = extractCollection<VenueItem>(data, ['items', 'venues', 'data']).map((v) => ({
        ...v,
        kind: 'venue' as const,
      }));
      saveToStorage(VENUES_STORAGE_KEY, venues);
      return venues;
    } catch {
      // Fall back smoothly to local state
    }
  }

  return loadFromStorage<VenueItem[]>(VENUES_STORAGE_KEY, createInitialVenues);
}

export async function createVenueBooking(payload: CreateBookingPayload): Promise<VenueItem> {
  const now = new Date().toISOString();
  const bookingInfo = {
    bookedBy: payload.bookedBy.trim(),
    courseOrPurpose: payload.courseOrPurpose.trim(),
    timeSlot: payload.timeSlot,
    bookedAt: now,
  };

  if (apiConfig.apiBaseUrl) {
    try {
      const response = await apiFetch('/bookings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const updated = (await response.json()) as VenueItem;
      if (updated?.id) {
        const current = loadFromStorage<VenueItem[]>(VENUES_STORAGE_KEY, createInitialVenues);
        const next = current.map((v) => (v.id === updated.id ? { ...updated, kind: 'venue' as const } : v));
        saveToStorage(VENUES_STORAGE_KEY, next);
        return { ...updated, kind: 'venue' };
      }
    } catch {
      // Fall back to local booking persistence
    }
  }

  const venues = loadFromStorage<VenueItem[]>(VENUES_STORAGE_KEY, createInitialVenues);
  const target = venues.find((v) => v.id === payload.venueId);
  if (!target) {
    throw new Error('Selected venue could not be found.');
  }

  const updatedVenue: VenueItem = {
    ...target,
    status: 'Booked',
    note: `Booked for ${bookingInfo.courseOrPurpose} (${bookingInfo.timeSlot}).`,
    activeBooking: bookingInfo,
    updatedAt: now,
  };

  saveToStorage(
    VENUES_STORAGE_KEY,
    venues.map((v) => (v.id === target.id ? updatedVenue : v)),
  );
  return updatedVenue;
}

export async function updateVenueStatus(
  venueId: string,
  payload: UpdateVenueStatusPayload,
): Promise<VenueItem> {
  const now = new Date().toISOString();

  if (apiConfig.apiBaseUrl) {
    try {
      const response = await apiFetch(`/venues/${encodeURIComponent(venueId)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const updated = (await response.json()) as VenueItem;
      if (updated?.id) {
        return { ...updated, kind: 'venue' };
      }
    } catch {
      // Fall back to local state update
    }
  }

  const venues = loadFromStorage<VenueItem[]>(VENUES_STORAGE_KEY, createInitialVenues);
  const target = venues.find((v) => v.id === venueId);
  if (!target) {
    throw new Error('Venue not found.');
  }

  const updatedVenue: VenueItem = {
    ...target,
    status: payload.status,
    note:
      payload.note ??
      (payload.status === 'Available'
        ? 'Released and available for lectures or study sessions.'
        : target.note),
    activeBooking: payload.status === 'Available' ? undefined : target.activeBooking,
    updatedAt: now,
  };

  saveToStorage(
    VENUES_STORAGE_KEY,
    venues.map((v) => (v.id === venueId ? updatedVenue : v)),
  );
  return updatedVenue;
}

// --- Faults & Resolution (/faults) ---

export async function fetchFaults(): Promise<FaultItem[]> {
  if (apiConfig.apiBaseUrl) {
    try {
      const response = await apiFetch('/faults');
      const data = await response.json();
      const faults = extractCollection<FaultItem>(data, ['items', 'faults', 'data']).map((f) => ({
        ...f,
        kind: 'fault' as const,
      }));
      saveToStorage(FAULTS_STORAGE_KEY, faults);
      return faults;
    } catch {
      // Fall back smoothly to local state
    }
  }

  return loadFromStorage<FaultItem[]>(FAULTS_STORAGE_KEY, createInitialFaults);
}

export async function createFaultReport(payload: CreateFaultPayload): Promise<FaultItem> {
  const newFault: FaultItem = {
    id: `fault-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'fault',
    locationName: payload.locationName.trim(),
    zone: payload.zone?.trim() || 'Main Campus',
    category: payload.category,
    status: 'Fault Reported',
    priority: payload.priority,
    note: payload.note.trim(),
    reportedBy: payload.reportedBy?.trim() || 'Student / Class Rep',
    photoUrl: payload.photoUrl?.trim() || undefined,
    whatsappAlertEnabled: Boolean(payload.whatsappAlertEnabled && payload.whatsappPhone?.trim()),
    whatsappPhone: payload.whatsappPhone?.trim() || undefined,
    snsAlertClosed: false,
    updatedAt: new Date().toISOString(),
  };

  if (apiConfig.apiBaseUrl) {
    try {
      const response = await apiFetch('/faults', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const created = (await response.json()) as FaultItem;
      if (created?.id) {
        const normalized: FaultItem = { ...created, kind: 'fault' };
        const existing = loadFromStorage<FaultItem[]>(FAULTS_STORAGE_KEY, createInitialFaults);
        saveToStorage(FAULTS_STORAGE_KEY, [normalized, ...existing]);
        return normalized;
      }
    } catch {
      // Fall back to local persistence
    }
  }

  const current = loadFromStorage<FaultItem[]>(FAULTS_STORAGE_KEY, createInitialFaults);
  saveToStorage(FAULTS_STORAGE_KEY, [newFault, ...current]);
  return newFault;
}

export async function updateFaultStatus(
  faultId: string,
  payload: UpdateFaultStatusPayload,
): Promise<FaultItem> {
  const now = new Date().toISOString();

  if (apiConfig.apiBaseUrl) {
    try {
      const response = await apiFetch(`/faults/${encodeURIComponent(faultId)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const updated = (await response.json()) as FaultItem;
      if (updated?.id) {
        const normalized: FaultItem = { ...updated, kind: 'fault' };
        const current = loadFromStorage<FaultItem[]>(FAULTS_STORAGE_KEY, createInitialFaults);
        saveToStorage(
          FAULTS_STORAGE_KEY,
          current.map((f) => (f.id === faultId ? normalized : f)),
        );
        return normalized;
      }
    } catch {
      // Fall back to local state update
    }
  }

  const faults = loadFromStorage<FaultItem[]>(FAULTS_STORAGE_KEY, createInitialFaults);
  const target = faults.find((f) => f.id === faultId);
  if (!target) {
    throw new Error('Fault record not found.');
  }

  const updatedFault: FaultItem = {
    ...target,
    status: payload.status,
    note: payload.note ?? target.note,
    snsAlertClosed: payload.status === 'Resolved' ? true : target.snsAlertClosed,
    updatedAt: now,
  };

  saveToStorage(
    FAULTS_STORAGE_KEY,
    faults.map((f) => (f.id === faultId ? updatedFault : f)),
  );
  return updatedFault;
}

// --- S3 Presigned Upload (/uploads/presign) ---

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image preview.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadFaultPhoto(file: File): Promise<{
  fileUrl: string;
  storageMode: 's3' | 'local';
}> {
  if (apiConfig.apiBaseUrl) {
    try {
      const presignBody: PresignUploadRequest = {
        fileName: file.name,
        contentType: file.type || 'image/jpeg',
      };
      const presignResponse = await apiFetch('/uploads/presign', {
        method: 'POST',
        body: JSON.stringify(presignBody),
      });
      const presign = (await presignResponse.json()) as PresignUploadResponse;

      if (presign?.uploadUrl && presign?.fileUrl) {
        const putResponse = await fetch(presign.uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': file.type || 'image/jpeg',
          },
          body: file,
        });
        if (!putResponse.ok) {
          throw new Error(`S3 upload returned HTTP ${putResponse.status}`);
        }
        return { fileUrl: presign.fileUrl, storageMode: 's3' };
      }
    } catch {
      // Fall back to local Data URL preview
    }
  }

  const dataUrl = await readFileAsDataUrl(file);
  return { fileUrl: dataUrl, storageMode: 'local' };
}

// --- Park & Transit Crowd Intelligence ---

const CROWD_WAIT_MAP: Record<TransitCrowdLevel, number> = {
  'Free / Walk-On': 3,
  'Moderate Queue': 13,
  'Heavy Rush': 26,
};

export async function fetchTransitStops(): Promise<TransitStop[]> {
  if (apiConfig.apiBaseUrl) {
    try {
      const response = await apiFetch('/transit');
      const data = await response.json();
      const stops = extractCollection<TransitStop>(data, ['items', 'stops', 'data']);
      saveToStorage(TRANSIT_STORAGE_KEY, stops);
      return stops;
    } catch {
      // Fall back smoothly to local state
    }
  }

  return loadFromStorage<TransitStop[]>(TRANSIT_STORAGE_KEY, createInitialTransitStops);
}

export async function submitTransitCheckIn(payload: TransitCheckInPayload): Promise<TransitStop> {
  const now = new Date().toISOString();

  if (apiConfig.apiBaseUrl) {
    try {
      const response = await apiFetch('/transit/check-in', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const updated = (await response.json()) as TransitStop;
      if (updated?.id) {
        const stops = loadFromStorage<TransitStop[]>(TRANSIT_STORAGE_KEY, createInitialTransitStops);
        saveToStorage(
          TRANSIT_STORAGE_KEY,
          stops.map((s) => (s.id === updated.id ? updated : s)),
        );
        return updated;
      }
    } catch {
      // Fall back to local transit check-in
    }
  }

  const stops = loadFromStorage<TransitStop[]>(TRANSIT_STORAGE_KEY, createInitialTransitStops);
  const target = stops.find((s) => s.id === payload.stopId);
  if (!target) {
    throw new Error('Transit stop not found.');
  }

  const nextImageUrl =
    target.id === 'transit-keke-stand'
      ? '/ABG/keke-transit-line.jpg'
      : payload.crowdLevel === 'Free / Walk-On'
        ? '/ABG/park-quiet-offpeak.jpg'
        : '/ABG/park-rush-queue.jpg';

  const updatedStop: TransitStop = {
    ...target,
    crowdLevel: payload.crowdLevel,
    estimatedWaitMins: CROWD_WAIT_MAP[payload.crowdLevel],
    checkInCount: target.checkInCount + 1,
    imageUrl: nextImageUrl,
    lastUpdatedAt: now,
    note:
      payload.crowdLevel === 'Free / Walk-On'
        ? 'Verified walk-on boarding from live student check-in.'
        : payload.crowdLevel === 'Moderate Queue'
          ? 'Moderate student queue reported; shuttles moving steadily.'
          : 'Heavy rush reported — allow extra buffer or use alternate gate.',
  };

  saveToStorage(
    TRANSIT_STORAGE_KEY,
    stops.map((s) => (s.id === payload.stopId ? updatedStop : s)),
  );
  return updatedStop;
}

export function loadDepartureAlertsPreference(): boolean {
  return loadFromStorage<boolean>(DEPARTURE_ALERTS_KEY, () => false);
}

export function saveDepartureAlertsPreference(enabled: boolean): void {
  saveToStorage(DEPARTURE_ALERTS_KEY, enabled);
}

export function resetAllDemoState(): void {
  saveToStorage(VENUES_STORAGE_KEY, createInitialVenues());
  saveToStorage(FAULTS_STORAGE_KEY, createInitialFaults());
  saveToStorage(TRANSIT_STORAGE_KEY, createInitialTransitStops());
}
