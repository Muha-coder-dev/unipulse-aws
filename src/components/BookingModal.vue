<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import { currentUser } from '../services/auth';
import { createVenueBooking } from '../services/api';
import { BOOKING_TIME_SLOTS, type VenueItem } from '../types/unipulse';

const props = defineProps<{
  venue: VenueItem | null;
}>();

const emit = defineEmits<{
  close: [];
  booked: [venue: VenueItem];
}>();

const form = reactive({
  timeSlot: BOOKING_TIME_SLOTS[1],
  courseOrPurpose: '',
  bookedBy: currentUser.value?.name ?? '',
});

const isSubmitting = ref(false);
const errorMessage = ref('');

watch(
  () => props.venue,
  (nextVenue) => {
    if (nextVenue) {
      errorMessage.value = '';
      form.courseOrPurpose = '';
      form.bookedBy = currentUser.value?.name ?? 'Student / Class Rep';
    }
  },
);

async function handleSubmit(): Promise<void> {
  if (!props.venue) {
    return;
  }
  if (form.courseOrPurpose.trim().length < 3) {
    errorMessage.value = 'Please enter a course code or booking purpose.';
    return;
  }

  isSubmitting.value = true;
  errorMessage.value = '';
  try {
    const updated = await createVenueBooking({
      venueId: props.venue.id,
      locationName: props.venue.locationName,
      timeSlot: form.timeSlot,
      courseOrPurpose: form.courseOrPurpose.trim(),
      bookedBy: form.bookedBy.trim() || 'Student / Class Rep',
    });
    emit('booked', updated);
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Could not complete booking.';
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <div v-if="venue" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="booking-title">
    <div class="modal-card card">
      <div class="modal-header">
        <div>
          <span class="eyebrow">Quick Time-Slot Booking</span>
          <h2 id="booking-title">{{ venue.locationName }}</h2>
          <p class="modal-sub">{{ venue.zone }} · {{ venue.category }}</p>
        </div>
        <button type="button" class="close-btn" aria-label="Close modal" @click="emit('close')">
          ✕
        </button>
      </div>

      <form class="booking-form" @submit.prevent="handleSubmit">
        <div class="field-group">
          <label for="booking-slot">Select Time Slot</label>
          <select id="booking-slot" v-model="form.timeSlot" class="input-control">
            <option v-for="slot in BOOKING_TIME_SLOTS" :key="slot" :value="slot">
              {{ slot }}
            </option>
          </select>
        </div>

        <div class="field-group">
          <label for="booking-purpose">Course Code or Study Purpose *</label>
          <input
            id="booking-purpose"
            v-model="form.courseOrPurpose"
            type="text"
            class="input-control"
            placeholder="e.g., CSC 301 Tutorial / Group Study"
          />
        </div>

        <div class="field-group">
          <label for="booking-owner">Reserved By</label>
          <input
            id="booking-owner"
            v-model="form.bookedBy"
            type="text"
            class="input-control"
            placeholder="Your name or class rep role"
          />
        </div>

        <div v-if="errorMessage" class="alert-error" role="alert">{{ errorMessage }}</div>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" @click="emit('close')">Cancel</button>
          <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
            {{ isSubmitting ? 'Reserving...' : 'Confirm Venue Booking' }}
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
  background-color: rgba(15, 23, 42, 0.58);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
}

.modal-card {
  width: 100%;
  max-width: 500px;
  padding: 1.5rem;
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
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #059669;
  margin-bottom: 0.2rem;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
  color: #0f172a;
}

.modal-sub {
  margin: 0.2rem 0 0;
  font-size: 0.875rem;
  color: #64748b;
}

.close-btn {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  width: 2rem;
  height: 2rem;
  cursor: pointer;
  color: #475569;
  font-weight: 700;
}

.booking-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.38rem;
}

.field-group label {
  font-size: 0.875rem;
  font-weight: 700;
  color: #0f172a;
}

.alert-error {
  background-color: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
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
