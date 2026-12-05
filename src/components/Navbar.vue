<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router';
import {
  currentRole,
  currentUser,
  isAuthenticated,
  signOut,
  switchActiveRole,
} from '../services/auth';

const router = useRouter();

function handleSignOut(): void {
  signOut();
  void router.push('/');
}

function handleToggleRole(): void {
  switchActiveRole(currentRole.value === 'admin' ? 'student' : 'admin');
}
</script>

<template>
  <header class="navbar-shell">
    <div class="navbar-inner container">
      <RouterLink :to="isAuthenticated ? '/pulse' : '/'" class="brand">
        <span class="brand-mark" aria-hidden="true">UP</span>
        <span class="brand-text">
          <strong>UniPulse</strong>
          <small>University of Ilorin</small>
        </span>
      </RouterLink>

      <template v-if="isAuthenticated">
        <nav class="nav-links" aria-label="Workspace navigation">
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
          <button
            type="button"
            class="role-pill"
            :class="currentRole === 'admin' ? 'role-admin' : 'role-student'"
            title="Click to switch between Student and Facility Admin role"
            @click="handleToggleRole"
          >
            <span class="role-dot" aria-hidden="true"></span>
            <span class="role-name">{{ currentRole === 'admin' ? 'Facility Admin' : 'Student' }}</span>
            <span v-if="currentUser?.name" class="user-first">
              · {{ currentUser.name.split(' ')[0] }}
            </span>
          </button>
          <button type="button" class="btn-signout" @click="handleSignOut">
            Sign Out
          </button>
        </div>
      </template>

      <template v-else>
        <div class="public-nav-actions">
          <RouterLink to="/auth" class="btn btn-secondary btn-sm">Sign In</RouterLink>
          <RouterLink to="/auth?mode=signup" class="btn btn-primary btn-sm">Create Account</RouterLink>
        </div>
      </template>
    </div>
  </header>
</template>

<style scoped>
.navbar-shell {
  position: sticky;
  top: 0;
  z-index: 30;
  background-color: #ffffff;
  color: #0f172a;
  border-bottom: 1px solid #e2e8f0;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
}

.navbar-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.9rem;
  padding-top: 0.78rem;
  padding-bottom: 0.78rem;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  text-decoration: none;
  color: inherit;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 0.6rem;
  background-color: #059669;
  color: #ffffff;
  font-weight: 800;
  font-size: 0.92rem;
  letter-spacing: 0.04em;
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.brand-text strong {
  font-size: 1.1rem;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.015em;
}

.brand-text small {
  font-size: 0.74rem;
  font-weight: 600;
  color: #64748b;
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
  font-size: 0.925rem;
  padding: 0.48rem 0.9rem;
  border-radius: 0.55rem;
  transition: background-color 0.15s ease, color 0.15s ease;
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
  gap: 0.6rem;
  flex-wrap: wrap;
}

.role-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.36rem 0.78rem;
  border-radius: 999px;
  font-size: 0.8125rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  border: 1px solid #e2e8f0;
  transition: transform 0.12s ease, border-color 0.15s ease;
}

.role-pill:hover {
  border-color: #94a3b8;
}

.role-dot {
  width: 0.45rem;
  height: 0.45rem;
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

.user-first {
  font-weight: 500;
  opacity: 0.88;
}

.btn-signout {
  background-color: #ffffff;
  color: #475569;
  border: 1px solid #e2e8f0;
  border-radius: 0.55rem;
  padding: 0.4rem 0.8rem;
  font-size: 0.8125rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
}

.btn-signout:hover {
  background-color: #f8fafc;
  color: #0f172a;
  border-color: #cbd5e1;
}

.public-nav-actions {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}
</style>
