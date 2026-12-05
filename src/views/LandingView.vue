<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import StatusBadge from '../components/StatusBadge.vue';
import { isAuthenticated, startInstantPreview } from '../services/auth';
import type { UserRole } from '../types/unipulse';

const router = useRouter();
const showPreviewOptions = ref(false);
const activePreviewTab = ref<'venues' | 'transit' | 'utilities'>('venues');
const transitScenario = ref<'offpeak' | 'rush'>('offpeak');

function handleInstantPreview(role: UserRole): void {
  startInstantPreview(role);
  void router.push('/pulse');
}
</script>

<template>
  <section class="landing-page">
    <div class="hero-banner card">
      <img
        src="/ABG/unilorin-aerial-hero.jpg"
        alt="Aerial view of the University of Ilorin campus"
        class="hero-bg-img"
        @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
      />
      <div class="hero-overlay">
        <div class="hero-badge">University of Ilorin · Smart Campus v2.0</div>
        <h1>Real-time visibility for Unilorin halls, hostels, and School Park transit.</h1>
        <p class="hero-lead">
          Check open lecture halls before walking across campus, track Rubiks &amp; Sanusi Hostel utility repairs with WhatsApp updates, and beat the 30-minute School Park rush.
        </p>

        <div class="hero-actions">
          <RouterLink v-if="isAuthenticated" to="/pulse" class="btn btn-primary btn-lg">
            Open Live Pulse Workspace
          </RouterLink>
          <template v-else>
            <RouterLink to="/auth" class="btn btn-primary btn-lg">
              Sign In / Sign Up
            </RouterLink>
            <button
              type="button"
              class="btn btn-glass btn-lg"
              @click="showPreviewOptions = !showPreviewOptions"
            >
              Instant Preview (Student / Facility Admin)
            </button>
          </template>
        </div>

        <div v-if="showPreviewOptions && !isAuthenticated" class="preview-picker">
          <span class="picker-label">Enter Live Workspace immediately as:</span>
          <div class="picker-buttons">
            <button type="button" class="btn btn-primary btn-sm" @click="handleInstantPreview('student')">
              Student Preview
            </button>
            <button type="button" class="btn btn-dark btn-sm" @click="handleInstantPreview('admin')">
              Facility Admin Preview
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 3-Card Campus Feature Showcase -->
    <div class="showcase-grid" aria-label="Campus Feature Showcase">
      <article class="showcase-card card">
        <img
          src="/ABG/lecture-hall-open.jpg"
          alt="Open Unilorin lecture hall ready for student and lecturer bookings"
          class="showcase-img"
          @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
        />
        <div class="showcase-body">
          <div class="showcase-top">
            <span class="showcase-tag tag-emerald">Venues &amp; Bookings</span>
            <StatusBadge status="Available" />
          </div>
          <h2>Live Lecture Hall &amp; Lab Availability</h2>
          <p>
            Verify open halls across LT 1, NLH, ETF Hall, CIS Software Lab 2, and CBT Centre Lab B before walking across campus—and book free slots in seconds.
          </p>
        </div>
      </article>

      <article class="showcase-card card">
        <img
          src="/ABG/park-rush-queue.jpg"
          alt="Students waiting at Unilorin School Park during rush window"
          class="showcase-img"
          @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
        />
        <div class="showcase-body">
          <div class="showcase-top">
            <span class="showcase-tag tag-amber">Park Queue &amp; 30-Min Alerts</span>
            <StatusBadge status="Moderate Queue" />
          </div>
          <h2>School Park &amp; Transit Intelligence</h2>
          <p>
            Track live boarding wait times at School Park, PS Gate, Tanke Junction, Tippa Garage, and the Keke Stand with 30-minute rush-hour forecasts.
          </p>
        </div>
      </article>

      <article class="showcase-card card">
        <img
          src="/ABG/faculty-corridor-walkway.jpg"
          alt="Campus corridor and hostel utilities infrastructure"
          class="showcase-img"
          @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
        />
        <div class="showcase-body">
          <div class="showcase-top">
            <span class="showcase-tag tag-coral">Hostels &amp; Utilities</span>
            <StatusBadge status="Fault Reported" />
          </div>
          <h2>Rubiks Hostel &amp; Campus Fault Resolution</h2>
          <p>
            Report power, water, Wi-Fi, and hostel facility faults across Rubiks Hostel, Sanusi Hostel, and faculties with S3 photo proof and WhatsApp resolution alerts.
          </p>
        </div>
      </article>
    </div>

    <!-- Interactive Campus Pulse Preview -->
    <section class="preview-section card" aria-label="Interactive Campus Pulse Preview">
      <div class="preview-header">
        <div>
          <span class="section-eyebrow">Interactive Campus Pulse Preview</span>
          <h2>Explore Live Campus Operations</h2>
        </div>

        <div class="preview-tabs" role="tablist">
          <button
            type="button"
            class="preview-tab"
            :class="{ active: activePreviewTab === 'venues' }"
            @click="activePreviewTab = 'venues'"
          >
            Venues &amp; Bookings
          </button>
          <button
            type="button"
            class="preview-tab"
            :class="{ active: activePreviewTab === 'transit' }"
            @click="activePreviewTab = 'transit'"
          >
            Park Queue &amp; 30-Min Forecast
          </button>
          <button
            type="button"
            class="preview-tab"
            :class="{ active: activePreviewTab === 'utilities' }"
            @click="activePreviewTab = 'utilities'"
          >
            Hostels &amp; Utilities
          </button>
        </div>
      </div>

      <div v-if="activePreviewTab === 'venues'" class="preview-grid">
        <div class="preview-media">
          <img
            src="/ABG/lecture-hall-open.jpg"
            alt="Open University of Ilorin lecture hall available for booking"
            class="preview-photo"
            @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
          />
          <div class="media-caption">
            <StatusBadge status="Available" />
            <span>LT 1 (Faculty of CIS) · 180 seats</span>
          </div>
        </div>

        <div class="preview-details">
          <h3>Instant Lecture Hall &amp; Lab Bookings</h3>
          <p>
            Students, class reps, and lecturers see live room status across LT 1, NLH, ETF Hall, CIS Software Lab 2, Main Library, and CBT Centre Lab B—and reserve free time slots in one modal.
          </p>
          <div class="mini-cards">
            <div class="mini-row">
              <div>
                <strong>LT 1 (Faculty of CIS)</strong>
                <span>Projector &amp; AC operational · Open now</span>
              </div>
              <StatusBadge status="Available" />
            </div>
            <div class="mini-row">
              <div>
                <strong>NLH (New Lecture Hall)</strong>
                <span>GST 211 · Today 12:00 PM – 02:00 PM</span>
              </div>
              <StatusBadge status="In Session" />
            </div>
          </div>
          <div class="preview-cta-row">
            <button
              type="button"
              class="btn btn-primary btn-sm"
              @click="handleInstantPreview('student')"
            >
              Try Venue Booking in Live Pulse →
            </button>
          </div>
        </div>
      </div>

      <div v-else-if="activePreviewTab === 'transit'" class="preview-grid">
        <div class="preview-media">
          <img
            :src="transitScenario === 'offpeak' ? '/ABG/park-quiet-offpeak.jpg' : '/ABG/park-rush-queue.jpg'"
            :alt="
              transitScenario === 'offpeak'
                ? 'Quiet off-peak boarding at School Park'
                : 'Heavy student rush queue at School Park'
            "
            class="preview-photo"
            @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
          />
          <div class="media-caption">
            <StatusBadge :status="transitScenario === 'offpeak' ? 'Free / Walk-On' : 'Heavy Rush'" />
            <span>
              {{
                transitScenario === 'offpeak'
                  ? 'School Park (Terminus) · ~3 min wait'
                  : 'Tanke & PS Gate · ~24 min wait'
              }}
            </span>
          </div>
        </div>

        <div class="preview-details">
          <h3>Park Queue &amp; 30-Minute Rush Forecast</h3>
          <p>
            Compare live boarding conditions across School Park, Permanent Site Gate, Tanke Junction, Tippa Garage, and the Keke / Shuttle Stand before heading to the park.
          </p>

          <div class="scenario-toggle">
            <button
              type="button"
              class="scenario-btn"
              :class="{ active: transitScenario === 'offpeak' }"
              @click="transitScenario = 'offpeak'"
            >
              Off-Peak Window (Walk-On)
            </button>
            <button
              type="button"
              class="scenario-btn"
              :class="{ active: transitScenario === 'rush' }"
              @click="transitScenario = 'rush'"
            >
              Post-Lecture Rush (+30 Mins)
            </button>
          </div>

          <div class="dual-thumb-strip">
            <div class="thumb-item">
              <img
                src="/ABG/park-quiet-offpeak.jpg"
                alt="Off-peak quiet park window"
                @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
              />
              <span>Off-Peak: 3 min wait</span>
            </div>
            <div class="thumb-item">
              <img
                src="/ABG/park-rush-queue.jpg"
                alt="Peak rush queue at bus park"
                @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
              />
              <span>Peak Rush: 24 min wait</span>
            </div>
          </div>

          <div class="preview-cta-row">
            <button
              type="button"
              class="btn btn-primary btn-sm"
              @click="handleInstantPreview('student')"
            >
              Open Park &amp; Transit Forecast →
            </button>
          </div>
        </div>
      </div>

      <div v-else class="preview-grid">
        <div class="preview-media">
          <img
            src="/ABG/faculty-corridor-walkway.jpg"
            alt="Campus corridor and hostel infrastructure walkway"
            class="preview-photo"
            @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
          />
          <div class="media-caption">
            <StatusBadge status="Fault Reported" />
            <span>Rubiks Hostel · Water Supply Alert</span>
          </div>
        </div>

        <div class="preview-details">
          <h3>Hostels (Rubiks &amp; Sanusi) &amp; Campus Utilities</h3>
          <p>
            Students attach photo evidence via direct S3 presigned uploads and opt into WhatsApp Resolution Alerts. Facility Admins transition faults from reported to resolved—closing SNS alerts automatically.
          </p>
          <div class="mini-cards">
            <div class="mini-row">
              <div>
                <strong>Rubiks Hostel · Block C</strong>
                <span>Overhead pump trip · WhatsApp Alert Armed</span>
              </div>
              <StatusBadge status="Fault Reported" />
            </div>
            <div class="mini-row">
              <div>
                <strong>Sanusi Hostel · Wing B</strong>
                <span>Works electrician replacing changeover fuse</span>
              </div>
              <StatusBadge status="In Progress" />
            </div>
          </div>
          <div class="preview-cta-row">
            <button
              type="button"
              class="btn btn-primary btn-sm"
              @click="handleInstantPreview('admin')"
            >
              Preview Admin Resolution Workflow →
            </button>
          </div>
        </div>
      </div>
    </section>
  </section>
