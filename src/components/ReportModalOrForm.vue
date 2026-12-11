<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { UNILORIN_PRESET_LOCATIONS } from '../data/mockUnilorinData';
import { createFaultReport, uploadFaultPhoto } from '../services/api';
import { currentUser } from '../services/auth';
import {
  FAULT_CATEGORIES,
  FAULT_PRIORITIES,
  type FaultCategory,
  type FaultItem,
  type FaultPriority,
} from '../types/unipulse';

const emit = defineEmits<{
  submitted: [fault: FaultItem];
}>();

const route = useRoute();
const CUSTOM_LOCATION_OPTION = '__custom__';

const selectedPreset = ref<string>(UNILORIN_PRESET_LOCATIONS[0].locationName);
const customLocation = ref('');
const customZone = ref('');
const uploadedPhotoUrl = ref('');
const uploadStatusNote = ref('');
const isUploadingPhoto = ref(false);
const isSubmitting = ref(false);
const errorMessage = ref('');
const successFault = ref<FaultItem | null>(null);

const form = reactive<{
  category: FaultCategory;
  priority: FaultPriority;
  note: string;
  reportedBy: string;
  whatsappAlertEnabled: boolean;
  whatsappPhone: string;
}>({
  category: UNILORIN_PRESET_LOCATIONS[0].defaultCategory,
  priority: 'High',
  note: '',
  reportedBy: currentUser.value?.name ?? '',
  whatsappAlertEnabled: true,
  whatsappPhone: '',
});

watch(
  () => route.query,
  (query) => {
    const loc = typeof query.location === 'string' ? query.location : '';
    const cat = typeof query.category === 'string' ? query.category : '';

    if (loc) {
      const match = UNILORIN_PRESET_LOCATIONS.find(
        (p) => p.locationName.toLowerCase() === loc.toLowerCase(),
      );
      if (match) {
        selectedPreset.value = match.locationName;
        form.category = match.defaultCategory;
      } else {
        selectedPreset.value = CUSTOM_LOCATION_OPTION;
        customLocation.value = loc;
      }
    }

    if (cat && FAULT_CATEGORIES.includes(cat as FaultCategory)) {
      form.category = cat as FaultCategory;
    }
  },
  { immediate: true },
);

const isCustomLocation = computed(() => selectedPreset.value === CUSTOM_LOCATION_OPTION);

const resolvedLocationName = computed(() =>
  isCustomLocation.value ? customLocation.value.trim() : selectedPreset.value,
);

const resolvedZone = computed(() => {
  if (isCustomLocation.value) {
    return customZone.value.trim() || 'Main Campus';
  }
  return (
    UNILORIN_PRESET_LOCATIONS.find((item) => item.locationName === selectedPreset.value)?.zone ??
    'Main Campus'
  );
});

function handlePresetChange(): void {
  const preset = UNILORIN_PRESET_LOCATIONS.find(
    (item) => item.locationName === selectedPreset.value,
  );
  if (preset) {
    form.category = preset.defaultCategory;
  }
}

async function handleFileSelect(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) {
    return;
  }

  if (file.size > 3 * 1024 * 1024) {
    errorMessage.value = 'Please choose an image smaller than 3 MB.';
    input.value = '';
    return;
  }

  errorMessage.value = '';
  isUploadingPhoto.value = true;
  uploadStatusNote.value = 'Uploading evidence via S3 presigned URL...';

  try {
    const result = await uploadFaultPhoto(file);
    uploadedPhotoUrl.value = result.fileUrl;
    uploadStatusNote.value =
      result.storageMode === 's3'
        ? 'Uploaded directly to Amazon S3.'
        : 'Photo attached cleanly (live preview ready).';
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to attach photo.';
    uploadStatusNote.value = '';
  } finally {
    isUploadingPhoto.value = false;
  }
}

function clearPhoto(): void {
  uploadedPhotoUrl.value = '';
  uploadStatusNote.value = '';
}

