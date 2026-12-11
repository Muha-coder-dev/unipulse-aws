<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import { updateVenueStatus } from '../services/api';
import { currentUser } from '../services/auth';
import { READING_WINDOWS, VENUE_STATUSES, type VenueItem, type VenueStatus } from '../types/unipulse';

const props = defineProps<{
  venue: VenueItem | null;
}>();

const emit = defineEmits<{
  close: [];
  updated: [venue: VenueItem];
}>();

const form = reactive({
  status: 'Available' as VenueStatus,
  nextReadingWindow: READING_WINDOWS[1],
  note: '',
  updatedBy: currentUser.value?.name ?? '',
});

const isSubmitting = ref(false);
const errorMessage = ref('');

watch(
  () => props.venue,
  (nextVenue) => {
    if (nextVenue) {
      errorMessage.value = '';
      form.status = nextVenue.status;
      form.nextReadingWindow = nextVenue.nextReadingWindow;
      form.note = nextVenue.note;
      form.updatedBy = currentUser.value?.name ?? 'Class Rep / Student';
    }
  },
);

async function handleSubmit(): Promise<void> {
  if (!props.venue) {
    return;
  }
  isSubmitting.value = true;
  errorMessage.value = '';
  try {
    const updated = await updateVenueStatus(props.venue.id, {
      status: form.status,
      nextReadingWindow: form.nextReadingWindow,
      note: form.note.trim(),
      updatedBy: form.updatedBy.trim() || 'Student / Class Rep',
    });
    emit('updated', updated);
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to update hall status.';
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <div v-if="venue" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="hall-status-title">
    <div class="modal-card card">
      <div class="modal-header">
        <div>
          <span class="eyebrow">Timetable &amp; TDB Study Availability</span>
          <h2 id="hall-status-title">{{ venue.locationName }}</h2>
          <p class="modal-sub">{{ venue.scheduledCourse }}</p>
        </div>
        <button type="button" class="close-btn" aria-label="Close modal" @click="emit('close')">
          ✕
        </button>
      </div>

      <form class="status-form" @submit.prevent="handleSubmit">
        <div class="field-group">
          <label for="venue-status">Current Hall Status</label>
          <select id="venue-status" v-model="form.status" class="input-control">
            <option v-for="status in VENUE_STATUSES" :key="status" :value="status">
              {{ status === 'Available' ? 'Available (Open for TDB / Study)' : 'In Session (Scheduled Class Ongoing)' }}
            </option>
          </select>
        </div>

        <div class="field-group">
          <label for="reading-window">Free Reading / TDB Window</label>
          <select id="reading-window" v-model="form.nextReadingWindow" class="input-control">
            <option v-for="win in READING_WINDOWS" :key="win" :value="win">
              {{ win }}
            </option>
          </select>
        </div>

        <div class="field-group">
          <label for="hall-note">Live Condition Note (Power, Lighting, Seating)</label>
          <textarea
            id="hall-note"
            v-model="form.note"
            rows="3"
            class="input-control"
            placeholder="e.g., Class ended early; lights & fans working for evening/TDB reading..."
          ></textarea>
        </div>

        <div class="field-group">
          <label for="updated-by">Updated By</label>
          <input
            id="updated-by"
            v-model="form.updatedBy"
            type="text"
            class="input-control"
            placeholder="Your name or class rep title"
          />
        </div>

        <div v-if="errorMessage" class="alert-error" role="alert">{{ errorMessage }}</div>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" @click="emit('close')">Cancel</button>
          <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
            {{ isSubmitting ? 'Updating...' : 'Save Availability Update' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  background-color: rgba(5, 17, 12, 0.78);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
}

.modal-card {
  width: 100%;
  max-width: 520px;
  padding: 1.65rem;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1.15rem;
}

.eyebrow {
  display: block;
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #34d399;
  margin-bottom: 0.2rem;
}

.modal-header h2 {
  margin: 0;
  font-family: 'Fraunces', Georgia, serif;
  font-size: 1.3rem;
  font-weight: 700;
  color: #f8fafc;
}

.modal-sub {
  margin: 0.25rem 0 0;
  font-size: 0.85rem;
  color: #94a3b8;
}

.close-btn {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(52, 211, 153, 0.22);
  border-radius: 0.5rem;
  width: 2rem;
  height: 2rem;
  cursor: pointer;
  color: #cbd5e1;
  font-weight: 700;
}

.status-form {
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field-group label {
  font-size: 0.85rem;
  font-weight: 700;
  color: #e2e8f0;
}

.alert-error {
  background-color: rgba(248, 113, 113, 0.14);
  color: #f87171;
  border: 1px solid rgba(248, 113, 113, 0.35);
  border-radius: 0.6rem;
  padding: 0.75rem 0.9rem;
  font-size: 0.875rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.65rem;
  margin-top: 0.25rem;
}
</style>
