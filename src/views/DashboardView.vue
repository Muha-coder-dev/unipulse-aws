<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import StatusBadge from '../components/StatusBadge.vue';
import { apiState, fetchCampusItems, updateReportStatus } from '../services/api';
import {
  CAMPUS_CATEGORIES,
  CAMPUS_STATUSES,
  type CampusCategory,
  type CampusItem,
  type CampusStatus,
} from '../types/unipulse';

const items = ref<CampusItem[]>([]);
const isLoading = ref(true);
const updatingId = ref<string | null>(null);
const actionError = ref('');

const searchQuery = ref('');
const selectedCategory = ref<'All' | CampusCategory>('All');
const selectedStatus = ref<'All' | CampusStatus>('All');

async function loadBoard(): Promise<void> {
  isLoading.value = true;
  actionError.value = '';
  try {
    items.value = await fetchCampusItems();
  } catch (error) {
    actionError.value =
      error instanceof Error ? error.message : 'Unable to load campus board.';
  } finally {
    isLoading.value = false;
  }
}

onMounted(() => {
  void loadBoard();
});

const summary = computed(() => {
  const total = items.value.length;
  const available = items.value.filter((item) => item.status === 'Available').length;
  const activeFaults = items.value.filter(
    (item) => item.status === 'Fault Reported' || item.status === 'In Progress',
  ).length;
  const resolved = items.value.filter((item) => item.status === 'Resolved').length;

  return { total, available, activeFaults, resolved };
});

const filteredItems = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();

  return items.value.filter((item) => {
    if (selectedCategory.value !== 'All' && item.category !== selectedCategory.value) {
      return false;
    }
    if (selectedStatus.value !== 'All' && item.status !== selectedStatus.value) {
      return false;
    }
    if (!q) {
      return true;
    }
    const haystack = [item.locationName, item.zone ?? '', item.category, item.note, item.reportedBy ?? '']
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
});

function formatUpdatedAt(isoString: string): string {
  const timestamp = new Date(isoString).getTime();
  if (Number.isNaN(timestamp)) {
    return 'Just now';
  }
  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) {
    return 'Just now';
  }
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }
  return new Date(timestamp).toLocaleDateString();
}

async function handleStatusUpdate(item: CampusItem, nextStatus: CampusStatus): Promise<void> {
  if (item.status === nextStatus) {
    return;
  }
  updatingId.value = item.id;
  actionError.value = '';
  try {
    const updated = await updateReportStatus(item.id, { status: nextStatus });
    items.value = items.value.map((entry) => (entry.id === item.id ? updated : entry));
  } catch (error) {
    actionError.value =
      error instanceof Error ? error.message : 'Unable to update status.';
  } finally {
    updatingId.value = null;
  }
}

function resetFilters(): void {
  searchQuery.value = '';
  selectedCategory.value = 'All';
  selectedStatus.value = 'All';
}
</script>

