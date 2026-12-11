<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router';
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
    <!-- Two-Column Editorial Hero -->
    <div class="hero-grid">
      <div class="hero-copy">
        <div class="hero-brand-row fade-up-1">
          <BrandLogo compact />
          <span class="live-pill">
            <span class="pulse-dot" aria-hidden="true"></span>
            Unilorin Live Operations
          </span>
        </div>

        <h1 class="fade-up-2">
          Real-Time <span class="accent">Campus Transit</span>, Hall Availability &amp;
          <span class="accent">Works Fault</span> Reporting for Unilorin
        </h1>

        <p class="hero-lead fade-up-3">
          Check live School Park and PS Gate queues before leaving your hostel, spot open halls for TDB night reading after semester timetable hours, and route photo-backed facility faults directly to the Works Department.
        </p>

        <div class="hero-actions fade-up-4">
          <button type="button" class="btn btn-primary btn-lg" @click="openCampusPulse">
            Open Campus Pulse
          </button>
          <button type="button" class="btn btn-secondary btn-lg" @click="previewWorksAdmin">
            Preview as Works Admin
          </button>
        </div>
      </div>

      <div class="hero-frame card fade-up-3">
        <div class="frame-media">
          <img
            src="/ABG/unilorin-aerial-hero.jpg"
            alt="Aerial view of the University of Ilorin campus"
            class="frame-img"
            @error="(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }"
          />
          <div class="frame-scrim">
            <span class="frame-live-pill">
              <span class="pulse-dot" aria-hidden="true"></span>
              School Park · Halls · Works Desk Active
            </span>
            <p class="frame-caption">
              University of Ilorin Main Campus · Timetable, Transit &amp; Maintenance Bridge
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick-Access Interactive Link Cards -->
    <section class="quick-grid" aria-label="Campus quick-access modules">
      <RouterLink to="/transit" class="quick-card">
        <div class="quick-top">
          <span class="quick-index">01 · School Park &amp; Transit</span>
          <span class="quick-arrow" aria-hidden="true">↗</span>
        </div>
        <h2>Park &amp; Transit Queues</h2>
        <p>
          One-tap Light, Moderate, and Heavy check-ins across School Park, PS Gate, Tanke Junction, Tippa Garage, and the Keke Stand with 30-min rush advisories.
        </p>
      </RouterLink>

      <RouterLink to="/pulse" class="quick-card">
        <div class="quick-top">
          <span class="quick-index">02 · Lecture Halls &amp; Reading Spaces</span>
          <span class="quick-arrow" aria-hidden="true">↗</span>
        </div>
        <h2>Live Pulse &amp; TDB Halls</h2>
        <p>
          Semester timetable occupancy for LT 1, NLH, ETF Hall, CIS Lab 2, and CBT Lab B plus open evening and overnight reading (TDB) windows.
        </p>
      </RouterLink>

      <RouterLink to="/report" class="quick-card">
        <div class="quick-top">
          <span class="quick-index">03 · Report Fault</span>
          <span class="quick-arrow" aria-hidden="true">↗</span>
        </div>
        <h2>Works Dept Fault Bridge</h2>
        <p>
          Submit dead bulbs at night, broken fans, faulty sockets, projector/PA faults, or Rubiks &amp; Sanusi Hostel plumbing with S3 photo evidence.
        </p>
      </RouterLink>

      <button type="button" class="quick-card quick-card-btn" @click="previewWorksAdmin">
        <div class="quick-top">
          <span class="quick-index">04 · Works &amp; Admin Desk</span>
          <span class="quick-arrow" aria-hidden="true">↗</span>
        </div>
        <h2>Works Repair Workflow</h2>
        <p>
          Step into the Works Admin workspace to start repairs, clear resolved faults, close Amazon SNS alerts, and dispatch WhatsApp receipts.
        </p>
      </button>
    </section>

    <!-- Vertical Stacked "HOW LIVE DATA WORKS" Callout -->
    <section class="how-data-card card" aria-label="How Live Data Works">
      <span class="how-pill">HOW LIVE DATA WORKS</span>
      <p class="how-copy">
        Semester lecture timetables establish baseline hall occupancy, Unilorin rush windows drive 30-minute park advisories, and verified mobile check-ins sync with AWS API Gateway, DynamoDB, and S3 in real time.
      </p>
    </section>
  </section>
</template>

