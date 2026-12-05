<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  isCognitoConfigured,
  signInWithCredentials,
  signUpWithCredentials,
  startInstantPreview,
} from '../services/auth';
import type { UserRole } from '../types/unipulse';

const route = useRoute();
const router = useRouter();

const mode = ref<'signin' | 'signup'>(route.query.mode === 'signup' ? 'signup' : 'signin');
const isSubmitting = ref(false);
const errorMessage = ref('');

const form = reactive({
  name: '',
  email: '',
  password: '',
  department: '',
  role: 'student' as UserRole,
});

watch(
  () => route.query.mode,
  (nextMode) => {
    if (nextMode === 'signup' || nextMode === 'signin') {
      mode.value = nextMode;
    }
  },
);

function redirectToWorkspace(): void {
  const target = typeof route.query.redirect === 'string' ? route.query.redirect : '/pulse';
  void router.push(target);
}

async function handleSubmit(): Promise<void> {
  errorMessage.value = '';
  isSubmitting.value = true;

  try {
    if (mode.value === 'signin') {
      await signInWithCredentials({
        email: form.email,
        password: form.password,
        role: form.role,
      });
    } else {
      await signUpWithCredentials({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        department: form.department,
      });
    }
    redirectToWorkspace();
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Authentication failed. Please try again.';
  } finally {
    isSubmitting.value = false;
  }
}

function handleInstantRole(role: UserRole): void {
  startInstantPreview(role);
  redirectToWorkspace();
}
</script>

<template>
  <section class="auth-wrapper">
    <div class="auth-card card">
      <div class="auth-campus-banner">
        <div class="auth-banner-overlay">
          <span class="auth-eyebrow">
            {{ isCognitoConfigured ? 'Amazon Cognito JWT Auth' : 'Unilorin Campus Access' }}
          </span>
          <h1>{{ mode === 'signin' ? 'Sign In to UniPulse' : 'Create Your UniPulse Account' }}</h1>
          <p>
            Access live lecture hall bookings, hostel fault resolution, and School Park queue forecasts.
          </p>
        </div>
      </div>

      <div class="tab-switch" role="tablist">
        <button
          type="button"
          class="tab-btn"
          :class="{ active: mode === 'signin' }"
          @click="mode = 'signin'"
        >
          Sign In
        </button>
        <button
          type="button"
          class="tab-btn"
          :class="{ active: mode === 'signup' }"
          @click="mode = 'signup'"
        >
          Create Account
        </button>
      </div>

      <form class="auth-form" @submit.prevent="handleSubmit">
        <div class="role-selector">
          <label class="selector-label">Select Campus Role</label>
          <div class="role-grid">
            <button
              type="button"
              class="role-option"
              :class="{ selected: form.role === 'student' }"
              @click="form.role = 'student'"
            >
              <strong>Student / Class Rep</strong>
              <span>Book open halls, report faults, check park queues</span>
            </button>
            <button
              type="button"
              class="role-option"
              :class="{ selected: form.role === 'admin' }"
              @click="form.role = 'admin'"
            >
              <strong>Facility Admin</strong>
              <span>Manage bookings, start repairs &amp; resolve faults</span>
            </button>
          </div>
        </div>

        <div v-if="mode === 'signup'" class="field-group">
          <label for="auth-name">Full Name</label>
          <input
            id="auth-name"
            v-model="form.name"
            type="text"
            class="input-control"
            placeholder="e.g., Aisha Ibrahim"
          />
        </div>

        <div class="field-group">
          <label for="auth-email">University Email</label>
          <input
            id="auth-email"
            v-model="form.email"
            type="email"
            class="input-control"
            placeholder="name@students.unilorin.edu.ng"
          />
        </div>

        <div class="field-group">
          <label for="auth-password">Password</label>
          <input
            id="auth-password"
            v-model="form.password"
            type="password"
            class="input-control"
            placeholder="Enter password (min. 6 characters)"
          />
        </div>

        <div v-if="mode === 'signup'" class="field-group">
          <label for="auth-dept">Faculty / Unit (Optional)</label>
          <input
            id="auth-dept"
            v-model="form.department"
            type="text"
            class="input-control"
            placeholder="e.g., Faculty of CIS or Works Unit"
          />
        </div>

        <div v-if="errorMessage" class="alert-error" role="alert">{{ errorMessage }}</div>

        <button type="submit" class="btn btn-primary btn-full" :disabled="isSubmitting">
          {{
            isSubmitting
              ? 'Authenticating...'
              : mode === 'signin'
                ? 'Sign In & Enter Workspace'
                : 'Create Account & Continue'
          }}
        </button>
      </form>

      <div class="quick-access">
        <span>Instant 1-click access:</span>
        <div class="quick-btns">
          <button type="button" class="btn btn-secondary btn-sm" @click="handleInstantRole('student')">
            Student Preview
          </button>
          <button type="button" class="btn btn-secondary btn-sm" @click="handleInstantRole('admin')">
            Facility Admin Preview
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.auth-wrapper {
  display: flex;
  justify-content: center;
  padding-top: 0.75rem;
}

.auth-card {
  width: 100%;
  max-width: 540px;
  padding: 1.75rem;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.auth-campus-banner {
  border-radius: 0.75rem;
  overflow: hidden;
  background-image: url('/ABG/campus-midday-walk.jpg');
  background-size: cover;
  background-position: center;
}

.auth-banner-overlay {
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.92), rgba(15, 23, 42, 0.74));
  padding: 1.25rem;
  color: #ffffff;
}

.auth-eyebrow {
  display: inline-block;
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #6ee7b7;
  margin-bottom: 0.25rem;
}

.auth-banner-overlay h1 {
  margin: 0;
  font-size: 1.45rem;
  font-weight: 800;
  color: #ffffff;
}

.auth-banner-overlay p {
  margin: 0.35rem 0 0;
  color: #e2e8f0;
  font-size: 0.9rem;
}

.tab-switch {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.65rem;
  padding: 0.25rem;
  gap: 0.25rem;
}

.tab-btn {
  border: none;
  background: transparent;
  padding: 0.52rem;
  border-radius: 0.45rem;
  font-weight: 700;
  font-family: inherit;
  color: #475569;
  cursor: pointer;
}

.tab-btn.active {
  background-color: #ffffff;
  color: #0f172a;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.selector-label {
  display: block;
  font-size: 0.85rem;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 0.45rem;
}

.role-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.65rem;
}

.role-option {
  text-align: left;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.65rem;
  padding: 0.7rem 0.8rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  cursor: pointer;
  font-family: inherit;
}

.role-option strong {
  font-size: 0.88rem;
  color: #0f172a;
}

.role-option span {
  font-size: 0.76rem;
  color: #64748b;
  line-height: 1.35;
}

.role-option.selected {
  background-color: #ecfdf5;
  border-color: #059669;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field-group label {
  font-size: 0.85rem;
  font-weight: 700;
  color: #0f172a;
}

.alert-error {
  background-color: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
  border-radius: 0.6rem;
  padding: 0.75rem 0.9rem;
  font-size: 0.88rem;
}

.btn-full {
  width: 100%;
  padding: 0.75rem 1rem;
}

.quick-access {
  border-top: 1px solid #e2e8f0;
  padding-top: 1rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  font-size: 0.82rem;
  color: #64748b;
}

.quick-btns {
  display: flex;
  gap: 0.5rem;
}

@media (max-width: 540px) {
  .role-grid {
    grid-template-columns: 1fr;
  }
}
</style>
