<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router';
import ReportModalOrForm from '../components/ReportModalOrForm.vue';

const router = useRouter();

function handleSubmitted(): void {
  window.setTimeout(() => {
    void router.push('/pulse');
  }, 1000);
}
</script>

<template>
  <section class="report-page">
    <div class="page-header">
      <div>
        <h1>Report a Campus Fault</h1>
        <p class="page-subtitle">
          Log hostel, lecture hall, lab, power, water, or Wi-Fi issues with photo proof and optional WhatsApp resolution alerts.
        </p>
      </div>
      <RouterLink to="/pulse" class="btn btn-secondary">← Back to Live Pulse</RouterLink>
    </div>

    <div class="report-layout">
      <ReportModalOrForm @submitted="handleSubmitted" />

      <aside class="tips-card card">
        <h2>How Fault Resolution Works</h2>
        <ul>
          <li>
            <strong>1. Photo Evidence to S3:</strong> Attached photos upload directly via presigned S3 URLs without slowing down campus mobile networks.
          </li>
          <li>
            <strong>2. Amazon SNS Admin Triage:</strong> Urgent and high-priority issues route directly to Facility Admins on the Live Pulse board.
          </li>
          <li>
            <strong>3. Instant WhatsApp Receipt:</strong> Enable WhatsApp alerts to get notified the moment Works &amp; Maintenance resolves your report.
          </li>
        </ul>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.report-page {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
}

.page-header h1 {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 800;
  color: #0f172a;
}

.page-subtitle {
  margin: 0.25rem 0 0;
  color: #475569;
}

.report-layout {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(260px, 1fr);
  gap: 1.25rem;
  align-items: start;
}

.tips-card {
  padding: 1.35rem;
}

.tips-card h2 {
  margin: 0 0 0.85rem;
  font-size: 1.08rem;
  font-weight: 800;
  color: #0f172a;
}

.tips-card ul {
  margin: 0;
  padding-left: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  color: #475569;
  line-height: 1.55;
  font-size: 0.92rem;
}

.tips-card strong {
  color: #0f172a;
}

@media (max-width: 860px) {
  .report-layout {
    grid-template-columns: 1fr;
  }
}
</style>
