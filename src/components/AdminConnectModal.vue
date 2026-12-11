<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import { submitAdminConnectRequest } from '../services/api';
import { currentUser } from '../services/auth';
import { ADMIN_CONNECT_TOPICS, type AdminConnectTopic } from '../types/unipulse';

const props = defineProps<{
  open: boolean;
  initialTopic?: AdminConnectTopic;
}>();

const emit = defineEmits<{
  close: [];
}>();

const isSubmitting = ref(false);
const errorMessage = ref('');
const submittedRef = ref('');

const form = reactive({
  topic: 'Faculty Timetable Onboarding' as AdminConnectTopic,
  name: currentUser.value?.name ?? '',
  email: currentUser.value?.email ?? '',
  unitOrFaculty: currentUser.value?.department ?? '',
  message: '',
});

watch(
  () => [props.open, props.initialTopic] as const,
  ([isOpen, topic]) => {
    if (isOpen) {
      errorMessage.value = '';
      submittedRef.value = '';
      if (topic) {
        form.topic = topic;
      }
      if (!form.name && currentUser.value?.name) {
        form.name = currentUser.value.name;
      }
      if (!form.email && currentUser.value?.email) {
        form.email = currentUser.value.email;
      }
    }
  },
);

async function handleSubmit(): Promise<void> {
  errorMessage.value = '';
  if (!form.name.trim() || !form.email.trim() || form.message.trim().length < 6) {
    errorMessage.value = 'Please fill in your name, email, and a short message.';
    return;
  }

  isSubmitting.value = true;
  try {
    const result = await submitAdminConnectRequest({
      topic: form.topic,
      name: form.name.trim(),
      email: form.email.trim(),
      unitOrFaculty: form.unitOrFaculty.trim() || 'University of Ilorin',
      message: form.message.trim(),
    });
    submittedRef.value = result.referenceId;
    form.message = '';
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Unable to send admin request.';
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <div
    v-if="open"
    class="modal-backdrop"
    role="dialog"
    aria-modal="true"
    aria-labelledby="connect-admin-title"
  >
    <div class="modal-card card">
      <div class="modal-header">
        <div>
          <span class="eyebrow">Direct Campus Desk · admin@unipulse.unilorin.edu.ng</span>
          <h2 id="connect-admin-title">Connect with <span class="accent">UniPulse Admin</span></h2>
        </div>
        <button type="button" class="close-btn" aria-label="Close modal" @click="emit('close')">
          ✕
        </button>
      </div>

      <form class="connect-form" @submit.prevent="handleSubmit">
        <div class="field-group">
          <label for="connect-topic">Request Channel</label>
          <select id="connect-topic" v-model="form.topic" class="input-control">
            <option v-for="topic in ADMIN_CONNECT_TOPICS" :key="topic" :value="topic">
              {{ topic }}
            </option>
          </select>
        </div>

        <div class="field-row-2">
          <div class="field-group">
            <label for="connect-name">Your Name *</label>
            <input
              id="connect-name"
              v-model="form.name"
              type="text"
              class="input-control"
              placeholder="e.g., Dr. A. Suleiman or Class Rep"
            />
          </div>
          <div class="field-group">
            <label for="connect-email">Unilorin Email *</label>
            <input
              id="connect-email"
              v-model="form.email"
              type="email"
              class="input-control"
              placeholder="name@unilorin.edu.ng"
            />
          </div>
        </div>

        <div class="field-group">
          <label for="connect-unit">Faculty / Works Unit / Park Stand</label>
          <input
            id="connect-unit"
            v-model="form.unitOrFaculty"
            type="text"
            class="input-control"
            placeholder="e.g., Faculty of CIS, Works Electrical Unit, or School Park"
          />
        </div>

        <div class="field-group">
          <label for="connect-msg">Details *</label>
          <textarea
            id="connect-msg"
            v-model="form.message"
            rows="3"
            class="input-control"
            placeholder="Share timetable details, Works Dept onboarding request, or park verification info..."
          ></textarea>
        </div>

        <div v-if="errorMessage" class="alert-error" role="alert">{{ errorMessage }}</div>

        <div v-if="submittedRef" class="alert-success" role="status">
          <strong>Dispatched ({{ submittedRef }})</strong> — Routed to
          <code>admin@unipulse.unilorin.edu.ng</code> for UniPulse Admin review.
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" @click="emit('close')">Close</button>
          <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
            {{ isSubmitting ? 'Sending...' : 'Send to UniPulse Admin' }}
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
  z-index: 65;
  background-color: rgba(5, 17, 12, 0.78);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
}

.modal-card {
  width: 100%;
  max-width: 560px;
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
  color: #34d399;
  margin-bottom: 0.2rem;
}

.modal-header h2 {
  margin: 0;
  font-family: 'Fraunces', Georgia, serif;
  font-size: 1.4rem;
  font-weight: 700;
  color: #f8fafc;
}

.accent {
  color: #34d399;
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

.connect-form {
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.field-row-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field-group label {
  font-size: 0.84rem;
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

.alert-success {
  background-color: rgba(16, 185, 129, 0.16);
  color: #6ee7b7;
  border: 1px solid rgba(52, 211, 153, 0.35);
  border-radius: 0.6rem;
  padding: 0.75rem 0.9rem;
  font-size: 0.875rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.65rem;
}

@media (max-width: 580px) {
  .field-row-2 {
    grid-template-columns: 1fr;
  }
}
</style>
