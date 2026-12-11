<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import HallStatusModal from '../components/HallStatusModal.vue';
import StatusBadge from '../components/StatusBadge.vue';
import {
  fetchFaults,
  fetchVenues,
  updateFaultStatus,
  updateVenueStatus,
} from '../services/api';
import { isWorksAdmin } from '../services/auth';
import {
  FAULT_STATUSES,
  VENUE_STATUSES,
  type CampusStatus,
  type FaultItem,
  type PulseItem,
  type VenueItem,
} from '../types/unipulse';

const router = useRouter();

const venues = ref<VenueItem[]>([]);
const faults = ref<FaultItem[]>([]);
const isLoading = ref(true);
const busyId = ref<string | null>(null);
const editingVenue = ref<VenueItem | null>(null);
const errorMessage = ref('');
const toastReceipt = ref<{ title: string; detail: string } | null>(null);

const searchQuery = ref('');
const selectedScope = ref<'All' | 'Venues' | 'Faults'>('All');
const selectedStatus = ref<'All' | CampusStatus>('All');
const selectedHub = ref<string>('All Hubs');

const allStatusOptions: CampusStatus[] = [...VENUE_STATUSES, ...FAULT_STATUSES];

async function loadPulse(): Promise<void> {
  isLoading.value = true;
  errorMessage.value = '';
  try {
    const [venueData, faultData] = await Promise.all([fetchVenues(), fetchFaults()]);
    venues.value = venueData;
    faults.value = faultData;
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to load Live Pulse.';
  } finally {
    isLoading.value = false;
  }
}

onMounted(() => {
  void loadPulse();
});

const kpis = computed(() => {
  const openReadingHalls = venues.value.filter((v) => v.status === 'Available').length;
  const classesInSession = venues.value.filter((v) => v.status === 'In Session').length;
  const openWorksFaults = faults.value.filter(
    (f) => f.status === 'Fault Reported' || f.status === 'In Progress',
  ).length;
  const resolvedToday = faults.value.filter((f) => f.status === 'Resolved').length;

  return { openReadingHalls, classesInSession, openWorksFaults, resolvedToday };
});

const combinedItems = computed<PulseItem[]>(() => [...venues.value, ...faults.value]);

const hubOptions = computed<string[]>(() => {
  const zones = Array.from(new Set(combinedItems.value.map((item) => item.zone).filter(Boolean)));
  return ['All Hubs', ...zones];
});

const filteredItems = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();

  return combinedItems.value.filter((item) => {
    if (selectedScope.value === 'Venues' && item.kind !== 'venue') {
      return false;
    }
    if (selectedScope.value === 'Faults' && item.kind !== 'fault') {
      return false;
    }
    if (selectedHub.value !== 'All Hubs' && item.zone !== selectedHub.value) {
      return false;
    }
    if (selectedStatus.value !== 'All' && item.status !== selectedStatus.value) {
      return false;
    }
    if (!q) {
      return true;
    }
    const text = [
      item.locationName,
      item.zone,
      item.category,
      item.note,
      item.kind === 'venue' ? `${item.scheduledCourse} ${item.nextReadingWindow}` : item.reportedBy,
    ]
      .join(' ')
      .toLowerCase();
    return text.includes(q);
  });
});

function showReceipt(title: string, detail: string): void {
  toastReceipt.value = { title, detail };
  window.setTimeout(() => {
    if (toastReceipt.value?.title === title) {
      toastReceipt.value = null;
    }
  }, 6000);
}

function handleVenueUpdated(updated: VenueItem): void {
  venues.value = venues.value.map((v) => (v.id === updated.id ? updated : v));
  editingVenue.value = null;
  showReceipt(
    `Updated: ${updated.locationName}`,
    `Hall status is now ${updated.status} (${updated.nextReadingWindow}).`,
  );
}

async function quickMarkAvailable(venue: VenueItem): Promise<void> {
  busyId.value = venue.id;
  errorMessage.value = '';
  try {
    const updated = await updateVenueStatus(venue.id, {
      status: 'Available',
      nextReadingWindow: 'Open Now · TDB Night Reading & Study',
    });
    venues.value = venues.value.map((v) => (v.id === updated.id ? updated : v));
    showReceipt(
      `${updated.locationName} Open for Reading`,
      'Marked Available for TDB & student study groups.',
    );
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to update hall status.';
  } finally {
    busyId.value = null;
  }
}

