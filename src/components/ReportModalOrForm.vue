<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { UNILORIN_PRESET_LOCATIONS } from '../data/mockUnilorinData';
import { createCampusReport } from '../services/api';
import {
  CAMPUS_CATEGORIES,
  REPORTABLE_STATUSES,
  type CampusCategory,
  type CampusItem,
  type CampusStatus,
} from '../types/unipulse';

const emit = defineEmits<{
  submitted: [item: CampusItem];
}>();

const CUSTOM_LOCATION_OPTION = '__custom__';

const selectedPreset = ref<string>(UNILORIN_PRESET_LOCATIONS[0].locationName);
const customLocation = ref('');
const customZone = ref('');
const photoPreviewUrl = ref('');
const isSubmitting = ref(false);
const errorMessage = ref('');
const successItem = ref<CampusItem | null>(null);

const form = reactive<{
  category: CampusCategory;
  status: CampusStatus;
  note: string;
  reportedBy: string;
  photoUrl: string;
}>({
  category: 'Lecture Hall',
  status: 'Fault Reported',
  note: '',
  reportedBy: '',
  photoUrl: '',
});

const isCustomLocation = computed(() => selectedPreset.value === CUSTOM_LOCATION_OPTION);

const resolvedLocationName = computed(() => {
  if (isCustomLocation.value) {
    return customLocation.value.trim();
  }
  return selectedPreset.value;
});

const resolvedZone = computed(() => {
  if (isCustomLocation.value) {
    return customZone.value.trim() || 'Main Campus';
  }
  return (
    UNILORIN_PRESET_LOCATIONS.find((item) => item.locationName === selectedPreset.value)?.zone ??
    'Main Campus'
  );
});

const activePreviewSrc = computed(() => photoPreviewUrl.value || form.photoUrl.trim());

function handleFileSelect(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) {
    photoPreviewUrl.value = '';
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    errorMessage.value = 'Please choose an image smaller than 2 MB.';
    input.value = '';
    return;
  }

  errorMessage.value = '';
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      photoPreviewUrl.value = reader.result;
    }
  };
  reader.readAsDataURL(file);
}

function clearPhoto(): void {
  photoPreviewUrl.value = '';
  form.photoUrl = '';
}

