<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import StatusBadge from '../components/StatusBadge.vue';
import {
  fetchTransitStops,
  loadDepartureAlertsPreference,
  saveDepartureAlertsPreference,
  submitTransitCheckIn,
} from '../services/api';
import { isParkAdmin } from '../services/auth';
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
  const heavyCount = stops.value.filter((s) => s.crowdLevel === 'Heavy').length;

  if (schoolPark?.crowdLevel === 'Light' && heavyCount <= 1) {
    return {
      tone: 'emerald',
      headline: 'School Park is Light right now — optimal 30-min departure window',
      detail:
        'Unilorin afternoon lecture dismissal typically builds queues at School Park and PS Gate within 30 minutes. Board now for 3–5 min walk-on wait.',
      nextWindow: 'Now: Light · +30 Mins: Moderate Rush Window',
    };
  }

  if (schoolPark?.crowdLevel === 'Heavy' || psGate?.crowdLevel === 'Heavy' || heavyCount >= 2) {
    return {
      tone: 'coral',
      headline: 'Heavy rush window active across Unilorin transit hubs',
      detail:
        'Post-lecture commuter surge at School Park / Tanke Junction. Use the Keke / Shuttle Stand for internal drops or allow 20–25 minutes for coaster boarding.',
      nextWindow: 'Now: Heavy · +30 Mins: Gradual Clearing',
    };
  }

  return {
    tone: 'amber',
    headline: 'Moderate queue building ahead of the 30-min peak lecture rush',
    detail:
      'PS Gate and Tippa Garage are filling steadily every 6–9 minutes. Departing within 15 minutes avoids peak 4:00 PM congestion.',
    nextWindow: 'Now: Moderate · +30 Mins: Heavy Peak Window',
  };
});

async function handleCheckIn(stop: TransitStop, level: TransitCrowdLevel): Promise<void> {
  busyStopId.value = stop.id;
  errorMessage.value = '';
  const reporterRole = isParkAdmin.value ? 'Verified Park Admin' : 'Student Check-In';

  try {
    const updated = await submitTransitCheckIn({
      stopId: stop.id,
      crowdLevel: level,
      reporterRole,
    });
    stops.value = stops.value.map((s) => (s.id === updated.id ? updated : s));
    checkInMessage.value = `${updated.stopName} updated to ${updated.crowdLevel} via ${updated.lastReporterRole} (~${updated.estimatedWaitMins} min wait).`;
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to record queue check-in.';
  } finally {
    busyStopId.value = null;
  }
}