function goReportFault(item: PulseItem): void {
  void router.push({
    path: '/report',
    query: {
      location: item.locationName,
    },
  });
}

async function handleFaultTransition(
  fault: FaultItem,
  nextStatus: 'In Progress' | 'Resolved',
): Promise<void> {
  busyId.value = fault.id;
  errorMessage.value = '';
  try {
    const updated = await updateFaultStatus(fault.id, { status: nextStatus });
    faults.value = faults.value.map((f) => (f.id === updated.id ? updated : f));

    if (nextStatus === 'Resolved') {
      const whatsappPart =
        updated.whatsappAlertEnabled && updated.whatsappPhone
          ? ` WhatsApp resolution receipt dispatched to ${updated.whatsappPhone}.`
          : ' Resolution receipt logged for campus reporters.';
      showReceipt(
        `Works Fault Resolved · ${updated.locationName}`,
        `Amazon SNS Admin Alert closed.${whatsappPart}`,
      );
    } else {
      showReceipt(
        `Repair Started · ${updated.locationName}`,
        'Works Dept team dispatched; fault is now In Progress.',
      );
    }
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to update fault status.';
  } finally {
    busyId.value = null;
  }
}

function formatUpdatedAt(isoString: string): string {
  const ts = new Date(isoString).getTime();
  if (Number.isNaN(ts)) {
    return 'Just now';
  }
  const mins = Math.max(0, Math.floor((Date.now() - ts) / 60_000));
  if (mins < 1) {
    return 'Just now';
  }
  if (mins < 60) {
    return `${mins}m ago`;
  }
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) {
    return `${hrs}h ago`;
  }
  return new Date(ts).toLocaleDateString();
}

function resetFilters(): void {
  searchQuery.value = '';
  selectedScope.value = 'All';
  selectedStatus.value = 'All';
  selectedHub.value = 'All Hubs';
}

defineExpose({ loadPulse });
</script>

