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
        <BrandLogo />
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
  background-color: rgba(6, 20, 15, 0.92);
  backdrop-filter: blur(12px);
  color: #f8fafc;
  border-bottom: 1px solid rgba(52, 211, 153, 0.14);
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
  color: #cbd5e1;
  font-weight: 600;
  font-size: 0.92rem;
  padding: 0.48rem 0.92rem;
  border-radius: 0.55rem;
  transition: background-color 0.22s cubic-bezier(0.16, 1, 0.3, 1),
    color 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.nav-link:hover {
  background-color: rgba(16, 185, 129, 0.1);
  color: #ffffff;
}

.nav-link.is-active {
  background-color: rgba(16, 185, 129, 0.18);
  color: #34d399;
  font-weight: 700;
  border: 1px solid rgba(52, 211, 153, 0.28);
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
  padding: 0.38rem 0.85rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  border: 1px solid transparent;
  transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease;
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
  background-color: rgba(16, 185, 129, 0.16);
  color: #34d399;
  border-color: rgba(52, 211, 153, 0.35);
}

.role-admin {
  background-color: rgba(110, 231, 183, 0.18);
  color: #6ee7b7;
  border-color: rgba(110, 231, 183, 0.42);
}

.role-park_admin {
  background-color: rgba(251, 191, 36, 0.16);
  color: #fbbf24;
  border-color: rgba(251, 191, 36, 0.35);
}

.btn-auth-secondary {
  background-color: rgba(255, 255, 255, 0.05);
  color: #cbd5e1;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 0.55rem;
  padding: 0.4rem 0.82rem;
  font-size: 0.8125rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.btn-auth-secondary:hover {
  background-color: rgba(255, 255, 255, 0.12);
  color: #ffffff;
}
</style>
