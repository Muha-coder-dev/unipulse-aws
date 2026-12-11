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
        <h1>Park &amp; <span class="accent">Campus Transit</span></h1>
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
}

.alert-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.62rem 1.05rem;
  border-radius: 999px;
  border: 1px solid rgba(52, 211, 153, 0.24);
  background-color: #06140f;
  color: #e2e8f0;
  font-size: 0.875rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
}

.alert-toggle-btn.active {
  background-color: rgba(16, 185, 129, 0.16);
  color: #34d399;
  border-color: #34d399;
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
  border-left: 5px solid #10b981;
}

.forecast-banner.tone-emerald {
  border-left-color: #34d399;
}

.forecast-banner.tone-amber {
  border-left-color: #fbbf24;
}

.forecast-banner.tone-coral {
  border-left-color: #f87171;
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
  color: #34d399;
  margin-bottom: 0.25rem;
}

.forecast-main h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: #f8fafc;
}

.forecast-main p {
  margin: 0.35rem 0 0;
  color: #cbd5e1;
  font-size: 0.94rem;
  line-height: 1.5;
}

.forecast-window {
  background-color: #081c15;
  border: 1px solid rgba(52, 211, 153, 0.22);
  border-radius: 0.7rem;
  padding: 0.75rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 240px;
}

.forecast-window strong {
  font-size: 0.74rem;
  text-transform: uppercase;
  color: #94a3b8;
}

.forecast-window span {
  font-size: 0.88rem;
  font-weight: 700;
  color: #6ee7b7;
}

.feedback-toast {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.8rem 1rem;
  background-color: rgba(16, 185, 129, 0.14);
  border-color: #34d399;
  color: #6ee7b7;
  font-weight: 600;
  font-size: 0.9rem;
}

.toast-close {
  background: transparent;
  border: none;
  color: #cbd5e1;
  cursor: pointer;
  font-weight: 700;
}

.stops-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(335px, 1fr));
  gap: 1.15rem;
}

.stop-card {
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.3s ease;
}

.stop-card:hover {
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

.stop-card:hover .media-img {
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

.scrim-corridor {
  font-size: 0.72rem;
  font-weight: 700;
  color: #34d399;
}

.scrim-title {
  font-family: 'Fraunces', Georgia, serif;
  font-size: 1.12rem;
  font-weight: 700;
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
  background-color: rgba(110, 231, 183, 0.18);
  color: #6ee7b7;
  border: 1px solid rgba(52, 211, 153, 0.32);
}

.badge-student {
  background-color: #081c15;
  color: #cbd5e1;
  border: 1px solid rgba(52, 211, 153, 0.18);
}

.metrics-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.55rem;
  background-color: #081c15;
  border: 1px solid rgba(52, 211, 153, 0.16);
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
  color: #94a3b8;
}

.metric-cell strong {
  font-size: 0.95rem;
  color: #f8fafc;
}

.stop-note {
  margin: 0;
  font-size: 0.9rem;
  color: #cbd5e1;
  line-height: 1.5;
  flex: 1;
}

.checkin-section {
  border-top: 1px solid rgba(52, 211, 153, 0.14);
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
  color: #e2e8f0;
}

.checkin-header small {
  color: #94a3b8;
  font-weight: 600;
}

.checkin-actions {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.45rem;
}

.checkin-pill {
  border: 1px solid rgba(52, 211, 153, 0.2);
  background-color: #081c15;
  color: #cbd5e1;
  padding: 0.56rem 0.5rem;
  border-radius: 0.6rem;
  font-size: 0.82rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.checkin-pill:hover:not(:disabled) {
  border-color: #34d399;
  color: #ffffff;
}

.checkin-pill.selected.pill-emerald {
  background-color: #10b981;
  color: #05110c;
  border-color: #34d399;
}

.checkin-pill.selected.pill-amber {
  background-color: #fbbf24;
  color: #05110c;
  border-color: #fbbf24;
}

.checkin-pill.selected.pill-coral {
  background-color: #f87171;
  color: #05110c;
  border-color: #f87171;
}

.error-banner {
  background-color: rgba(248, 113, 113, 0.14);
  border: 1px solid rgba(248, 113, 113, 0.35);
  color: #f87171;
  border-radius: 0.75rem;
  padding: 0.85rem 1rem;
}

.empty-state {
  padding: 2rem;
  text-align: center;
  color: #94a3b8;
}
</style>