</template>

<style scoped>
.landing-page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.hero-banner {
  position: relative;
  overflow: hidden;
  background-color: #0f172a;
  border-color: #0f172a;
  min-height: 360px;
  display: flex;
}

.hero-bg-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  z-index: 0;
}

.hero-overlay {
  position: relative;
  z-index: 1;
  width: 100%;
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.55));
  padding: 2.85rem 2.4rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1.15rem;
  color: #ffffff;
}

.hero-badge {
  align-self: flex-start;
  background-color: rgba(5, 150, 105, 0.25);
  color: #a7f3d0;
  border: 1px solid rgba(110, 231, 183, 0.5);
  padding: 0.35rem 0.85rem;
  border-radius: 999px;
  font-size: 0.8125rem;
  font-weight: 700;
}

.hero-overlay h1 {
  margin: 0;
  font-size: clamp(1.9rem, 3.3vw, 2.75rem);
  font-weight: 800;
  line-height: 1.14;
  letter-spacing: -0.025em;
  color: #ffffff;
  max-width: 820px;
  text-shadow: 0 2px 10px rgba(15, 23, 42, 0.35);
}

.hero-lead {
  margin: 0;
  font-size: 1.06rem;
  line-height: 1.62;
  color: #f1f5f9;
  max-width: 720px;
  text-shadow: 0 1px 6px rgba(15, 23, 42, 0.35);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-top: 0.35rem;
}

