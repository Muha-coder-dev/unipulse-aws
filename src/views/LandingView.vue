<script setup lang="ts">
import { useRouter } from 'vue-router';
import BrandLogo from '../components/BrandLogo.vue';
import { ensureStudentSession, startInstantPreview } from '../services/auth';

const router = useRouter();

function openCampusPulse(): void {
  ensureStudentSession();
  void router.push('/pulse');
}

function previewWorksAdmin(): void {
  startInstantPreview('admin');
  void router.push('/pulse');
}
</script>

<template>
  <section class="landing-page">
    <!-- Hero Section -->
    <div class="hero-banner card">
      <img
        src="/ABG/unilorin-aerial-hero.jpg"
        alt="Aerial view of the University of Ilorin campus"
        class="hero-bg-img"
        @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
      />
      <div class="hero-overlay">
        <div class="hero-brand-row fade-up-1">
          <BrandLogo theme="dark" compact />
          <span class="live-chip">
            <span class="pulse-dot" aria-hidden="true"></span>
            Unilorin Live Operations
          </span>
        </div>

        <h1 class="fade-up-2">
          Real-Time Campus Transit, Hall Availability &amp; Works Fault Reporting for Unilorin
        </h1>

        <p class="hero-lead fade-up-3">
          Check live School Park and PS Gate queue levels before leaving your hostel, verify which lecture halls are open for TDB reading after timetable hours, and send photo-backed facility faults directly to the Works Department.
        </p>

        <div class="hero-actions fade-up-4">
          <button type="button" class="btn btn-primary btn-lg" @click="openCampusPulse">
            Open Campus Pulse
          </button>
          <button type="button" class="btn btn-glass btn-lg" @click="previewWorksAdmin">
            Preview as Works Admin
          </button>
        </div>
      </div>
    </div>

    <!-- Compact 3-Column Editorial Text Overview Strip -->
    <section class="overview-strip card" aria-label="How UniPulse Works">
      <div class="overview-col">
        <span class="col-index">01 · School Park &amp; Transit</span>
        <h2>Light, Moderate &amp; Heavy Queue Alerts</h2>
        <p>
          One-tap crowd check-ins across School Park, PS Gate, Tanke Junction, Tippa Garage, and the Keke Stand paired with 30-minute Unilorin rush forecasts.
        </p>
      </div>

      <div class="overview-col">
        <span class="col-index">02 · Lecture Halls &amp; Reading Spaces</span>
        <h2>Timetable Sync &amp; TDB Night Reading</h2>
        <p>
          Follows official semester timetables for LT 1, NLH, ETF Hall, CIS Lab 2, and CBT Lab B while surfacing open evening and overnight reading windows.
        </p>
      </div>

      <div class="overview-col">
        <span class="col-index">03 · Works Dept Fault Bridge</span>
        <h2>Direct Photo Reports to Resolution</h2>
        <p>
          Students report dead bulbs at night, broken fans, faulty sockets, projector issues, or hostel plumbing directly to Works Admins with S3 photo evidence.
        </p>
      </div>
    </section>

    <!-- Compact Data Transparency Strip -->
    <div class="transparency-strip card">
      <span class="transparency-badge">How Live Data Works</span>
      <p>
        Semester lecture timetables establish baseline hall occupancy, Unilorin rush windows drive 30-minute park advisories, and verified mobile check-ins sync with AWS API Gateway, DynamoDB, and S3 in real time.
      </p>
    </div>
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
  min-height: 390px;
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
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.88) 0%, rgba(15, 23, 42, 0.66) 100%);
  padding: 3rem 2.5rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1.25rem;
  color: #ffffff;
}

.hero-brand-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.live-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  background-color: rgba(5, 150, 105, 0.2);
  color: #a7f3d0;
  border: 1px solid rgba(110, 231, 183, 0.45);
  padding: 0.34rem 0.82rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
}

.pulse-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
  background-color: #10b981;
  box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
  animation: pulseRing 2s infinite;
}

@keyframes pulseRing {
  0% {
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.65);
  }
  70% {
    box-shadow: 0 0 0 7px rgba(16, 185, 129, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
  }
}

.hero-overlay h1 {
  margin: 0;
  font-size: clamp(1.9rem, 3.2vw, 2.7rem);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.025em;
  color: #ffffff;
  max-width: 820px;
}

.hero-lead {
  margin: 0;
  font-size: 1.05rem;
  line-height: 1.65;
  color: #e2e8f0;
  max-width: 720px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-top: 0.25rem;
}

.btn-lg {
  padding: 0.82rem 1.4rem;
  font-size: 0.96rem;
}

.btn-glass {
  background-color: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.38);
  backdrop-filter: blur(6px);
}

.btn-glass:hover {
  background-color: rgba(255, 255, 255, 0.24);
}

.fade-up-1,
.fade-up-2,
.fade-up-3,
.fade-up-4 {
  animation: fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}
.fade-up-2 {
  animation-delay: 0.06s;
}
.fade-up-3 {
  animation-delay: 0.12s;
}
.fade-up-4 {
  animation-delay: 0.18s;
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.overview-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  padding: 0;
  overflow: hidden;
}

.overview-col {
  padding: 1.65rem 1.55rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  border-right: 1px solid #e2e8f0;
}

.overview-col:last-child {
  border-right: none;
}

.col-index {
  font-size: 0.76rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #059669;
}

.overview-col h2 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 800;
  color: #0f172a;
}

.overview-col p {
  margin: 0;
  font-size: 0.93rem;
  line-height: 1.6;
  color: #475569;
}

.transparency-strip {
  padding: 1rem 1.35rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.9rem;
  background-color: #ffffff;
}

.transparency-badge {
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #0f172a;
  background-color: #f1f5f9;
  border: 1px solid #e2e8f0;
  padding: 0.3rem 0.65rem;
  border-radius: 999px;
  white-space: nowrap;
}

.transparency-strip p {
  margin: 0;
  font-size: 0.9rem;
  color: #475569;
  line-height: 1.5;
  flex: 1;
}

@media (max-width: 880px) {
  .overview-strip {
    grid-template-columns: 1fr;
  }

  .overview-col {
    border-right: none;
    border-bottom: 1px solid #e2e8f0;
  }

  .overview-col:last-child {
    border-bottom: none;
  }

  .hero-overlay {
    padding: 2rem 1.35rem;
  }
}
</style>
