<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { apiState } from '../services/api';
</script>

<template>
  <header class="navbar-shell">
    <div class="navbar-inner container">
      <RouterLink to="/" class="brand">
        <span class="brand-mark" aria-hidden="true">UP</span>
        <span class="brand-text">
          <strong>UniPulse</strong>
          <small>University of Ilorin</small>
        </span>
      </RouterLink>

      <nav class="nav-links" aria-label="Main navigation">
        <RouterLink to="/" class="nav-link" active-class="is-active" exact-active-class="is-active">
          Live Board
        </RouterLink>
        <RouterLink to="/report" class="nav-link" active-class="is-active">
          Report Issue
        </RouterLink>
        <RouterLink to="/system" class="nav-link" active-class="is-active">
          System &amp; Cloud
        </RouterLink>
      </nav>

      <RouterLink
        to="/system"
        class="mode-pill"
        :class="apiState.mode === 'live' ? 'mode-live' : 'mode-demo'"
        :title="apiState.mode === 'live' ? 'Connected to AWS API' : 'Running with local Unilorin mock fallback'"
      >
        <span class="mode-dot" aria-hidden="true"></span>
        {{ apiState.mode === 'live' ? 'Live AWS' : 'Demo Mode' }}
      </RouterLink>
    </div>
  </header>
</template>

<style scoped>
.navbar-shell {
  position: sticky;
  top: 0;
  z-index: 20;
  background-color: #0f172a;
  color: #f8fafc;
  border-bottom: 1px solid #1e293b;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.14);
}

.navbar-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.9rem;
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
  color: inherit;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.35rem;
  height: 2.35rem;
  border-radius: 0.65rem;
  background: linear-gradient(135deg, #10b981, #0284c7);
  color: #ffffff;
  font-weight: 800;
  font-size: 0.95rem;
  letter-spacing: 0.04em;
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.brand-text strong {
  font-size: 1.125rem;
  letter-spacing: -0.01em;
}

.brand-text small {
  font-size: 0.75rem;
  color: #94a3b8;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.nav-link {
  text-decoration: none;
  color: #cbd5e1;
  font-weight: 600;
  font-size: 0.9375rem;
  padding: 0.5rem 0.9rem;
  border-radius: 0.55rem;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.nav-link:hover {
  background-color: #1e293b;
  color: #ffffff;
}

.nav-link.is-active {
  background-color: #1d4ed8;
  color: #ffffff;
}

.mode-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  text-decoration: none;
  font-size: 0.8125rem;
  font-weight: 700;
  padding: 0.4rem 0.8rem;
  border-radius: 999px;
  border: 1px solid transparent;
}

.mode-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
  background-color: currentColor;
}

.mode-demo {
  background-color: rgba(245, 158, 11, 0.16);
  color: #fcd34d;
  border-color: rgba(251, 191, 36, 0.35);
}

.mode-live {
  background-color: rgba(16, 185, 129, 0.18);
  color: #6ee7b7;
  border-color: rgba(52, 211, 153, 0.4);
}
</style>
