<script setup lang="ts">
import { ref } from 'vue';
import { RouterView } from 'vue-router';
import AdminConnectModal from './components/AdminConnectModal.vue';
import ArchitectureModal from './components/ArchitectureModal.vue';
import BrandLogo from './components/BrandLogo.vue';
import Navbar from './components/Navbar.vue';
import { ADMIN_CONNECT_TOPICS, type AdminConnectTopic } from './types/unipulse';

const isArchModalOpen = ref(false);
const isConnectModalOpen = ref(false);
const selectedConnectTopic = ref<AdminConnectTopic>('Faculty Timetable Onboarding');
const refreshKey = ref(0);

function openConnectModal(topic: AdminConnectTopic): void {
  selectedConnectTopic.value = topic;
  isConnectModalOpen.value = true;
}

function handleDemoReset(): void {
  refreshKey.value += 1;
}
</script>

<template>
  <div class="app-shell">
    <Navbar />

    <main class="container main-content">
      <RouterView :key="refreshKey" />
    </main>

    <footer class="app-footer">
      <div class="container footer-grid">
        <div class="footer-brand-col">
          <BrandLogo />
          <p class="footer-mission">
            Real-time campus transit, timetable-backed hall visibility, and direct Works Department fault resolution for the University of Ilorin.
          </p>
          <div class="footer-status-row">
            <span class="op-pill">
              <span class="op-dot" aria-hidden="true"></span>
              Campus Pulse Operational
            </span>
            <button type="button" class="arch-trigger" @click="isArchModalOpen = true">
              AWS Architecture
            </button>
          </div>
        </div>

        <div class="footer-connect-card">
          <div class="connect-header">
            <div>
              <span class="connect-eyebrow">Official Campus Support &amp; Onboarding</span>
              <h2>Connect with UniPulse Admin</h2>
            </div>
            <a href="mailto:admin@unipulse.unilorin.edu.ng" class="admin-email-pill">
              admin@unipulse.unilorin.edu.ng
            </a>
          </div>

          <p class="connect-desc">
            Request faculty timetable integration, Works Department staff access, or verified School Park coordinator status with the UniPulse admin team.
          </p>

          <div class="connect-actions">
            <button
              v-for="topic in ADMIN_CONNECT_TOPICS"
              :key="topic"
              type="button"
              class="connect-btn"
              @click="openConnectModal(topic)"
            >
              <span>{{ topic }}</span>
              <span class="connect-arrow" aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
      </div>

      <div class="container footer-bottom">
        <span>© {{ new Date().getFullYear() }} UniPulse · University of Ilorin (Better by Far)</span>
        <span>Cognito · API Gateway · Lambda · DynamoDB · S3 · SNS</span>
      </div>
    </footer>

    <ArchitectureModal
      :open="isArchModalOpen"
      @close="isArchModalOpen = false"
      @reset="handleDemoReset"
    />

    <AdminConnectModal
      :open="isConnectModalOpen"
      :initial-topic="selectedConnectTopic"
      @close="isConnectModalOpen = false"
    />
  </div>
</template>

<style>
*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #081c15;
  background-image:
    linear-gradient(to right, rgba(52, 211, 153, 0.06) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(52, 211, 153, 0.06) 1px, transparent 1px);
  background-size: 48px 48px;
  color: #f8fafc;
  -webkit-font-smoothing: antialiased;
}

h1,
h2,
.display-font {
  font-family: 'Fraunces', Georgia, serif;
}

code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.86em;
  background-color: rgba(16, 185, 129, 0.14);
  color: #6ee7b7;
  padding: 0.12rem 0.36rem;
  border-radius: 0.3rem;
}

.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.container {
  width: 100%;
  max-width: 1180px;
  margin-left: auto;
  margin-right: auto;
  padding-left: 1.25rem;
  padding-right: 1.25rem;
}

.main-content {
  flex: 1;
  padding-top: 1.85rem;
  padding-bottom: 3.5rem;
}

.card {
  background-color: #06140f;
  border: 1px solid rgba(52, 211, 153, 0.16);
  border-radius: 0.95rem;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.24);
}

