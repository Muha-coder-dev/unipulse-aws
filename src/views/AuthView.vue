<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BrandLogo from '../components/BrandLogo.vue';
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
        <img
          src="/ABG/campus-midday-walk.jpg"
          alt="Unilorin campus walkway"
          class="banner-bg"
          @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
        />
        <div class="auth-banner-overlay">
          <div class="banner-top">
            <BrandLogo compact />
            <span class="auth-eyebrow">
              {{ isCognitoConfigured ? 'Amazon Cognito JWT' : 'Unilorin Campus Access' }}
            </span>
          </div>
          <h1>
            {{ mode === 'signin' ? 'Sign In to' : 'Join' }}
            <span class="accent">UniPulse</span>
          </h1>
          <p>
            Access live lecture hall TDB windows, School Park transit updates, and Works Dept fault tracking.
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
          <label class="selector-label">Campus Role</label>
          <div class="role-grid">
            <button
              type="button"
              class="role-option"
              :class="{ selected: form.role === 'student' }"
              @click="form.role = 'student'"
            >
              <strong>Student / Rep</strong>
              <span>Check TDB halls, submit transit check-ins &amp; faults</span>
            </button>
            <button
              type="button"
              class="role-option"
              :class="{ selected: form.role === 'admin' }"
              @click="form.role = 'admin'"
            >
              <strong>Works Admin</strong>
              <span>Triage, repair &amp; resolve campus facility faults</span>
            </button>
            <button
              type="button"
              class="role-option"
              :class="{ selected: form.role === 'park_admin' }"
              @click="form.role = 'park_admin'"
            >
              <strong>Park Admin</strong>
              <span>Post verified School Park &amp; PS Gate queue status</span>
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
          <label for="auth-dept">Faculty / Works Unit (Optional)</label>
          <input
            id="auth-dept"
            v-model="form.department"
            type="text"
            class="input-control"
            placeholder="e.g., Faculty of CIS or Works Electrical Unit"
          />
        </div>

        <div v-if="errorMessage" class="alert-error" role="alert">{{ errorMessage }}</div>

        <button type="submit" class="btn btn-primary btn-full" :disabled="isSubmitting">
          {{
            isSubmitting
              ? 'Authenticating...'
              : mode === 'signin'
                ? 'Sign In & Open Pulse'
                : 'Create Account & Continue'
          }}
        </button>
      </form>

      <div class="quick-access">
        <span>Quick role preview:</span>
        <div class="quick-btns">
          <button type="button" class="btn btn-secondary btn-sm" @click="handleInstantRole('student')">
            Student
          </button>
          <button type="button" class="btn btn-secondary btn-sm" @click="handleInstantRole('admin')">
            Works Admin
          </button>
          <button type="button" class="btn btn-secondary btn-sm" @click="handleInstantRole('park_admin')">
            Park Admin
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
  padding-top: 0.5rem;
}

.auth-card {
  width: 100%;
  max-width: 580px;
  padding: 1.75rem;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.auth-campus-banner {
  position: relative;
  border-radius: 0.75rem;
  overflow: hidden;
  background-color: #081c15;
  border: 1px solid rgba(52, 211, 153, 0.2);
}

.banner-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 0;
}

.auth-banner-overlay {
  position: relative;
  z-index: 1;
  background: linear-gradient(135deg, rgba(6, 20, 15, 0.92), rgba(8, 28, 21, 0.76));
  padding: 1.25rem;
  color: #ffffff;
}

.banner-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  margin-bottom: 0.75rem;
}

.auth-eyebrow {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #34d399;
}

.auth-banner-overlay h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #ffffff;
}

.accent {
  color: #34d399;
}

.auth-banner-overlay p {
  margin: 0.35rem 0 0;
  color: #cbd5e1;
  font-size: 0.9rem;
}

.tab-switch {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  background-color: #081c15;
  border: 1px solid rgba(52, 211, 153, 0.18);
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
  color: #94a3b8;
  cursor: pointer;
}

.tab-btn.active {
  background-color: #10b981;
  color: #05110c;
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
  color: #e2e8f0;
  margin-bottom: 0.45rem;
}

.role-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.55rem;
}

.role-option {
  text-align: left;
  background-color: #081c15;
  border: 1px solid rgba(52, 211, 153, 0.18);
  border-radius: 0.65rem;
  padding: 0.68rem 0.72rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  cursor: pointer;
  font-family: inherit;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.role-option strong {
  font-size: 0.84rem;
  color: #f8fafc;
}

.role-option span {
  font-size: 0.74rem;
  color: #94a3b8;
  line-height: 1.35;
}

.role-option.selected {
  background-color: rgba(16, 185, 129, 0.16);
  border-color: #34d399;
}

.role-option.selected strong {
  color: #6ee7b7;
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
  font-size: 0.88rem;
}

.btn-full {
  width: 100%;
  padding: 0.75rem 1rem;
}

.quick-access {
  border-top: 1px solid rgba(52, 211, 153, 0.14);
  padding-top: 1rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  font-size: 0.82rem;
  color: #94a3b8;
}

.quick-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

@media (max-width: 600px) {
  .role-grid {
    grid-template-columns: 1fr;
  }
}
</style>
