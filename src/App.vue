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

    <!-- High-Impact Slate-Dark Footer -->
    <footer class="app-footer">
      <div class="container footer-grid">
        <div class="footer-brand-col">
          <BrandLogo theme="dark" />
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
            Need faculty timetable integration, Works Department staff access, or verified School Park coordinator status? Open a direct channel with the UniPulse admin team.
          </p>

          <div class="connect-actions">
            <button
              v-for="topic in ADMIN_CONNECT_TOPICS"
              :key="topic"
              type="button"
              class="connect-btn"
              @click="openConnectModal(topic)"
            >
              {{ topic }} →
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
  font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f8fafc;
  color: #0f172a;
  -webkit-font-smoothing: antialiased;
}

code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.86em;
  background-color: #f1f5f9;
  color: #0f172a;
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
  padding-top: 1.65rem;
  padding-bottom: 3rem;
}

.card {
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 0.9rem;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}

.input-control {
  width: 100%;
  padding: 0.65rem 0.85rem;
  border-radius: 0.6rem;
  border: 1px solid #e2e8f0;
  background-color: #ffffff;
  color: #0f172a;
  font-size: 0.95rem;
  font-family: inherit;
}

.input-control:focus {
  outline: 2px solid #059669;
  outline-offset: 1px;
  border-color: #059669;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.6rem 1.05rem;
  border-radius: 0.6rem;
  font-size: 0.925rem;
  font-weight: 700;
  font-family: inherit;
  text-decoration: none;
  border: 1px solid transparent;
  cursor: pointer;
  transition: background-color 0.2s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.2s ease,
    transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-sm {
  padding: 0.42rem 0.8rem;
  font-size: 0.8125rem;
}

.btn-primary {
  background-color: #059669;
  color: #ffffff;
}

.btn-primary:hover:not(:disabled) {
  background-color: #047857;
}

.btn-secondary {
  background-color: #ffffff;
  color: #0f172a;
  border-color: #e2e8f0;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #f8fafc;
  border-color: #cbd5e1;
}

/* Slate-Dark Footer */
.app-footer {
  background-color: #0f172a;
  color: #e2e8f0;
  padding-top: 2.75rem;
  padding-bottom: 1.5rem;
  border-top: 1px solid #1e293b;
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
  color: #a7f3d0;
  background-color: rgba(5, 150, 105, 0.16);
  border: 1px solid rgba(110, 231, 183, 0.3);
  padding: 0.36rem 0.78rem;
  border-radius: 999px;
}

.op-dot {
  width: 0.46rem;
  height: 0.46rem;
  border-radius: 999px;
  background-color: #10b981;
}

.arch-trigger {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid #334155;
  color: #e2e8f0;
  border-radius: 999px;
  padding: 0.36rem 0.85rem;
  font-size: 0.8rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.arch-trigger:hover {
  background: rgba(5, 150, 105, 0.22);
  border-color: #059669;
  color: #ffffff;
}

.footer-connect-card {
  background-color: #1e293b;
  border: 1px solid #334155;
  border-radius: 1rem;
  padding: 1.5rem;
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
  font-size: 1.38rem;
  font-weight: 800;
  color: #ffffff;
}

.admin-email-pill {
  text-decoration: none;
  font-size: 0.82rem;
  font-weight: 700;
  color: #a7f3d0;
  background-color: rgba(5, 150, 105, 0.16);
  border: 1px solid rgba(110, 231, 183, 0.32);
  padding: 0.42rem 0.82rem;
  border-radius: 999px;
}

.admin-email-pill:hover {
  background-color: rgba(5, 150, 105, 0.28);
}

.connect-desc {
  margin: 0;
  font-size: 0.9rem;
  color: #cbd5e1;
  line-height: 1.55;
}

.connect-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
}

.connect-btn {
  text-align: left;
  background-color: #0f172a;
  color: #f8fafc;
  border: 1px solid #334155;
  border-radius: 0.65rem;
  padding: 0.7rem 0.9rem;
  font-size: 0.86rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease, transform 0.2s ease;
}

.connect-btn:hover {
  border-color: #059669;
  background-color: rgba(5, 150, 105, 0.16);
  transform: translateY(-1px);
}

.footer-bottom {
  margin-top: 2rem;
  padding-top: 1.15rem;
  border-top: 1px solid #1e293b;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.75rem;
  font-size: 0.8rem;
  color: #94a3b8;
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
