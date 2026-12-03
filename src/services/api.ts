import { reactive } from 'vue';
import { createInitialMockData } from '../data/mockUnilorinData';
import type {
  ApiState,
  CampusItem,
  CreateReportPayload,
  UpdateReportStatusPayload,
} from '../types/unipulse';

const DEMO_STORAGE_KEY = 'unipulse_unilorin_demo_items_v1';
const REQUEST_TIMEOUT_MS = 6000;

function normalizeBaseUrl(rawUrl: string | undefined): string {
  return (rawUrl ?? '').trim().replace(/\/+$/, '');
}

const configuredApiBaseUrl = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL);
const configuredAwsRegion = (import.meta.env.VITE_AWS_REGION ?? 'eu-west-1').trim() || 'eu-west-1';

export const apiState = reactive<ApiState>({
  mode: configuredApiBaseUrl ? 'live' : 'demo',
  apiBaseUrl: configuredApiBaseUrl,
  awsRegion: configuredAwsRegion,
  lastError: null,
  lastCheckedAt: null,
});

function loadDemoItems(): CampusItem[] {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as CampusItem[];
      }
    }
  } catch {
    // Ignore storage read errors and re-seed from initial data
  }
  const seeded = createInitialMockData();
  saveDemoItems(seeded);
  return seeded;
}

function saveDemoItems(items: CampusItem[]): void {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

async function fetchWithTimeout(url: string, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
  } finally {
    window.clearTimeout(timer);
  }
}

function extractItemsArray(payload: unknown): CampusItem[] {
  if (Array.isArray(payload)) {
    return payload as CampusItem[];
  }
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record.items)) {
      return record.items as CampusItem[];
    }
    if (Array.isArray(record.venues)) {
      return record.venues as CampusItem[];
    }
    if (Array.isArray(record.data)) {
      return record.data as CampusItem[];
    }
  }
  throw new Error('Unexpected response format from /venues endpoint.');
}

function markDemoFallback(reason: string): void {
  apiState.mode = 'demo';
  apiState.lastError = reason;
  apiState.lastCheckedAt = new Date().toISOString();
}

function markLiveSuccess(): void {
  apiState.mode = 'live';
  apiState.lastError = null;
  apiState.lastCheckedAt = new Date().toISOString();
}

export async function fetchCampusItems(): Promise<CampusItem[]> {
  if (!apiState.apiBaseUrl) {
    markDemoFallback('VITE_API_BASE_URL is not configured; using local Unilorin demo dataset.');
    return loadDemoItems();
  }

  try {
    const response = await fetchWithTimeout(`${apiState.apiBaseUrl}/venues`);
    if (!response.ok) {
      throw new Error(`GET /venues returned HTTP ${response.status}`);
    }
    const data = await response.json();
    const items = extractItemsArray(data);
    markLiveSuccess();
    return items;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Network error reaching AWS API';
    markDemoFallback(`Falling back to Demo Mode (${message}).`);
    return loadDemoItems();
  }
}

export async function createCampusReport(payload: CreateReportPayload): Promise<CampusItem> {
  const newItem: CampusItem = {
    id: `unipulse-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    locationName: payload.locationName.trim(),
    zone: payload.zone?.trim() || 'Main Campus',
    category: payload.category,
    status: payload.status,
    note: payload.note.trim(),
    reportedBy: payload.reportedBy?.trim() || 'Campus Reporter',
    photoUrl: payload.photoUrl?.trim() || undefined,
    updatedAt: new Date().toISOString(),
  };

  if (apiState.apiBaseUrl) {
    try {
      const response = await fetchWithTimeout(`${apiState.apiBaseUrl}/reports`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error(`POST /reports returned HTTP ${response.status}`);
      }
      const created = (await response.json()) as CampusItem;
      markLiveSuccess();
      return created?.id ? created : newItem;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Network error reaching AWS API';
      markDemoFallback(`Saved locally in Demo Mode (${message}).`);
    }
  } else {
    markDemoFallback('VITE_API_BASE_URL is not configured; saved locally in Demo Mode.');
  }

  const current = loadDemoItems();
  const existingIndex = current.findIndex(
    (item) => item.locationName.toLowerCase() === newItem.locationName.toLowerCase(),
  );

  if (existingIndex >= 0) {
    const updatedItem: CampusItem = {
      ...current[existingIndex],
      ...newItem,
      id: current[existingIndex].id,
    };
    const next = [updatedItem, ...current.filter((_, idx) => idx !== existingIndex)];
    saveDemoItems(next);
    return updatedItem;
  }

  const next = [newItem, ...current];
  saveDemoItems(next);
  return newItem;
}

export async function updateReportStatus(
  id: string,
  payload: UpdateReportStatusPayload,
): Promise<CampusItem> {
  const updatedAt = new Date().toISOString();

  if (apiState.apiBaseUrl) {
    try {
      const response = await fetchWithTimeout(
        `${apiState.apiBaseUrl}/reports/${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        },
      );
      if (!response.ok) {
        throw new Error(`PATCH /reports/${id} returned HTTP ${response.status}`);
      }
      const updated = (await response.json()) as CampusItem;
      markLiveSuccess();
      return updated;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Network error reaching AWS API';
      markDemoFallback(`Updated locally in Demo Mode (${message}).`);
    }
  } else {
    markDemoFallback('VITE_API_BASE_URL is not configured; updated locally in Demo Mode.');
  }

  const current = loadDemoItems();
  const target = current.find((item) => item.id === id);
  if (!target) {
    throw new Error(`Campus item ${id} not found.`);
  }

  const updatedItem: CampusItem = {
    ...target,
    status: payload.status,
    note: payload.note !== undefined ? payload.note : target.note,
    updatedAt,
  };

  const next = current.map((item) => (item.id === id ? updatedItem : item));
  saveDemoItems(next);
  return updatedItem;
}

export async function checkApiHealth(): Promise<{ ok: boolean; message: string }> {
  if (!apiState.apiBaseUrl) {
    markDemoFallback('VITE_API_BASE_URL is empty. Running on local Unilorin demo dataset.');
    return {
      ok: true,
      message: 'Demo Mode active — no external API URL configured.',
    };
  }

  try {
    const response = await fetchWithTimeout(`${apiState.apiBaseUrl}/venues`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    markLiveSuccess();
    return {
      ok: true,
      message: `Live AWS API reachable at ${apiState.apiBaseUrl}/venues.`,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Connection failed';
    markDemoFallback(`Health check failed: ${message}`);
    return {
      ok: false,
      message: `Unable to reach ${apiState.apiBaseUrl}/venues (${message}). Using Demo Mode fallback.`,
    };
  }
}

export function resetDemoData(): CampusItem[] {
  const fresh = createInitialMockData();
  saveDemoItems(fresh);
  apiState.lastCheckedAt = new Date().toISOString();
  return fresh;
}
