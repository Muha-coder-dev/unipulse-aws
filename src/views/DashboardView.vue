<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import BookingModal from '../components/BookingModal.vue';
import StatusBadge from '../components/StatusBadge.vue';
import {
  fetchFaults,
  fetchVenues,
  updateFaultStatus,
  updateVenueStatus,
} from '../services/api';
import { isAdmin } from '../services/auth';
import {
  CAMPUS_CATEGORIES,
  FAULT_STATUSES,
  VENUE_STATUSES,
  type CampusCategory,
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
const bookingTarget = ref<VenueItem | null>(null);
const errorMessage = ref('');
const toastReceipt = ref<{ title: string; detail: string } | null>(null);

const searchQuery = ref('');
const selectedScope = ref<'All' | 'Venues' | 'Faults'>('All');
const selectedCategory = ref<'All' | CampusCategory>('All');
const selectedStatus = ref<'All' | CampusStatus>('All');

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

const summary = computed(() => {
  const availableVenues = venues.value.filter((v) => v.status === 'Available').length;
  const activeBookings = venues.value.filter(
    (v) => v.status === 'Booked' || v.status === 'In Session',
  ).length;
  const openFaults = faults.value.filter(
    (f) => f.status === 'Fault Reported' || f.status === 'In Progress',
  ).length;
  const resolvedFaults = faults.value.filter((f) => f.status === 'Resolved').length;

  return { availableVenues, activeBookings, openFaults, resolvedFaults };
});

const combinedItems = computed<PulseItem[]>(() => [...venues.value, ...faults.value]);

const filteredItems = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();

  return combinedItems.value.filter((item) => {
    if (selectedScope.value === 'Venues' && item.kind !== 'venue') {
      return false;
    }
    if (selectedScope.value === 'Faults' && item.kind !== 'fault') {
      return false;
    }
    if (selectedCategory.value !== 'All' && item.category !== selectedCategory.value) {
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
      item.kind === 'fault' ? item.reportedBy : item.activeBooking?.courseOrPurpose ?? '',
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

function openBookingModal(venue: VenueItem): void {
  bookingTarget.value = venue;
}

function handleVenueBooked(updated: VenueItem): void {
  venues.value = venues.value.map((v) => (v.id === updated.id ? updated : v));
  bookingTarget.value = null;
  showReceipt(
    `Venue Booked: ${updated.locationName}`,
    `Reserved for ${updated.activeBooking?.timeSlot ?? 'selected slot'}.`,
  );
}

function goReportFault(item: PulseItem): void {
  void router.push({
    path: '/report',
    query: {
      location: item.locationName,
      category: item.category,
    },
  });
}

async function handleMarkVenueAvailable(venue: VenueItem): Promise<void> {
  busyId.value = venue.id;
  errorMessage.value = '';
  try {
    const updated = await updateVenueStatus(venue.id, { status: 'Available' });
    venues.value = venues.value.map((v) => (v.id === updated.id ? updated : v));
    showReceipt(
      `${updated.locationName} Marked Available`,
      'Students and lecturers can now book this space.',
    );
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to release venue.';
  } finally {
    busyId.value = null;
  }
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
      const whatsappPart = updated.whatsappAlertEnabled && updated.whatsappPhone
        ? ` WhatsApp resolution update dispatched to ${updated.whatsappPhone}.`
        : ' Resolution confirmation logged for the complainant.';
      showReceipt(
        `Fault Resolved · ${updated.locationName}`,
        `Amazon SNS Admin Alert closed.${whatsappPart}`,
      );
    } else {
      showReceipt(
        `Repair Started · ${updated.locationName}`,
        'Maintenance status updated to In Progress.',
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
  selectedCategory.value = 'All';
  selectedStatus.value = 'All';
}

defineExpose({ loadPulse });
</script>

<template>
  <section class="pulse-page">
    <div class="page-header">
      <div>
        <h1>Live Campus Pulse</h1>
        <p class="page-subtitle">
          Real-time Unilorin venue bookings and campus utility &amp; hostel fault tracking.
        </p>
      </div>
      <div class="header-actions">
        <button type="button" class="btn btn-secondary" :disabled="isLoading" @click="loadPulse">
          {{ isLoading ? 'Syncing...' : 'Refresh Pulse' }}
        </button>
        <RouterLink to="/report" class="btn btn-primary">+ Report Fault</RouterLink>
      </div>
    </div>

    <div class="campus-strip card">
      <img
        src="/ABG/campus-midday-walk.jpg"
        alt="Students walking across the University of Ilorin campus"
        class="campus-strip-img"
        @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
      />
      <div class="campus-strip-copy">
        <strong>Unilorin Live Campus Operations</strong>
        <span>
          Real-time room bookings, hostel power &amp; water repairs, and lecture hall readiness across Main Campus &amp; hostels.
        </span>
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

    <div class="summary-strip">
      <div class="summary-card card">
        <span class="summary-label">Available Venues</span>
        <strong class="summary-value text-emerald">{{ summary.availableVenues }}</strong>
      </div>
      <div class="summary-card card">
        <span class="summary-label">In Session / Booked</span>
        <strong class="summary-value text-amber">{{ summary.activeBookings }}</strong>
      </div>
      <div class="summary-card card">
        <span class="summary-label">Open Faults</span>
        <strong class="summary-value text-coral">{{ summary.openFaults }}</strong>
      </div>
      <div class="summary-card card">
        <span class="summary-label">Resolved</span>
        <strong class="summary-value text-slate">{{ summary.resolvedFaults }}</strong>
      </div>
    </div>

    <div class="filters-panel card">
      <div class="search-row">
        <input
          v-model="searchQuery"
          type="search"
          class="input-control search-input"
          placeholder="Search Rubiks Hostel, Sanusi Hostel, LT 1, NLH, ETF Hall, labs..."
          aria-label="Search venues and faults"
        />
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
            Venues &amp; Bookings
          </button>
          <button
            type="button"
            class="scope-btn"
            :class="{ active: selectedScope === 'Faults' }"
            @click="selectedScope = 'Faults'"
          >
            Utility &amp; Faults
          </button>
        </div>
      </div>

      <div class="pill-group">
        <span class="pill-label">Category:</span>
        <button
          type="button"
          class="filter-pill"
          :class="{ 'is-selected': selectedCategory === 'All' }"
          @click="selectedCategory = 'All'"
        >
          All
        </button>
        <button
          v-for="category in CAMPUS_CATEGORIES"
          :key="category"
          type="button"
          class="filter-pill"
          :class="{ 'is-selected': selectedCategory === category }"
          @click="selectedCategory = category"
        >
          {{ category }}
        </button>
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
      <p>No campus venues or fault items match your current filters.</p>
      <button type="button" class="btn btn-secondary" @click="resetFilters">Reset Filters</button>
    </div>

    <div v-else class="board-grid">
      <article v-for="item in filteredItems" :key="item.id" class="pulse-card card">
        <div class="card-top">
          <div class="meta-row">
            <span class="kind-pill" :class="item.kind === 'venue' ? 'kind-venue' : 'kind-fault'">
              {{ item.kind === 'venue' ? 'Venue' : `Fault · ${item.priority}` }}
            </span>
            <span class="category-tag">{{ item.category }}</span>
          </div>
          <StatusBadge :status="item.status" />
        </div>

        <div>
          <h2 class="card-title">{{ item.locationName }}</h2>
          <span class="zone-text">{{ item.zone }}</span>
        </div>

        <p class="card-note">{{ item.note }}</p>

        <div v-if="item.kind === 'venue' && item.activeBooking" class="booking-chip">
          <strong>{{ item.activeBooking.courseOrPurpose }}</strong>
          <span>{{ item.activeBooking.timeSlot }} · {{ item.activeBooking.bookedBy }}</span>
        </div>

        <img
          v-if="item.kind === 'venue' && item.imageUrl"
          :src="item.imageUrl"
          :alt="`Campus photo of ${item.locationName}`"
          class="card-photo"
          @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
        />

        <img
          v-if="item.kind === 'fault' && item.photoUrl"
          :src="item.photoUrl"
          :alt="`Evidence for ${item.locationName}`"
          class="card-photo"
          @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
        />

        <div
          v-if="item.kind === 'fault' && item.whatsappAlertEnabled"
          class="whatsapp-indicator"
        >
          <span>
            {{
              item.status === 'Resolved'
                ? '✓ SNS Alert Closed · WhatsApp Resolution Sent'
                : 'WhatsApp Resolution Alert Armed'
            }}
          </span>
        </div>

        <div class="card-footer">
          <div class="card-timestamp">
            <span>Updated {{ formatUpdatedAt(item.updatedAt) }}</span>
            <span v-if="item.kind === 'fault'"> · {{ item.reportedBy }}</span>
            <span v-else-if="item.capacity"> · {{ item.capacity }} seats</span>
          </div>

          <div class="card-actions">
            <!-- Venue actions -->
            <template v-if="item.kind === 'venue'">
              <template v-if="item.status === 'Available'">
                <button
                  type="button"
                  class="btn btn-primary btn-sm"
                  @click="openBookingModal(item)"
                >
                  Book Venue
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
                <button
                  v-if="isAdmin"
                  type="button"
                  class="btn btn-primary btn-sm"
                  :disabled="busyId === item.id"
                  @click="handleMarkVenueAvailable(item)"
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
            </template>

            <!-- Fault actions -->
            <template v-else>
              <template v-if="item.status === 'Fault Reported' && isAdmin">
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

              <template v-else-if="item.status === 'In Progress' && isAdmin">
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
      </article>
    </div>

    <BookingModal
      :venue="bookingTarget"
      @close="bookingTarget = null"
      @booked="handleVenueBooked"
    />
  </section>
</template>

<style scoped>
.pulse-page {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
}

.page-header h1 {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 800;
  color: #0f172a;
}

.page-subtitle {
  margin: 0.25rem 0 0;
  color: #475569;
  font-size: 0.98rem;
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.campus-strip {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.65rem 0.9rem;
  overflow: hidden;
}

.campus-strip-img {
  width: 96px;
  height: 58px;
  object-fit: cover;
  border-radius: 0.55rem;
  border: 1px solid #e2e8f0;
  flex-shrink: 0;
}

.campus-strip-copy {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.campus-strip-copy strong {
  font-size: 0.92rem;
  color: #0f172a;
}

.campus-strip-copy span {
  font-size: 0.84rem;
  color: #475569;
}

.receipt-toast {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.95rem 1.15rem;
  background-color: #ecfdf5;
  border-color: #059669;
  color: #0f172a;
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
  background-color: #059669;
  margin-top: 0.35rem;
  flex-shrink: 0;
}

.receipt-content strong {
  display: block;
  font-size: 0.95rem;
  color: #059669;
}

.receipt-content p {
  margin: 0.15rem 0 0;
  font-size: 0.88rem;
  color: #0f172a;
}

.toast-close {
  background: transparent;
  border: none;
  color: #475569;
  cursor: pointer;
  font-weight: 700;
}

.summary-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.summary-card {
  padding: 1rem 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
}

.summary-label {
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
}

.summary-value {
  font-size: 1.85rem;
  font-weight: 800;
  color: #0f172a;
}

.text-emerald {
  color: #059669;
}

.text-amber {
  color: #d97706;
}

.text-coral {
  color: #dc2626;
}

.text-slate {
  color: #334155;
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
  flex: 1;
  min-width: 240px;
}

.scope-tabs {
  display: inline-flex;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.6rem;
  padding: 0.22rem;
  gap: 0.22rem;
}

.scope-btn {
  border: none;
  background: transparent;
  padding: 0.42rem 0.78rem;
  border-radius: 0.45rem;
  font-size: 0.84rem;
  font-weight: 700;
  font-family: inherit;
  color: #475569;
  cursor: pointer;
}

.scope-btn.active {
  background-color: #0f172a;
  color: #ffffff;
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
  color: #64748b;
  margin-right: 0.2rem;
}

.filter-pill {
  border: 1px solid #e2e8f0;
  background-color: #ffffff;
  color: #475569;
  padding: 0.34rem 0.75rem;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
}

.filter-pill:hover {
  border-color: #cbd5e1;
  color: #0f172a;
}

.filter-pill.is-selected {
  background-color: #0f172a;
  color: #ffffff;
  border-color: #0f172a;
}

.board-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 1rem;
}

.pulse-card {
  padding: 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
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
  padding: 0.22rem 0.55rem;
  border-radius: 0.4rem;
}

.kind-venue {
  background-color: #ecfdf5;
  color: #059669;
}

.kind-fault {
  background-color: #fef2f2;
  color: #dc2626;
}

.category-tag {
  background-color: #f8fafc;
  color: #334155;
  font-size: 0.74rem;
  font-weight: 700;
  padding: 0.22rem 0.55rem;
  border-radius: 0.4rem;
  border: 1px solid #e2e8f0;
}

.card-title {
  margin: 0;
  font-size: 1.12rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.3;
}

.zone-text {
  font-size: 0.8125rem;
  color: #64748b;
  font-weight: 600;
}

.card-note {
  margin: 0;
  color: #334155;
  font-size: 0.92rem;
  line-height: 1.5;
  flex: 1;
}

.booking-chip {
  background-color: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 0.6rem;
  padding: 0.55rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
  font-size: 0.8125rem;
}

.booking-chip strong {
  color: #0f172a;
}

.booking-chip span {
  color: #92400e;
}

.card-photo {
  width: 100%;
  max-height: 175px;
  object-fit: cover;
  border-radius: 0.6rem;
  border: 1px solid #e2e8f0;
}

.whatsapp-indicator {
  font-size: 0.78rem;
  font-weight: 700;
  color: #059669;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  padding: 0.35rem 0.65rem;
  border-radius: 0.45rem;
}

.card-footer {
  border-top: 1px solid #e2e8f0;
  padding-top: 0.8rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.card-timestamp {
  font-size: 0.78rem;
  color: #64748b;
}

.card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.btn-amber {
  background-color: #d97706;
  color: #ffffff;
}

.btn-amber:hover:not(:disabled) {
  background-color: #b45309;
}

.error-banner {
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  border-radius: 0.75rem;
  padding: 0.85rem 1rem;
}

.empty-state {
  padding: 2.25rem 1.25rem;
  text-align: center;
  color: #475569;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.85rem;
}

@media (max-width: 820px) {
  .summary-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