<template>
  <section class="page-stack">
    <div class="page-header">
      <div>
        <h1>Live Campus Board</h1>
        <p class="page-subtitle">
          Real-time University of Ilorin lecture halls, labs, and campus utility status.
        </p>
      </div>
      <div class="header-actions">
        <button type="button" class="btn btn-secondary" :disabled="isLoading" @click="loadBoard">
          {{ isLoading ? 'Refreshing...' : 'Refresh Board' }}
        </button>
        <RouterLink to="/report" class="btn btn-primary">+ Report / Update Status</RouterLink>
      </div>
    </div>

    <div v-if="apiState.mode === 'demo'" class="demo-banner">
      <strong>Demo Mode:</strong> Showing local Unilorin campus data. Connect
      <code>VITE_API_BASE_URL</code> in <code>.env</code> to sync with AWS API Gateway.
    </div>

    <div class="summary-strip">
      <div class="summary-card card">
        <span class="summary-label">Total Tracked</span>
        <strong class="summary-value">{{ summary.total }}</strong>
      </div>
      <div class="summary-card card">
        <span class="summary-label">Available Venues</span>
        <strong class="summary-value text-emerald">{{ summary.available }}</strong>
      </div>
      <div class="summary-card card">
        <span class="summary-label">Active Faults</span>
        <strong class="summary-value text-rose">{{ summary.activeFaults }}</strong>
      </div>
      <div class="summary-card card">
        <span class="summary-label">Resolved Items</span>
        <strong class="summary-value text-slate">{{ summary.resolved }}</strong>
      </div>
    </div>

    <div class="filters-panel card">
      <div class="search-row">
        <input
          v-model="searchQuery"
          type="search"
          class="input-control search-input"
          placeholder="Search Unilorin halls, labs, faculties, or fault notes..."
          aria-label="Search campus venues and fault reports"
        />
        <button
          v-if="searchQuery || selectedCategory !== 'All' || selectedStatus !== 'All'"
          type="button"
          class="btn btn-secondary"
          @click="resetFilters"
        >
          Clear Filters
        </button>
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
          v-for="status in CAMPUS_STATUSES"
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

    <div v-if="actionError" class="error-banner" role="alert">
      {{ actionError }}
    </div>

    <div v-if="isLoading" class="empty-state card">
      Loading live campus pulse...
    </div>

    <div v-else-if="filteredItems.length === 0" class="empty-state card">
      <p>No campus venues or reports match your current filters.</p>
      <button type="button" class="btn btn-secondary" @click="resetFilters">Show All Items</button>
    </div>

    <div v-else class="board-grid">
      <article v-for="item in filteredItems" :key="item.id" class="status-card card">
        <div class="card-top">
          <div class="meta-row">
            <span class="category-tag">{{ item.category }}</span>
            <span v-if="item.zone" class="zone-text">{{ item.zone }}</span>
          </div>
          <StatusBadge :status="item.status" />
        </div>

        <h2 class="card-title">{{ item.locationName }}</h2>
        <p class="card-note">{{ item.note }}</p>

        <img
          v-if="item.photoUrl"
          :src="item.photoUrl"
          :alt="`Photo for ${item.locationName}`"
          class="card-photo"
        />

        <div class="card-footer">
          <div class="card-timestamp">
            <span>Updated {{ formatUpdatedAt(item.updatedAt) }}</span>
            <span v-if="item.reportedBy"> · {{ item.reportedBy }}</span>
          </div>

          <div class="card-actions">
            <button
              v-if="item.status !== 'In Progress' && item.status !== 'Available'"
              type="button"
              class="btn btn-secondary btn-sm"
              :disabled="updatingId === item.id"
              @click="handleStatusUpdate(item, 'In Progress')"
            >
              Mark In Progress
            </button>
            <button
              v-if="item.status !== 'Resolved'"
              type="button"
              class="btn btn-primary btn-sm"
              :disabled="updatingId === item.id"
              @click="handleStatusUpdate(item, 'Resolved')"
            >
              Mark Resolved
            </button>
            <button
              v-if="item.status === 'Resolved' || item.status === 'In Session'"
              type="button"
              class="btn btn-secondary btn-sm"
              :disabled="updatingId === item.id"
              @click="handleStatusUpdate(item, 'Available')"
            >
              Mark Available
            </button>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.page-stack {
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
  font-size: 1.75rem;
  font-weight: 800;
  color: #0f172a;
  margin: 0;
}

.page-subtitle {
  margin: 0.25rem 0 0;
  color: #475569;
  font-size: 1rem;
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.demo-banner {
  background-color: #fffbeb;
  border: 1px solid #fde68a;
  color: #78350f;
  border-radius: 0.75rem;
  padding: 0.75rem 1rem;
  font-size: 0.9375rem;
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
  gap: 0.3rem;
}

.summary-label {
  font-size: 0.8125rem;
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
  color: #047857;
}

.text-rose {
  color: #b91c1c;
}

.text-slate {
  color: #334155;
}

.filters-panel {
  padding: 1.15rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.search-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.search-input {
  flex: 1;
  min-width: 220px;
}

.pill-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.pill-label {
  font-size: 0.8125rem;
  font-weight: 700;
  color: #475569;
  margin-right: 0.25rem;
}

.filter-pill {
  border: 1px solid #cbd5e1;
  background-color: #ffffff;
  color: #334155;
  padding: 0.38rem 0.8rem;
  border-radius: 999px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.filter-pill:hover {
  border-color: #94a3b8;
  background-color: #f8fafc;
}

.filter-pill.is-selected {
  background-color: #0f172a;
  color: #ffffff;
  border-color: #0f172a;
}

.board-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1rem;
}

.status-card {
  padding: 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.category-tag {
  background-color: #f1f5f9;
  color: #1e293b;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.25rem 0.6rem;
  border-radius: 0.4rem;
  border: 1px solid #e2e8f0;
}

.zone-text {
  font-size: 0.8125rem;
  color: #64748b;
  font-weight: 600;
}

.card-title {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.3;
}

.card-note {
  margin: 0;
  color: #334155;
  font-size: 0.95rem;
  line-height: 1.5;
  flex: 1;
}

.card-photo {
  width: 100%;
  max-height: 180px;
  object-fit: cover;
  border-radius: 0.65rem;
  border: 1px solid #e2e8f0;
}

.card-footer {
  border-top: 1px solid #e2e8f0;
  padding-top: 0.8rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.card-timestamp {
  font-size: 0.8125rem;
  color: #64748b;
}

.card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.error-banner {
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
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
