<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import StatusBadge from '../components/StatusBadge.vue';
import {
  fetchTransitStops,
  loadDepartureAlertsPreference,
  saveDepartureAlertsPreference,
  submitTransitCheckIn,
} from '../services/api';
import {
  TRANSIT_CROWD_LEVELS,
  type TransitCrowdLevel,
  type TransitStop,
} from '../types/unipulse';

const stops = ref<TransitStop[]>([]);
const isLoading = ref(true);
const busyStopId = ref<string | null>(null);
const smartAlertsEnabled = ref(loadDepartureAlertsPreference());
const checkInMessage = ref('');
const errorMessage = ref('');

async function loadTransit(): Promise<void> {
  isLoading.value = true;
  errorMessage.value = '';
  try {
    stops.value = await fetchTransitStops();
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to load transit board.';
  } finally {
    isLoading.value = false;
  }
}

onMounted(() => {
  void loadTransit();
});

const forecastSummary = computed(() => {
  const schoolPark = stops.value.find((s) => s.id === 'transit-school-park');
  const psGate = stops.value.find((s) => s.id === 'transit-ps-gate');
  const heavyCount = stops.value.filter((s) => s.crowdLevel === 'Heavy Rush').length;

  if (schoolPark?.crowdLevel === 'Free / Walk-On' && heavyCount <= 1) {
    return {
      tone: 'emerald',
      headline: 'Park is free right now — best window to leave campus',
      detail:
        'School Park Terminus and Faculty Loop currently have walk-on boarding (3–5 min wait). Moderate build-up expected in 30 mins as afternoon lectures wrap up.',
      nextWindow: '+15 min: Stable · +30 min: Moderate Queue',
    };
  }

  if (schoolPark?.crowdLevel === 'Heavy Rush' || psGate?.crowdLevel === 'Heavy Rush' || heavyCount >= 2) {
    return {
      tone: 'coral',
      headline: 'Heavy queue expected in 30 mins after afternoon lectures',
      detail:
        'High commuter surge detected at major exit gates. Consider using Faculty Shuttle Loop or waiting 25–30 minutes for the next coaster wave.',
      nextWindow: '+15 min: Heavy Rush · +30 min: Easing Slowly',
    };
  }

  return {
    tone: 'amber',
    headline: 'Moderate queue building at PS Gate & Tippa Garage',
    detail:
      'Buses are clearing every 6–9 minutes. Boarding now avoids the heavier 30-minute post-lecture rush.',
    nextWindow: '+15 min: Moderate · +30 min: Peak Surge Window',
  };
});

async function handleCheckIn(stop: TransitStop, level: TransitCrowdLevel): Promise<void> {
  busyStopId.value = stop.id;
  errorMessage.value = '';
  try {
    const updated = await submitTransitCheckIn({
      stopId: stop.id,
      crowdLevel: level,
    });
    stops.value = stops.value.map((s) => (s.id === updated.id ? updated : s));
    checkInMessage.value = `Live check-in recorded for ${updated.stopName}: ${updated.crowdLevel} (~${updated.estimatedWaitMins} min wait).`;
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to record check-in.';
  } finally {
    busyStopId.value = null;
  }
}

function handleToggleAlerts(): void {
  smartAlertsEnabled.value = !smartAlertsEnabled.value;
  saveDepartureAlertsPreference(smartAlertsEnabled.value);
  checkInMessage.value = smartAlertsEnabled.value
    ? 'Smart Departure Alerts enabled — you will receive a notification when School Park drops to Free / Walk-On.'
    : 'Smart Departure Alerts paused.';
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
  return `${Math.floor(mins / 60)}h ago`;
}
</script>

