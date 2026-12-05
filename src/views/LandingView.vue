<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { isAuthenticated, startInstantPreview } from '../services/auth';
import type { UserRole } from '../types/unipulse';

const router = useRouter();
const showPreviewOptions = ref(false);

function handleInstantPreview(role: UserRole): void {
  startInstantPreview(role);
  void router.push('/pulse');
}
</script>

<template>
  <section class="landing-page">
    <div class="hero-card card">
      <div class="hero-badge">University of Ilorin · Smart Campus Intelligence</div>
      <h1>Real-time visibility for Unilorin halls, utilities, and School Park transit.</h1>
      <p class="hero-lead">
        Stop walking across campus to locked lecture halls, chasing WhatsApp rumors on hostel power/water outages, or getting stuck in surprise School Park bus queues.
      </p>

      <div class="hero-actions">
        <RouterLink
          v-if="isAuthenticated"
          to="/pulse"
          class="btn btn-primary btn-lg"
        >
          Open Live Pulse Workspace
        </RouterLink>
        <template v-else>
          <RouterLink to="/auth" class="btn btn-primary btn-lg">
            Sign In / Create Account
          </RouterLink>
          <button
            type="button"
            class="btn btn-secondary btn-lg"
            @click="showPreviewOptions = !showPreviewOptions"
          >
            Instant Preview (Student / Admin)
          </button>
        </template>
      </div>

      <div v-if="showPreviewOptions && !isAuthenticated" class="preview-picker">
        <span class="picker-label">Launch instant workspace session as:</span>
        <div class="picker-buttons">
          <button type="button" class="btn btn-primary btn-sm" @click="handleInstantPreview('student')">
            Enter as Student
          </button>
          <button type="button" class="btn btn-dark btn-sm" @click="handleInstantPreview('admin')">
            Enter as Facility Admin
          </button>
        </div>
      </div>

      <div class="hero-metrics">
        <div class="metric-box">
          <strong>Venues &amp; Labs</strong>
          <span>Live slot availability &amp; instant bookings</span>
        </div>
        <div class="metric-box">
          <strong>Hostel &amp; Utility Faults</strong>
          <span>S3 photo proof + SNS &amp; WhatsApp alerts</span>
        </div>
        <div class="metric-box">
          <strong>Park &amp; Transit</strong>
          <span>30-min queue forecast &amp; live check-ins</span>
        </div>
      </div>
    </div>

    <div class="pillars-grid">
      <article class="pillar-card card">
        <span class="pillar-tag tag-emerald">01 · Academic Spaces</span>
        <h2>Live Lecture Hall &amp; Lab Bookings</h2>
        <p>
          Check real-time availability across LT 1, NLH, ETF Hall, CIS Software Lab 2, Main Library, and CBT Centre Lab B—and reserve open slots in seconds.
        </p>
      </article>

      <article class="pillar-card card">
        <span class="pillar-tag tag-coral">02 · Campus Maintenance</span>
        <h2>Hostel &amp; Utility Fault Resolution</h2>
        <p>
          Log power, water, Wi-Fi, and hostel facility faults across Rubiks Hostel, Sanusi Hostel, and faculties with photo evidence and automated WhatsApp updates on resolution.
        </p>
      </article>

      <article class="pillar-card card">
        <span class="pillar-tag tag-amber">03 · Commuter Flow</span>
        <h2>Predictive School Park Bus Queue Alerts</h2>
        <p>
          View live shuttle wait times across School Park, PS Gate, Tanke Junction, Tippa Garage, and the Faculty Loop with 30-minute crowd forecasts.
        </p>
      </article>
    </div>
  </section>
</template>

<style scoped>
.landing-page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.hero-card {
  padding: 2.5rem 2.25rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.hero-badge {
  align-self: flex-start;
  background-color: #ecfdf5;
  color: #059669;
  border: 1px solid #a7f3d0;
  padding: 0.35rem 0.85rem;
  border-radius: 999px;
  font-size: 0.8125rem;
  font-weight: 700;
}

.hero-card h1 {
  margin: 0;
  font-size: clamp(1.85rem, 3.2vw, 2.65rem);
  font-weight: 800;
  line-height: 1.16;
  letter-spacing: -0.025em;
  color: #0f172a;
  max-width: 820px;
}

.hero-lead {
  margin: 0;
  font-size: 1.075rem;
  line-height: 1.6;
  color: #475569;
  max-width: 720px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-top: 0.25rem;
}

.btn-lg {
  padding: 0.78rem 1.35rem;
  font-size: 0.98rem;
}

.btn-dark {
  background-color: #0f172a;
  color: #ffffff;
}

.btn-dark:hover {
  background-color: #1e293b;
}

.preview-picker {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  padding: 0.9rem 1.1rem;
  max-width: 560px;
}

.picker-label {
  font-size: 0.875rem;
  font-weight: 700;
  color: #0f172a;
}

.picker-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
}

.hero-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 0.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid #e2e8f0;
}

.metric-box {
  display: flex;
  flex-direction: column;
  gap: 0.22rem;
}

.metric-box strong {
  font-size: 0.96rem;
  color: #0f172a;
}

.metric-box span {
  font-size: 0.85rem;
  color: #64748b;
}

.pillars-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.1rem;
}

.pillar-card {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.pillar-tag {
  align-self: flex-start;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
}

.tag-emerald {
  background-color: #ecfdf5;
  color: #059669;
}

.tag-coral {
  background-color: #fef2f2;
  color: #dc2626;
}

.tag-amber {
  background-color: #fffbeb;
  color: #d97706;
}

.pillar-card h2 {
  margin: 0;
  font-size: 1.12rem;
  font-weight: 800;
  color: #0f172a;
}

.pillar-card p {
  margin: 0;
  font-size: 0.935rem;
  line-height: 1.55;
  color: #475569;
}

@media (max-width: 880px) {
  .hero-metrics,
  .pillars-grid {
    grid-template-columns: 1fr;
  }

  .hero-card {
    padding: 1.6rem 1.35rem;
  }
}
</style>