.btn-lg {
  padding: 0.8rem 1.35rem;
  font-size: 0.98rem;
}

.btn-glass {
  background-color: rgba(255, 255, 255, 0.16);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.4);
  backdrop-filter: blur(6px);
}

.btn-glass:hover {
  background-color: rgba(255, 255, 255, 0.26);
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
  background-color: rgba(255, 255, 255, 0.96);
  color: #0f172a;
  border-radius: 0.75rem;
  padding: 0.85rem 1.1rem;
  max-width: 580px;
}

.picker-label {
  font-size: 0.875rem;
  font-weight: 700;
}

.picker-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
}

.showcase-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.15rem;
}

.showcase-card {
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.showcase-img {
  width: 100%;
  height: 185px;
  object-fit: cover;
  display: block;
  border-bottom: 1px solid #e2e8f0;
}

.showcase-body {
  padding: 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  flex: 1;
}

.showcase-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem;
}

.showcase-tag {
  font-size: 0.74rem;
  font-weight: 700;
  padding: 0.24rem 0.6rem;
  border-radius: 999px;
}

.tag-emerald {
  background-color: #ecfdf5;
  color: #059669;
}

.tag-amber {
  background-color: #fffbeb;
  color: #d97706;
}

.tag-coral {
  background-color: #fef2f2;
  color: #dc2626;
}