<template>
  <section class="transit-page">
    <div class="page-header">
      <div>
        <h1>Park &amp; Transit Intelligence</h1>
        <p class="page-subtitle">
          Live Unilorin shuttle wait times, student crowd check-ins, and 30-minute departure forecasts.
        </p>
      </div>

      <button
        type="button"
        class="alert-toggle-btn"
        :class="{ active: smartAlertsEnabled }"
        @click="handleToggleAlerts"
      >
        <span class="toggle-dot" aria-hidden="true"></span>
        {{ smartAlertsEnabled ? 'Smart Departure Alerts: ON' : 'Enable Smart Departure Alerts' }}
      </button>
    </div>

    <div class="forecast-banner card" :class="`tone-${forecastSummary.tone}`">
      <div class="forecast-main">
        <span class="forecast-eyebrow">30-Minute Smart Queue Forecast</span>
        <h2>{{ forecastSummary.headline }}</h2>
        <p>{{ forecastSummary.detail }}</p>
      </div>
      <div class="forecast-visuals">
        <div class="forecast-snap">
          <img
            src="/ABG/park-quiet-offpeak.jpg"
            alt="Off-peak quiet campus park window"
            @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
          />
          <span>Off-Peak Walk-On</span>
        </div>
        <div class="forecast-snap">
          <img
            src="/ABG/park-rush-queue.jpg"
            alt="Rush hour student queue at School Park"
            @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
          />
          <span>Post-Lecture Rush</span>
        </div>
      </div>
      <div class="forecast-window">
        <strong>Projected Trend</strong>
        <span>{{ forecastSummary.nextWindow }}</span>
      </div>
    </div>

    <div v-if="checkInMessage" class="feedback-toast card" role="status">
      <span>{{ checkInMessage }}</span>
      <button type="button" class="toast-close" @click="checkInMessage = ''">✕</button>
    </div>

    <div v-if="errorMessage" class="error-banner" role="alert">{{ errorMessage }}</div>

    <div v-if="isLoading" class="empty-state card">Loading live Unilorin transit stops...</div>

    <div v-else class="stops-grid">
      <article v-for="stop in stops" :key="stop.id" class="stop-card card">
        <img
          v-if="stop.imageUrl"
          :src="stop.imageUrl"
          :alt="`Live view of ${stop.stopName}`"
          class="stop-photo"
          @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
        />

        <div class="stop-top">
          <div>
            <h2>{{ stop.stopName }}</h2>
            <span class="corridor-text">{{ stop.corridor }}</span>
          </div>
          <StatusBadge :status="stop.crowdLevel" />
        </div>

        <div class="metrics-row">
          <div class="metric-cell">
            <span class="metric-label">Est. Wait</span>
            <strong>{{ stop.estimatedWaitMins }} mins</strong>
          </div>
          <div class="metric-cell">
            <span class="metric-label">Shuttle Freq</span>
            <strong>{{ stop.shuttleFrequency }}</strong>
          </div>
          <div class="metric-cell">
            <span class="metric-label">Check-Ins</span>
            <strong>{{ stop.checkInCount }}</strong>
          </div>
        </div>

        <p class="stop-note">{{ stop.note }}</p>

        <div class="checkin-section">
          <div class="checkin-header">
            <span>One-Tap Live Crowd Check-In</span>
            <small>Updated {{ formatUpdatedAt(stop.lastUpdatedAt) }}</small>
          </div>
          <div class="checkin-actions">
            <button
              v-for="level in TRANSIT_CROWD_LEVELS"
              :key="level"
              type="button"
              class="checkin-pill"
              :class="{
                selected: stop.crowdLevel === level,
                'pill-emerald': level === 'Free / Walk-On',
                'pill-amber': level === 'Moderate Queue',
                'pill-coral': level === 'Heavy Rush',
              }"
              :disabled="busyStopId === stop.id"
              @click="handleCheckIn(stop, level)"
            >
              {{ level }}
            </button>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.transit-page {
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
}

.alert-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.62rem 1.05rem;
  border-radius: 999px;
  border: 1px solid #e2e8f0;
  background-color: #ffffff;
  color: #0f172a;
  font-size: 0.875rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
}