<template>
  <section class="pulse-page">
    <div class="page-header">
      <div>
        <div class="live-eyebrow">
          <span class="pulse-dot" aria-hidden="true"></span>
          Live Timetable &amp; Works Sync
        </div>
        <h1>Live Campus <span class="accent">Pulse</span></h1>
        <p class="page-subtitle">
          Timetable-backed Unilorin lecture halls, TDB reading windows, and Works Department fault resolution.
        </p>
      </div>
      <div class="header-actions">
        <button type="button" class="btn btn-secondary" :disabled="isLoading" @click="loadPulse">
          {{ isLoading ? 'Syncing...' : 'Refresh Pulse' }}
        </button>
        <RouterLink to="/report" class="btn btn-primary">+ Report Hall Fault</RouterLink>
      </div>
    </div>

    <div v-if="toastReceipt" class="receipt-toast card" role="status">
      <div class="receipt-content">
        <span class="receipt-dot" aria-hidden="true"></span>
        <div>
          <strong>{{ toastReceipt.title }}</strong>
          <p>{{ toastReceipt.detail }}</p>
        </div>
      </div>
      <button type="button" class="toast-close" @click="toastReceipt = null">✕</button>
    </div>

    <!-- Animated KPI Strip -->
    <div class="kpi-strip">
      <div class="kpi-card card">
        <span class="kpi-label">Open Reading Halls</span>
        <strong class="kpi-value text-emerald">{{ kpis.openReadingHalls }}</strong>
      </div>
      <div class="kpi-card card">
        <span class="kpi-label">Classes in Session</span>
        <strong class="kpi-value text-slate">{{ kpis.classesInSession }}</strong>
      </div>
      <div class="kpi-card card">
        <span class="kpi-label">Open Works Faults</span>
        <strong class="kpi-value text-coral">{{ kpis.openWorksFaults }}</strong>
      </div>
      <div class="kpi-card card">
        <span class="kpi-label">Resolved Today</span>
        <strong class="kpi-value text-amber">{{ kpis.resolvedToday }}</strong>
      </div>
    </div>

    <div class="filters-panel card">
      <div class="search-row">
        <input
          v-model="searchQuery"
          type="search"
          class="input-control search-input"
          placeholder="Search LT 1, NLH, ETF Hall, CIS Lab 2, Rubiks Hostel, dead bulbs..."
          aria-label="Search halls and Works faults"
        />
        <select v-model="selectedHub" class="input-control hub-select" aria-label="Filter by campus hub">
          <option v-for="hub in hubOptions" :key="hub" :value="hub">{{ hub }}</option>
        </select>
        <div class="scope-tabs">
          <button
            type="button"
            class="scope-btn"
            :class="{ active: selectedScope === 'All' }"
            @click="selectedScope = 'All'"
          >
            All
          </button>
          <button
            type="button"
            class="scope-btn"
            :class="{ active: selectedScope === 'Venues' }"
            @click="selectedScope = 'Venues'"
          >
            Halls &amp; Timetables
          </button>
          <button
            type="button"
            class="scope-btn"
            :class="{ active: selectedScope === 'Faults' }"
            @click="selectedScope = 'Faults'"
          >
            Works Dept Faults
          </button>
        </div>
      </div>

      <div class="pill-group">
        <span class="pill-label">Status:</span>
        <button
          type="button"
          class="filter-pill"
          :class="{ 'is-selected': selectedStatus === 'All' }"
          @click="selectedStatus = 'All'"
        >
          All
        </button>
        <button
          v-for="status in allStatusOptions"
          :key="status"
          type="button"
          class="filter-pill"
          :class="{ 'is-selected': selectedStatus === status }"
          @click="selectedStatus = status"
        >
          {{ status }}
        </button>
      </div>
    </div>

    <div v-if="errorMessage" class="error-banner" role="alert">{{ errorMessage }}</div>

    <div v-if="isLoading" class="empty-state card">Loading Unilorin Live Pulse...</div>

    <div v-else-if="filteredItems.length === 0" class="empty-state card">
      <p>No halls or Works faults match your current filters.</p>
      <button type="button" class="btn btn-secondary" @click="resetFilters">Reset Filters</button>
    </div>

    <div v-else class="board-grid">
      <article v-for="item in filteredItems" :key="item.id" class="pulse-card card">
        <div
          v-if="(item.kind === 'venue' && item.imageUrl) || (item.kind === 'fault' && item.photoUrl)"
          class="media-box"
        >
          <img
            :src="item.kind === 'venue' ? item.imageUrl : item.photoUrl"
            :alt="`View of ${item.locationName}`"
            class="media-img"
            @error="(e) => { (e.currentTarget as HTMLImageElement).parentElement!.style.display = 'none' }"
          />
          <div class="media-scrim">
            <span class="scrim-zone">{{ item.zone }}</span>
            <strong class="scrim-title">{{ item.locationName }}</strong>
          </div>
        </div>

        <div class="card-body">
          <div class="card-top">
            <div class="meta-row">
              <span class="kind-pill" :class="item.kind === 'venue' ? 'kind-venue' : 'kind-fault'">
                {{ item.kind === 'venue' ? item.category : `Works Fault · ${item.priority}` }}
              </span>
              <span v-if="item.kind === 'fault'" class="category-tag">{{ item.category }}</span>
            </div>
            <StatusBadge :status="item.status" />
          </div>

          <div
            v-if="!(item.kind === 'venue' && item.imageUrl) && !(item.kind === 'fault' && item.photoUrl)"
          >
            <h2 class="card-title">{{ item.locationName }}</h2>
            <span class="zone-text">{{ item.zone }}</span>
          </div>

          <div v-if="item.kind === 'venue'" class="timetable-box">
            <div class="timetable-row">
              <span>Timetable</span>
              <strong>{{ item.scheduledCourse }}</strong>
            </div>
            <div class="timetable-row">
              <span>Reading / TDB</span>
              <strong class="text-emerald">{{ item.nextReadingWindow }}</strong>
            </div>
          </div>

          <p class="card-note">{{ item.note }}</p>

          <div v-if="item.kind === 'fault' && item.whatsappAlertEnabled" class="whatsapp-indicator">
            {{
              item.status === 'Resolved'
                ? '✓ Amazon SNS Alert Closed · WhatsApp Resolution Sent'
                : 'WhatsApp Resolution Alert Armed'
            }}
          </div>

          <div class="card-footer">
            <div class="card-timestamp">
              <span>Updated {{ formatUpdatedAt(item.updatedAt) }}</span>
              <span> · {{ item.kind === 'venue' ? item.updatedBy : item.reportedBy }}</span>
            </div>

            <div class="card-actions">
              <template v-if="item.kind === 'venue'">
                <button
                  type="button"
                  class="btn btn-primary btn-sm"
                  @click="editingVenue = item"
                >
                  Update Study Status
                </button>
                <button
                  v-if="item.status === 'In Session' && isWorksAdmin"
                  type="button"
                  class="btn btn-secondary btn-sm"
                  :disabled="busyId === item.id"
                  @click="quickMarkAvailable(item)"
                >
                  Mark Available
                </button>
                <button
                  type="button"
                  class="btn btn-secondary btn-sm"
                  @click="goReportFault(item)"
                >
                  Report Fault
                </button>
              </template>

              <template v-else>
                <template v-if="item.status === 'Fault Reported' && isWorksAdmin">
                  <button
                    type="button"
                    class="btn btn-amber btn-sm"
                    :disabled="busyId === item.id"
                    @click="handleFaultTransition(item, 'In Progress')"
                  >
                    Start Repair
                  </button>
                  <button
                    type="button"
                    class="btn btn-primary btn-sm"
                    :disabled="busyId === item.id"
                    @click="handleFaultTransition(item, 'Resolved')"
                  >
                    Mark Resolved
                  </button>
                </template>

                <template v-else-if="item.status === 'In Progress' && isWorksAdmin">
                  <button
                    type="button"
                    class="btn btn-primary btn-sm"
                    :disabled="busyId === item.id"
                    @click="handleFaultTransition(item, 'Resolved')"
                  >
                    Mark Resolved
                  </button>
                </template>
              </template>
            </div>
          </div>
        </div>
      </article>
    </div>

    <HallStatusModal
      :venue="editingVenue"
      @close="editingVenue = null"
      @updated="handleVenueUpdated"
    />
  </section>
