<script setup lang="ts">
import { ref } from 'vue';
import { RouterView } from 'vue-router';
import ArchitectureModal from './components/ArchitectureModal.vue';
import Navbar from './components/Navbar.vue';

const isArchModalOpen = ref(false);
const refreshKey = ref(0);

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
      <div class="container footer-inner">
        <span>UniPulse · University of Ilorin Smart Campus Platform</span>
        <button type="button" class="arch-trigger" @click="isArchModalOpen = true">
          AWS Architecture &amp; Tech Stack
        </button>
      </div>
    </footer>

    <ArchitectureModal
      :open="isArchModalOpen"
      @close="isArchModalOpen = false"
      @reset="handleDemoReset"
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
  transition: background-color 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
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

.app-footer {
  border-top: 1px solid #e2e8f0;
  background-color: #ffffff;
  padding-top: 1rem;
  padding-bottom: 1rem;
}

.footer-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  font-size: 0.84rem;
  color: #64748b;
}

.arch-trigger {
  background: transparent;
  border: 1px solid #e2e8f0;
  color: #475569;
  border-radius: 999px;
  padding: 0.34rem 0.8rem;
  font-size: 0.8rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
}

.arch-trigger:hover {
  border-color: #059669;
  color: #059669;
}
</style>