async function handleSubmit(): Promise<void> {
  errorMessage.value = '';
  successItem.value = null;

  if (!resolvedLocationName.value) {
    errorMessage.value = 'Please select or enter a Unilorin venue or campus location.';
    return;
  }

  if (form.note.trim().length < 6) {
    errorMessage.value = 'Please provide a brief note (at least 6 characters) describing the status or issue.';
    return;
  }

  isSubmitting.value = true;
  try {
    const created = await createCampusReport({
      locationName: resolvedLocationName.value,
      zone: resolvedZone.value,
      category: form.category,
      status: form.status,
      note: form.note.trim(),
      reportedBy: form.reportedBy.trim() || 'Student / Class Rep',
      photoUrl: activePreviewSrc.value || undefined,
    });

    successItem.value = created;
    form.note = '';
    photoPreviewUrl.value = '';
    form.photoUrl = '';
    if (isCustomLocation.value) {
      customLocation.value = '';
      customZone.value = '';
    }
    emit('submitted', created);
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to submit update. Please try again.';
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <form class="report-form card" @submit.prevent="handleSubmit">
    <div class="form-grid">
      <div class="field-group">
        <label for="preset-location">Venue / Campus Location *</label>
        <select id="preset-location" v-model="selectedPreset" class="input-control">
          <option
            v-for="preset in UNILORIN_PRESET_LOCATIONS"
            :key="preset.locationName"
            :value="preset.locationName"
          >
            {{ preset.locationName }} — {{ preset.zone }}
          </option>
          <option :value="CUSTOM_LOCATION_OPTION">+ Other Unilorin Location (Custom)</option>
        </select>
      </div>

      <div v-if="isCustomLocation" class="field-row-2">
        <div class="field-group">
          <label for="custom-location">Custom Location Name *</label>
          <input
            id="custom-location"
            v-model="customLocation"
            type="text"
            class="input-control"
            placeholder="e.g., Faculty of Law Moot Court"
          />
        </div>
        <div class="field-group">
          <label for="custom-zone">Faculty / Campus Area</label>
          <input
            id="custom-zone"
            v-model="customZone"
            type="text"
            class="input-control"
            placeholder="e.g., Main Campus or Mini Campus"
          />
        </div>
      </div>

      <div class="field-row-2">
        <div class="field-group">
          <label for="report-category">Category *</label>
          <select id="report-category" v-model="form.category" class="input-control">
            <option v-for="category in CAMPUS_CATEGORIES" :key="category" :value="category">
              {{ category }}
            </option>
          </select>
        </div>

        <div class="field-group">
          <label for="report-status">Status *</label>
          <select id="report-status" v-model="form.status" class="input-control">
            <option v-for="status in REPORTABLE_STATUSES" :key="status" :value="status">
              {{ status }}
            </option>
          </select>
        </div>
      </div>

      <div class="field-group">
        <label for="report-note">Details / Note *</label>
        <textarea
          id="report-note"
          v-model="form.note"
          rows="4"
          class="input-control"
          placeholder="Example: LT 1 is free until 2:00 PM, or feeder tripped in Block B lab..."
        ></textarea>
      </div>

      <div class="field-row-2">
        <div class="field-group">
          <label for="reported-by">Reported By (Optional)</label>
          <input
            id="reported-by"
            v-model="form.reportedBy"
            type="text"
            class="input-control"
            placeholder="e.g., 300L Class Rep, Lecturer, COMSIT"
          />
        </div>

        <div class="field-group">
          <label for="photo-url">Photo URL (Optional)</label>
          <input
            id="photo-url"
            v-model="form.photoUrl"
            type="url"
            class="input-control"
            placeholder="https://... (or upload image below)"
          />
        </div>
      </div>

      <div class="field-group">
        <label for="photo-file">Optional Photo Proof (Upload Preview)</label>
        <input
          id="photo-file"
          type="file"
          accept="image/*"
          class="input-control file-input"
          @change="handleFileSelect"
        />
      </div>

      <div v-if="activePreviewSrc" class="preview-box">
        <img :src="activePreviewSrc" alt="Selected fault or venue photo preview" class="preview-img" />
        <button type="button" class="btn btn-secondary btn-sm" @click="clearPhoto">
          Remove Photo
        </button>
      </div>
    </div>

    <div v-if="errorMessage" class="alert alert-error" role="alert">
      {{ errorMessage }}
    </div>

    <div v-if="successItem" class="alert alert-success" role="status">
      <strong>Updated!</strong> "{{ successItem.locationName }}" is now marked
      <strong>{{ successItem.status }}</strong> on the live board.
    </div>

    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
        {{ isSubmitting ? 'Submitting Update...' : 'Publish to Campus Board' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.report-form {
  padding: 1.5rem;
}

.form-grid {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.field-row-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.field-group label {
  font-size: 0.875rem;
  font-weight: 700;
  color: #1e293b;
}

.file-input {
  padding: 0.5rem;
  background-color: #f8fafc;
}

.preview-box {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  border-radius: 0.65rem;
  background-color: #f8fafc;
  border: 1px solid #cbd5e1;
}

.preview-img {
  width: 96px;
  height: 72px;
  object-fit: cover;
  border-radius: 0.5rem;
  border: 1px solid #cbd5e1;
}

.alert {
  margin-top: 1rem;
  padding: 0.85rem 1rem;
  border-radius: 0.65rem;
  font-size: 0.9375rem;
}

.alert-error {
  background-color: #fef2f2;
  color: #991b1b;
  border: 1px solid #fecaca;
}

.alert-success {
  background-color: #ecfdf5;
  color: #065f46;
  border: 1px solid #a7f3d0;
}

.form-actions {
  margin-top: 1.25rem;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 680px) {
  .field-row-2 {
    grid-template-columns: 1fr;
  }
}
</style>