</template>

<style scoped>
.pulse-page {
  display: flex;
  flex-direction: column;
  gap: 1.35rem;
}

.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
}

.live-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.78rem;
  font-weight: 700;
  color: #34d399;
  margin-bottom: 0.25rem;
}

.pulse-dot {
  width: 0.48rem;
  height: 0.48rem;
  border-radius: 999px;
  background-color: #34d399;
  animation: pulseRing 2s infinite;
}

@keyframes pulseRing {
  0% {
    box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.55);
  }
  70% {
    box-shadow: 0 0 0 7px rgba(52, 211, 153, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(52, 211, 153, 0);
  }
}

.page-header h1 {
  margin: 0;
  font-size: 1.95rem;
  font-weight: 700;
  color: #f8fafc;
}

.accent {
  color: #34d399;
}

.page-subtitle {
  margin: 0.25rem 0 0;
  color: #94a3b8;
  font-size: 0.96rem;
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.receipt-toast {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.95rem 1.15rem;
  background-color: rgba(16, 185, 129, 0.14);
  border-color: #34d399;
  color: #f8fafc;
}

.receipt-content {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.receipt-dot {
  width: 0.65rem;
  height: 0.65rem;
  border-radius: 999px;
  background-color: #34d399;
  margin-top: 0.35rem;
  flex-shrink: 0;
}

.receipt-content strong {
  display: block;
  font-size: 0.95rem;
  color: #6ee7b7;
}

.receipt-content p {
  margin: 0.15rem 0 0;
  font-size: 0.88rem;
  color: #e2e8f0;
}

.toast-close {
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-weight: 700;
}

.kpi-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.kpi-card {
  padding: 1.1rem 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s ease;
}

.kpi-card:hover {
  transform: translateY(-2px);
  border-color: rgba(52, 211, 153, 0.36);
}

.kpi-label {
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #94a3b8;
}

.kpi-value {
  font-family: 'Fraunces', Georgia, serif;
  font-size: 2rem;
  font-weight: 700;
}

.text-emerald {
  color: #34d399;
}

.text-slate {
  color: #f8fafc;
}

.text-amber {
  color: #fbbf24;
}

.text-coral {
  color: #f87171;
}

.filters-panel {
  padding: 1.15rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.search-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
}

.search-input {
  flex: 1.4;
  min-width: 220px;
}

.hub-select {
  flex: 0.7;
  min-width: 170px;
}

.scope-tabs {
  display: inline-flex;
  background-color: #081c15;
  border: 1px solid rgba(52, 211, 153, 0.2);
  border-radius: 0.6rem;
  padding: 0.22rem;
  gap: 0.22rem;
}

.scope-btn {
  border: none;
  background: transparent;
  padding: 0.42rem 0.78rem;
  border-radius: 0.45rem;
  font-size: 0.83rem;
  font-weight: 700;
  font-family: inherit;
  color: #94a3b8;
  cursor: pointer;
}

.scope-btn.active {
  background-color: #10b981;
  color: #05110c;
}

.pill-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.pill-label {
  font-size: 0.8rem;
  font-weight: 700;
  color: #94a3b8;
  margin-right: 0.2rem;
}

.filter-pill {
  border: 1px solid rgba(52, 211, 153, 0.2);
  background-color: #081c15;
  color: #cbd5e1;
  padding: 0.34rem 0.78rem;
  border-radius: 999px;
  font-size: 0.81rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
}

.filter-pill.is-selected {
  background-color: #10b981;
  color: #05110c;
  border-color: #34d399;
  font-weight: 700;
}

.board-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 1.15rem;
}

.pulse-card {
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.3s ease;
}

.pulse-card:hover {
  transform: translateY(-3px);
  border-color: #34d399;
}

.media-box {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background-color: #081c15;
}

.media-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}