.alert-toggle-btn.active {
  background-color: #ecfdf5;
  color: #059669;
  border-color: #059669;
}

.toggle-dot {
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 999px;
  background-color: currentColor;
}

.forecast-banner {
  padding: 1.35rem 1.5rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  border-left: 5px solid #059669;
}

.forecast-banner.tone-emerald {
  border-left-color: #059669;
  background-color: #f0fdf4;
}

.forecast-banner.tone-amber {
  border-left-color: #d97706;
  background-color: #fffbeb;
}

.forecast-banner.tone-coral {
  border-left-color: #dc2626;
  background-color: #fef2f2;
}

.forecast-main {
  flex: 1;
  min-width: 260px;
}

.forecast-eyebrow {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #475569;
  margin-bottom: 0.25rem;
}

.forecast-main h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
  color: #0f172a;
}

.forecast-main p {
  margin: 0.35rem 0 0;
  color: #334155;
  font-size: 0.94rem;
  line-height: 1.5;
}

.forecast-window {
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 0.7rem;
  padding: 0.75rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 230px;
}

.forecast-window strong {
  font-size: 0.78rem;
  text-transform: uppercase;
  color: #64748b;
}

.forecast-window span {
  font-size: 0.88rem;
  font-weight: 700;
  color: #0f172a;
}

.forecast-visuals {
  display: flex;
  gap: 0.65rem;
}

.forecast-snap {
  width: 112px;
  border-radius: 0.6rem;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  background-color: #ffffff;
}

.forecast-snap img {
  width: 100%;
  height: 58px;
  object-fit: cover;
  display: block;
}

.forecast-snap span {
  display: block;
  padding: 0.25rem 0.4rem;
  font-size: 0.7rem;
  font-weight: 700;
  color: #0f172a;
  text-align: center;
}

.stop-photo {
  width: 100%;
  height: 155px;
  object-fit: cover;
  border-radius: 0.65rem;
  border: 1px solid #e2e8f0;
}

.feedback-toast {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.8rem 1rem;
  background-color: #ecfdf5;
  border-color: #a7f3d0;
  color: #059669;
  font-weight: 600;
  font-size: 0.9rem;
}

.toast-close {
  background: transparent;
  border: none;
  color: #475569;
  cursor: pointer;
  font-weight: 700;
}

.stops-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 1rem;
}

.stop-card {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.stop-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.stop-top h2 {
  margin: 0;
  font-size: 1.12rem;
  font-weight: 800;
  color: #0f172a;
}

.corridor-text {
  font-size: 0.8125rem;
  color: #64748b;
  font-weight: 600;
}

.metrics-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.55rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.65rem;
  padding: 0.65rem;
}

.metric-cell {
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
}

.metric-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #64748b;
}

.metric-cell strong {
  font-size: 0.96rem;
  color: #0f172a;
}

.stop-note {
  margin: 0;
  font-size: 0.9rem;
  color: #475569;
  line-height: 1.5;
  flex: 1;
}

.checkin-section {
  border-top: 1px solid #e2e8f0;
  padding-top: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.checkin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.78rem;
  font-weight: 700;
  color: #0f172a;
}

.checkin-header small {
  color: #64748b;
  font-weight: 600;
}

.checkin-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.checkin-pill {
  border: 1px solid #e2e8f0;
  background-color: #ffffff;
  color: #334155;
  padding: 0.36rem 0.68rem;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
}

.checkin-pill.selected.pill-emerald {
  background-color: #059669;
  color: #ffffff;
  border-color: #059669;
}

.checkin-pill.selected.pill-amber {
  background-color: #d97706;
  color: #ffffff;
  border-color: #d97706;
}

.checkin-pill.selected.pill-coral {
  background-color: #dc2626;
  color: #ffffff;
  border-color: #dc2626;
}

.error-banner {
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  border-radius: 0.75rem;
  padding: 0.85rem 1rem;
}

.empty-state {
  padding: 2rem;
  text-align: center;
  color: #475569;
}
</style>