async function handleSubmit(): Promise<void> {
  errorMessage.value = '';
  successFault.value = null;

  if (!resolvedLocationName.value) {
    errorMessage.value = 'Please select or enter a Unilorin hall, lab, or hostel.';
    return;
  }

  if (form.note.trim().length < 6) {
    errorMessage.value = 'Please describe the fault in at least 6 characters.';
    return;
  }

  if (form.whatsappAlertEnabled && !form.whatsappPhone.trim()) {
    errorMessage.value =
      'Enter your WhatsApp phone number or turn off WhatsApp resolution alerts.';
    return;
  }

  isSubmitting.value = true;
  try {
    const created = await createFaultReport({
      locationName: resolvedLocationName.value,
      zone: resolvedZone.value,
      category: form.category,
      priority: form.priority,
      note: form.note.trim(),
      reportedBy: form.reportedBy.trim() || currentUser.value?.name || 'Unilorin Student',
      photoUrl: uploadedPhotoUrl.value || undefined,
      whatsappAlertEnabled: form.whatsappAlertEnabled,
      whatsappPhone: form.whatsappPhone.trim() || undefined,
    });

    successFault.value = created;
    form.note = '';
    uploadedPhotoUrl.value = '';
    uploadStatusNote.value = '';
    if (isCustomLocation.value) {
      customLocation.value = '';
      customZone.value = '';
    }
    emit('submitted', created);
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to submit fault report.';
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <form class="report-form card" @submit.prevent="handleSubmit">
    <div class="form-grid">
      <div class="field-group">
        <label for="preset-location">Lecture Hall / Lab / Hostel *</label>
        <select
          id="preset-location"
          v-model="selectedPreset"
          class="input-control"
          @change="handlePresetChange"
        >
          <option
            v-for="preset in UNILORIN_PRESET_LOCATIONS"
            :key="preset.locationName"
            :value="preset.locationName"
          >
            {{ preset.locationName }} — {{ preset.zone }}
          </option>
          <option :value="CUSTOM_LOCATION_OPTION">+ Custom Unilorin Hall or Facility</option>
        </select>
      </div>

      <div v-if="isCustomLocation" class="field-row-2">
        <div class="field-group">
          <label for="custom-location">Custom Hall / Facility Name *</label>
          <input
            id="custom-location"
            v-model="customLocation"
            type="text"
            class="input-control"
            placeholder="e.g., Faculty of Law Lecture Theatre 2"
          />
        </div>
        <div class="field-group">
          <label for="custom-zone">Faculty / Hostel Area</label>
          <input
            id="custom-zone"
            v-model="customZone"
            type="text"
            class="input-control"
            placeholder="e.g., Main Campus or Student Hostels"
          />
        </div>
      </div>

      <div class="field-group">
        <label>Fault Category *</label>
        <div class="category-pills" role="radiogroup" aria-label="Fault Category">
          <button
            v-for="category in FAULT_CATEGORIES"
            :key="category"
            type="button"
            class="category-pill"
            :class="{ selected: form.category === category }"
            @click="form.category = category"
          >
            {{ category }}
          </button>
        </div>
      </div>

      <div class="field-row-2">
        <div class="field-group">
          <label for="fault-priority">Priority Level *</label>
          <select id="fault-priority" v-model="form.priority" class="input-control">
            <option v-for="priority in FAULT_PRIORITIES" :key="priority" :value="priority">
              {{ priority }}
            </option>
          </select>
        </div>

        <div class="field-group">
          <label for="reported-by">Reported By</label>
          <input
            id="reported-by"
            v-model="form.reportedBy"
            type="text"
            class="input-control"
            placeholder="e.g., 300L CS Student or Class Rep"
          />
        </div>
      </div>

      <div class="field-group">
        <label for="fault-description">Fault Details *</label>
        <textarea
          id="fault-description"
          v-model="form.note"
          rows="4"
          class="input-control"
          placeholder="Example: Grid power is on, but 4 ceiling LED tubes at the back row are dead during night reading (TDB)..."
        ></textarea>
      </div>

      <div class="field-group">
        <label for="photo-file">Photo Evidence (Amazon S3 Presigned Upload)</label>
        <input
          id="photo-file"
          type="file"
          accept="image/*"
          class="input-control file-input"
          :disabled="isUploadingPhoto"
          @change="handleFileSelect"
        />
        <small v-if="uploadStatusNote" class="upload-note">{{ uploadStatusNote }}</small>
      </div>

      <div v-if="uploadedPhotoUrl" class="preview-box">
        <img
          :src="uploadedPhotoUrl"
          alt="Fault evidence preview"
          class="preview-img"
          @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
        />
        <button type="button" class="btn btn-secondary btn-sm" @click="clearPhoto">
          Remove Photo
        </button>
      </div>

      <div class="whatsapp-box">
        <label class="toggle-row">
          <input v-model="form.whatsappAlertEnabled" type="checkbox" class="toggle-checkbox" />
          <span>
            <strong>WhatsApp Resolution Alert (Optional)</strong>
            <small>Receive an instant WhatsApp confirmation when Works Dept resolves this fault</small>
          </span>
        </label>

        <div v-if="form.whatsappAlertEnabled" class="whatsapp-phone-field">
          <label for="whatsapp-phone">WhatsApp Phone Number</label>
          <input
            id="whatsapp-phone"
            v-model="form.whatsappPhone"
            type="tel"
            class="input-control"
            placeholder="e.g., +2348031234567"
          />
        </div>
      </div>
    </div>

    <div v-if="errorMessage" class="alert alert-error" role="alert">
      {{ errorMessage }}
    </div>

    <div v-if="successFault" class="alert alert-success" role="status">
      <strong>Routed to Works Dept!</strong> "{{ successFault.locationName }}" ({{
        successFault.category
      }}) is now live under <strong>Fault Reported</strong>.
    </div>

    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="isSubmitting || isUploadingPhoto">
        {{ isSubmitting ? 'Routing to Works Dept...' : 'Submit Fault to Works Dept' }}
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
  color: #e2e8f0;
}

.category-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.category-pill {
  border: 1px solid rgba(52, 211, 153, 0.2);
  background-color: #081c15;
  color: #cbd5e1;
  padding: 0.48rem 0.88rem;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.category-pill:hover {
  border-color: #34d399;
  color: #6ee7b7;
}

.category-pill.selected {
  background-color: #10b981;
  color: #05110c;
  border-color: #34d399;
  font-weight: 700;
}

.file-input {
  padding: 0.48rem;
}

.upload-note {
  font-size: 0.78rem;
  color: #34d399;
  font-weight: 600;
}

.preview-box {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  border-radius: 0.65rem;
  background-color: #081c15;
  border: 1px solid rgba(52, 211, 153, 0.22);
}

.preview-img {
  width: 112px;
  height: 76px;
  object-fit: cover;
  border-radius: 0.5rem;
  border: 1px solid rgba(52, 211, 153, 0.2);
}

.whatsapp-box {
  background-color: #081c15;
  border: 1px solid rgba(52, 211, 153, 0.18);
  border-radius: 0.75rem;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.toggle-row {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  cursor: pointer;
}

.toggle-checkbox {
  width: 1.15rem;
  height: 1.15rem;
  accent-color: #10b981;
  margin-top: 0.15rem;
}

.toggle-row span {
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
}

.toggle-row strong {
  font-size: 0.92rem;
  color: #f8fafc;
}

.toggle-row small {
  font-size: 0.82rem;
  color: #94a3b8;
}

.whatsapp-phone-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.whatsapp-phone-field label {
  font-size: 0.82rem;
  font-weight: 700;
  color: #e2e8f0;
}

.alert {
  margin-top: 1rem;
  padding: 0.85rem 1rem;
  border-radius: 0.65rem;
  font-size: 0.92rem;
}

.alert-error {
  background-color: rgba(248, 113, 113, 0.14);
  color: #f87171;
  border: 1px solid rgba(248, 113, 113, 0.35);
}

.alert-success {
  background-color: rgba(16, 185, 129, 0.16);
  color: #6ee7b7;
  border: 1px solid rgba(52, 211, 153, 0.35);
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