.pulse-card:hover .media-img {
  transform: scale(1.03);
}

.media-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(5, 17, 12, 0.92) 0%, rgba(5, 17, 12, 0.16) 62%);
  padding: 0.9rem 1.05rem;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  color: #ffffff;
}

.scrim-zone {
  font-size: 0.72rem;
  font-weight: 700;
  color: #34d399;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.scrim-title {
  font-family: 'Fraunces', Georgia, serif;
  font-size: 1.12rem;
  font-weight: 700;
  line-height: 1.25;
}

.card-body {
  padding: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  flex: 1;
}

.card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.65rem;
}

.meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}

.kind-pill {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.22rem 0.58rem;
  border-radius: 0.4rem;
}

.kind-venue {
  background-color: rgba(16, 185, 129, 0.16);
  color: #34d399;
}

.kind-fault {
  background-color: rgba(248, 113, 113, 0.16);
  color: #f87171;
}

.category-tag {
  background-color: #081c15;
  color: #cbd5e1;
  font-size: 0.74rem;
  font-weight: 700;
  padding: 0.22rem 0.55rem;
  border-radius: 0.4rem;
  border: 1px solid rgba(52, 211, 153, 0.2);
}

.card-title {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
  color: #f8fafc;
}

.zone-text {
  font-size: 0.8125rem;
  color: #94a3b8;
  font-weight: 600;
}

.timetable-box {
  background-color: #081c15;
  border: 1px solid rgba(52, 211, 153, 0.16);
  border-radius: 0.65rem;
  padding: 0.65rem 0.8rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.timetable-row {
  display: flex;
  flex-direction: column;
  gap: 0.08rem;
}

.timetable-row span {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #94a3b8;
}

.timetable-row strong {
  font-size: 0.84rem;
  color: #f8fafc;
}

.card-note {
  margin: 0;
  color: #cbd5e1;
  font-size: 0.9rem;
  line-height: 1.55;
  flex: 1;
}

.whatsapp-indicator {
  font-size: 0.78rem;
  font-weight: 700;
  color: #6ee7b7;
  background-color: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(52, 211, 153, 0.24);
  padding: 0.35rem 0.65rem;
  border-radius: 0.45rem;
}

.card-footer {
  border-top: 1px solid rgba(52, 211, 153, 0.14);
  padding-top: 0.8rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.card-timestamp {
  font-size: 0.78rem;
  color: #94a3b8;
}

.card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.btn-amber {
  background-color: #fbbf24;
  color: #05110c;
}

.btn-amber:hover:not(:disabled) {
  background-color: #f59e0b;
}

.error-banner {
  background-color: rgba(248, 113, 113, 0.14);
  border: 1px solid rgba(248, 113, 113, 0.35);
  color: #f87171;
  border-radius: 0.75rem;
  padding: 0.85rem 1rem;
}

.empty-state {
  padding: 2.25rem 1.25rem;
  text-align: center;
  color: #94a3b8;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.85rem;
}

@media (max-width: 820px) {
  .kpi-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