.showcase-body h2 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 800;
  color: #0f172a;
}

.showcase-body p {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.55;
  color: #475569;
}

.preview-section {
  padding: 1.65rem;
  display: flex;
  flex-direction: column;
  gap: 1.35rem;
}

.preview-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 1rem;
}

.section-eyebrow {
  display: block;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #059669;
  margin-bottom: 0.25rem;
}

.preview-header h2 {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 800;
  color: #0f172a;
}

.preview-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.65rem;
  padding: 0.28rem;
}

.preview-tab {
  border: none;
  background: transparent;
  color: #475569;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  padding: 0.48rem 0.85rem;
  border-radius: 0.45rem;
  cursor: pointer;
}

.preview-tab.active {
  background-color: #0f172a;
  color: #ffffff;
}

.preview-grid {
  display: grid;
  grid-template-columns: minmax(280px, 1.05fr) minmax(300px, 1.15fr);
  gap: 1.5rem;
  align-items: center;
}

.preview-media {
  position: relative;
  border-radius: 0.85rem;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  background-color: #0f172a;
}

.preview-photo {
  width: 100%;
  height: 290px;
  object-fit: cover;
  display: block;
}

.media-caption {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.75rem 0.95rem;
  background-color: #ffffff;
  border-top: 1px solid #e2e8f0;
  font-size: 0.85rem;
  font-weight: 700;
  color: #0f172a;
}

.preview-details {
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.preview-details h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
  color: #0f172a;
}

.preview-details p {
  margin: 0;
  color: #475569;
  font-size: 0.96rem;
  line-height: 1.6;
}

.mini-cards {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.mini-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  padding: 0.75rem 0.9rem;
  border-radius: 0.65rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
}

.mini-row strong {
  display: block;
  font-size: 0.9rem;
  color: #0f172a;
}

.mini-row span {
  font-size: 0.8rem;
  color: #64748b;
}

.scenario-toggle {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.scenario-btn {
  border: 1px solid #e2e8f0;
  background-color: #f8fafc;
  color: #0f172a;
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 700;
  padding: 0.45rem 0.85rem;
  border-radius: 999px;
  cursor: pointer;
}

.scenario-btn.active {
  background-color: #059669;
  color: #ffffff;
  border-color: #059669;
}

.dual-thumb-strip {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
}

.thumb-item {
  border: 1px solid #e2e8f0;
  border-radius: 0.65rem;
  overflow: hidden;
  background-color: #f8fafc;
}

.thumb-item img {
  width: 100%;
  height: 82px;
  object-fit: cover;
  display: block;
}

.thumb-item span {
  display: block;
  padding: 0.35rem 0.55rem;
  font-size: 0.78rem;
  font-weight: 700;
  color: #0f172a;
}

.preview-cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

@media (max-width: 900px) {
  .showcase-grid,
  .preview-grid {
    grid-template-columns: 1fr;
  }

  .hero-overlay {
    padding: 1.85rem 1.35rem;
  }
}
</style>