<style scoped>
.landing-page {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(290px, 0.85fr);
  gap: 2rem;
  align-items: center;
}

.hero-copy {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.hero-brand-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.85rem;
}

.live-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  background-color: rgba(16, 185, 129, 0.14);
  color: #34d399;
  border: 1px solid rgba(52, 211, 153, 0.34);
  padding: 0.34rem 0.82rem;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
}

.pulse-dot {
  width: 0.48rem;
  height: 0.48rem;
  border-radius: 999px;
  background-color: #34d399;
  animation: pulseRing 2s infinite;
}

@keyframes pulseRing {
  0% {
    box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.65);
  }
  70% {
    box-shadow: 0 0 0 7px rgba(52, 211, 153, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(52, 211, 153, 0);
  }
}

.hero-copy h1 {
  margin: 0;
  font-size: clamp(2rem, 3.5vw, 2.9rem);
  font-weight: 700;
  line-height: 1.13;
  letter-spacing: -0.02em;
  color: #f8fafc;
}

.accent {
  color: #34d399;
}

.hero-lead {
  margin: 0;
  font-size: 1.03rem;
  line-height: 1.65;
  color: #cbd5e1;
  max-width: 600px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-top: 0.2rem;
}

.btn-lg {
  padding: 0.82rem 1.38rem;
  font-size: 0.96rem;
}

.fade-up-1,
.fade-up-2,
.fade-up-3,
.fade-up-4 {
  animation: fadeUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.fade-up-2 {
  animation-delay: 0.07s;
}

.fade-up-3 {
  animation-delay: 0.14s;
}

.fade-up-4 {
  animation-delay: 0.21s;
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.hero-frame {
  padding: 0.65rem;
  background-color: #06140f;
}

.frame-media {
  position: relative;
  aspect-ratio: 16 / 10;
  border-radius: 0.65rem;
  overflow: hidden;
  background-color: #081c15;
}

.frame-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
}

.hero-frame:hover .frame-img {
  transform: scale(1.03);
}

.frame-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(5, 17, 12, 0.92) 0%, rgba(5, 17, 12, 0.16) 62%);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 0.45rem;
}

.frame-live-pill {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  background-color: rgba(6, 20, 15, 0.88);
  border: 1px solid rgba(52, 211, 153, 0.36);
  color: #6ee7b7;
  padding: 0.3rem 0.72rem;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
}

.frame-caption {
  margin: 0;
  font-size: 0.85rem;
  color: #e2e8f0;
  font-weight: 600;
}

/* Quick-Access Cards with Distinct Pop-Out Hover */
.quick-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.05rem;
}

.quick-card {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  text-decoration: none;
  text-align: left;
  font-family: inherit;
  background-color: #06140f;
  border: 1px solid rgba(52, 211, 153, 0.18);
  border-radius: 0.95rem;
  padding: 1.4rem 1.45rem;
  cursor: pointer;
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.28s cubic-bezier(0.16, 1, 0.3, 1),
    background-color 0.28s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.quick-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.quick-index {
  font-size: 0.76rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #34d399;
}

.quick-arrow {
  font-size: 1.05rem;
  font-weight: 800;
  color: #34d399;
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.quick-card h2 {
  margin: 0;
  font-size: 1.22rem;
  font-weight: 700;
  color: #f8fafc;
  transition: color 0.28s ease;
}

.quick-card p {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.58;
  color: #94a3b8;
}

.quick-card:hover {
  transform: translateY(-4px);
  border-color: #34d399;
  background-color: rgba(16, 185, 129, 0.14);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.3);
}

.quick-card:hover h2 {
  color: #6ee7b7;
}

.quick-card:hover .quick-arrow {
  transform: translate(3px, -3px);
}

/* Vertical Stacked "HOW LIVE DATA WORKS" Callout */
.how-data-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 1.45rem 1.55rem;
  background-color: #06140f;
}

.how-pill {
  display: inline-block;
  font-size: 0.74rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: #34d399;
  background-color: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(52, 211, 153, 0.32);
  padding: 0.32rem 0.78rem;
  border-radius: 999px;
}

.how-copy {
  margin: 0;
  width: 100%;
  font-size: 0.96rem;
  line-height: 1.65;
  color: #cbd5e1;
}

@media (max-width: 900px) {
  .hero-grid,
  .quick-grid {
    grid-template-columns: 1fr;
  }
}
</style>