function handleToggleAlerts(): void {
  smartAlertsEnabled.value = !smartAlertsEnabled.value;
  saveDepartureAlertsPreference(smartAlertsEnabled.value);
  checkInMessage.value = smartAlertsEnabled.value
    ? 'Departure Alerts enabled — you will be alerted when School Park drops to Light.'
    : 'Departure Alerts paused.';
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
        <div class="live-eyebrow">
          <span class="pulse-dot" aria-hidden="true"></span>
          School Park &amp; PS Corridor
        </div>
        <h1>Park &amp; Campus Transit</h1>
        <p class="page-subtitle">
          Live queue status, 30-minute Unilorin rush guidance, and one-tap mobile crowd check-ins.
        </p>
      </div>

      <button
        type="button"
        class="alert-toggle-btn"
        :class="{ active: smartAlertsEnabled }"
        @click="handleToggleAlerts"
      >
        <span class="toggle-dot" aria-hidden="true"></span>
        {{ smartAlertsEnabled ? 'Departure Alerts: ON' : 'Enable Departure Alerts' }}
      </button>
    </div>

    <!-- 30-Minute Rush Advisory Banner -->
    <div class="forecast-banner card" :class="`tone-${forecastSummary.tone}`">
      <div class="forecast-main">
        <span class="forecast-eyebrow">30-Minute Unilorin Rush Advisory</span>
        <h2>{{ forecastSummary.headline }}</h2>
        <p>{{ forecastSummary.detail }}</p>
      </div>
      <div class="forecast-window">
        <strong>Rush Window Outlook</strong>
        <span>{{ forecastSummary.nextWindow }}</span>
      </div>
    </div>

    <div v-if="checkInMessage" class="feedback-toast card" role="status">
      <span>{{ checkInMessage }}</span>
      <button type="button" class="toast-close" @click="checkInMessage = ''">✕</button>
    </div>

    <div v-if="errorMessage" class="error-banner" role="alert">{{ errorMessage }}</div>

    <div v-if="isLoading" class="empty-state card">Loading live Unilorin transit hubs...</div>

    <div v-else class="stops-grid">
      <article v-for="stop in stops" :key="stop.id" class="stop-card card">
        <div v-if="stop.imageUrl" class="media-box">
          <img
            :src="stop.imageUrl"
            :alt="`Live view of ${stop.stopName}`"
            class="media-img"
            @error="(e) => { (e.currentTarget as HTMLImageElement).parentElement!.style.display = 'none' }"
          />
          <div class="media-scrim">
            <span class="scrim-corridor">{{ stop.corridor }}</span>
            <strong class="scrim-title">{{ stop.stopName }}</strong>
          </div>
        </div>

        <div class="stop-body">
          <div class="stop-top">
            <span
              class="reporter-badge"
              :class="stop.lastReporterRole === 'Verified Park Admin' ? 'badge-admin' : 'badge-student'"
            >
              {{ stop.lastReporterRole }}
            </span>
            <StatusBadge :status="stop.crowdLevel" />
          </div>

          <div class="metrics-row">
            <div class="metric-cell">
              <span class="metric-label">Est. Wait</span>
              <strong>{{ stop.estimatedWaitMins }} mins</strong>
            </div>
            <div class="metric-cell">
              <span class="metric-label">Frequency</span>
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
              <span>One-Tap Mobile Queue Check-In</span>
              <small>{{ formatUpdatedAt(stop.lastUpdatedAt) }}</small>
            </div>
            <div class="checkin-actions">
              <button
                v-for="level in TRANSIT_CROWD_LEVELS"
                :key="level"
                type="button"
                class="checkin-pill"
                :class="{
                  selected: stop.crowdLevel === level,
                  'pill-emerald': level === 'Light',
                  'pill-amber': level === 'Moderate',
                  'pill-coral': level === 'Heavy',
                }"
                :disabled="busyStopId === stop.id"
                @click="handleCheckIn(stop, level)"
              >
                {{ level }}
              </button>
            </div>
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

.live-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.78rem;
  font-weight: 700;
  color: #059669;
  margin-bottom: 0.25rem;
}

.pulse-dot {
  width: 0.48rem;
  height: 0.48rem;
  border-radius: 999px;
  background-color: #059669;
  animation: pulseRing 2s infinite;
}

@keyframes pulseRing {
  0% {
    box-shadow: 0 0 0 0 rgba(5, 150, 105, 0.55);
  }
  70% {
    box-shadow: 0 0 0 7px rgba(5, 150, 105, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(5, 150, 105, 0);
  }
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
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #475569;
  margin-bottom: 0.25rem;
}

.forecast-main h2 {
  margin: 0;
  font-size: 1.22rem;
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
  min-width: 240px;
}

.forecast-window strong {
  font-size: 0.76rem;
  text-transform: uppercase;
  color: #64748b;
}

.forecast-window span {
  font-size: 0.88rem;
  font-weight: 700;
  color: #0f172a;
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
  grid-template-columns: repeat(auto-fill, minmax(335px, 1fr));
  gap: 1.1rem;
}

.stop-card {
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

.stop-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(15, 23, 42, 0.06);
}

.media-box {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background-color: #0f172a;
}

.media-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}

.stop-card:hover .media-img {
  transform: scale(1.03);
}

.media-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.15) 60%);
  padding: 0.9rem 1.05rem;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  color: #ffffff;
}

.scrim-corridor {
  font-size: 0.74rem;
  font-weight: 700;
  color: #cbd5e1;
}

.scrim-title {
  font-size: 1.1rem;
  font-weight: 800;
}

.stop-body {
  padding: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  flex: 1;
}

.stop-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
}

.reporter-badge {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.24rem 0.58rem;
  border-radius: 0.4rem;
}

.badge-admin {
  background-color: #0f172a;
  color: #ffffff;
}

.badge-student {
  background-color: #f1f5f9;
  color: #334155;
  border: 1px solid #e2e8f0;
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
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #64748b;
}

.metric-cell strong {
  font-size: 0.95rem;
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
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.45rem;
}

.checkin-pill {
  border: 1px solid #e2e8f0;
  background-color: #f8fafc;
  color: #0f172a;
  padding: 0.54rem 0.5rem;
  border-radius: 0.6rem;
  font-size: 0.82rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.checkin-pill:hover:not(:disabled) {
  border-color: #94a3b8;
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
