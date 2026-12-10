<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router';
import {
  currentRole,
  cycleActiveRole,
  getRoleLabel,
  isAuthenticated,
  signOut,
} from '../services/auth';
import BrandLogo from './BrandLogo.vue';

const router = useRouter();

function handleSignOut(): void {
  signOut();
  void router.push('/');
}

function handleCycleRole(): void {
  cycleActiveRole();
}
</script>

<template>
  <header class="navbar-shell">
    <div class="navbar-inner container">
      <RouterLink to="/" class="brand-link">
        <BrandLogo theme="light" />
      </RouterLink>

      <nav class="nav-links" aria-label="Primary campus navigation">
        <RouterLink to="/pulse" class="nav-link" active-class="is-active">
          Live Pulse
        </RouterLink>
        <RouterLink to="/transit" class="nav-link" active-class="is-active">
          Park &amp; Transit
        </RouterLink>
        <RouterLink to="/report" class="nav-link" active-class="is-active">
          Report Fault
        </RouterLink>
      </nav>

      <div class="nav-account">
        <template v-if="isAuthenticated">
          <button
            type="button"
            class="role-pill"
            :class="`role-${currentRole}`"
            title="Click to switch role (Student / Works Admin / Verified Park Admin)"
            @click="handleCycleRole"
          >
            <span class="role-dot" aria-hidden="true"></span>
            <span>{{ getRoleLabel(currentRole) }}</span>
          </button>
          <button type="button" class="btn-auth-secondary" @click="handleSignOut">
            Sign Out
          </button>
        </template>

        <template v-else>
          <RouterLink to="/auth" class="btn btn-secondary btn-sm">Sign In</RouterLink>
          <RouterLink to="/auth?mode=signup" class="btn btn-primary btn-sm">
            Get Started
          </RouterLink>
        </template>
      </div>
    </div>
  </header>
</template>

<style scoped>
.navbar-shell {
  position: sticky;
  top: 0;
  z-index: 30;
  background-color: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(8px);
  color: #0f172a;
  border-bottom: 1px solid #e2e8f0;
}

.navbar-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.9rem;
  padding-top: 0.72rem;
  padding-bottom: 0.72rem;
}

.brand-link {
  text-decoration: none;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-wrap: wrap;
}

.nav-link {
  text-decoration: none;
  color: #475569;
  font-weight: 600;
  font-size: 0.92rem;
  padding: 0.48rem 0.92rem;
  border-radius: 0.55rem;
  transition: background-color 0.2s cubic-bezier(0.16, 1, 0.3, 1),
    color 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.nav-link:hover {
  background-color: #f1f5f9;
  color: #0f172a;
}

.nav-link.is-active {
  background-color: #ecfdf5;
  color: #059669;
  font-weight: 700;
}

.nav-account {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
}

.role-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  padding: 0.38rem 0.82rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  border: 1px solid #e2e8f0;
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease;
}

.role-pill:hover {
  transform: translateY(-1px);
}

.role-dot {
  width: 0.46rem;
  height: 0.46rem;
  border-radius: 999px;
  background-color: currentColor;
}

.role-student {
  background-color: #ecfdf5;
  color: #059669;
  border-color: #a7f3d0;
}

.role-admin {
  background-color: #0f172a;
  color: #ffffff;
  border-color: #0f172a;
}

.role-park_admin {
  background-color: #fffbeb;
  color: #d97706;
  border-color: #fde68a;
}

.btn-auth-secondary {
  background-color: #ffffff;
  color: #475569;
  border: 1px solid #e2e8f0;
  border-radius: 0.55rem;
  padding: 0.4rem 0.8rem;
  font-size: 0.8125rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.btn-auth-secondary:hover {
  background-color: #f8fafc;
  color: #0f172a;
  border-color: #cbd5e1;
}
</style>