.input-control {
  width: 100%;
  padding: 0.65rem 0.85rem;
  border-radius: 0.6rem;
  border: 1px solid rgba(52, 211, 153, 0.22);
  background-color: #081c15;
  color: #f8fafc;
  font-size: 0.94rem;
  font-family: inherit;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.input-control::placeholder {
  color: #64748b;
}

.input-control:focus {
  outline: none;
  border-color: #34d399;
  box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.18);
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.62rem 1.1rem;
  border-radius: 0.62rem;
  font-size: 0.92rem;
  font-weight: 700;
  font-family: inherit;
  text-decoration: none;
  border: 1px solid transparent;
  cursor: pointer;
  transition: background-color 0.22s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.22s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.btn:disabled {
  opacity: 0.58;
  cursor: not-allowed;
}

.btn-sm {
  padding: 0.42rem 0.82rem;
  font-size: 0.8125rem;
}

.btn-primary {
  background-color: #10b981;
  color: #05110c;
  border-color: #34d399;
}

.btn-primary:hover:not(:disabled) {
  background-color: #34d399;
  transform: translateY(-1px);
}

.btn-secondary {
  background-color: rgba(255, 255, 255, 0.04);
  color: #e2e8f0;
  border-color: rgba(52, 211, 153, 0.24);
}

.btn-secondary:hover:not(:disabled) {
  background-color: rgba(16, 185, 129, 0.12);
  border-color: #34d399;
  color: #6ee7b7;
}

/* Deep Forest Footer */
.app-footer {
  background-color: #05110c;
  color: #cbd5e1;
  padding-top: 2.75rem;
  padding-bottom: 1.5rem;
  border-top: 1px solid rgba(52, 211, 153, 0.16);
}

.footer-grid {
  display: grid;
  grid-template-columns: minmax(260px, 0.95fr) minmax(320px, 1.45fr);
  gap: 2rem;
  align-items: start;
}

.footer-brand-col {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.footer-mission {
  margin: 0;
  color: #94a3b8;
  font-size: 0.92rem;
  line-height: 1.6;
}

.footer-status-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
}

.op-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.8rem;
  font-weight: 700;
  color: #6ee7b7;
  background-color: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(52, 211, 153, 0.32);
  padding: 0.36rem 0.8rem;
  border-radius: 999px;
}

.op-dot {
  width: 0.46rem;
  height: 0.46rem;
  border-radius: 999px;
  background-color: #34d399;
  animation: footerPulse 2s infinite;
}

@keyframes footerPulse {
  0% {
    box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.65);
  }
  70% {
    box-shadow: 0 0 0 6px rgba(52, 211, 153, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(52, 211, 153, 0);
  }
}

.arch-trigger {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(52, 211, 153, 0.24);
  color: #e2e8f0;
  border-radius: 999px;
  padding: 0.36rem 0.88rem;
  font-size: 0.8rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.arch-trigger:hover {
  background: rgba(16, 185, 129, 0.16);
  border-color: #34d399;
  color: #6ee7b7;
}

.footer-connect-card {
  background-color: #06140f;
  border: 1px solid rgba(52, 211, 153, 0.24);
  border-radius: 1rem;
  padding: 1.55rem;
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.connect-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.connect-eyebrow {
  display: block;
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #34d399;
  margin-bottom: 0.2rem;
}

.connect-header h2 {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 700;
  color: #f8fafc;
}

.admin-email-pill {
  text-decoration: none;
  font-size: 0.82rem;
  font-weight: 700;
  color: #6ee7b7;
  background-color: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(52, 211, 153, 0.32);
  padding: 0.42rem 0.84rem;
  border-radius: 999px;
}

.admin-email-pill:hover {
  background-color: rgba(16, 185, 129, 0.24);
}

.connect-desc {
  margin: 0;
  font-size: 0.9rem;
  color: #94a3b8;
  line-height: 1.55;
}

.connect-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
}

.connect-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  text-align: left;
  background-color: #081c15;
  color: #e2e8f0;
  border: 1px solid rgba(52, 211, 153, 0.18);
  border-radius: 0.65rem;
  padding: 0.72rem 0.92rem;
  font-size: 0.86rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.25s ease,
    background-color 0.25s ease,
    color 0.25s ease;
}

.connect-arrow {
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  color: #34d399;
}

.connect-btn:hover {
  transform: translateY(-3px);
  border-color: #34d399;
  background-color: rgba(16, 185, 129, 0.14);
  color: #6ee7b7;
}

.connect-btn:hover .connect-arrow {
  transform: translate(3px, -3px);
}

.footer-bottom {
  margin-top: 2rem;
  padding-top: 1.15rem;
  border-top: 1px solid rgba(52, 211, 153, 0.12);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.75rem;
  font-size: 0.8rem;
  color: #64748b;
}

@media (max-width: 860px) {
  .footer-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .connect-actions {
    grid-template-columns: 1fr;
  }
}
</style>
