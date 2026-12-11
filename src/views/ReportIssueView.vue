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
        <h1>Report Facility Fault to <span class="accent">Works Dept</span></h1>
        <p class="page-subtitle">
          Flag dead bulbs at night, broken fans, faulty sockets, projector/PA issues, or hostel plumbing directly to Works Admins.
        </p>
      </div>
      <RouterLink to="/pulse" class="btn btn-secondary">← Back to Live Pulse</RouterLink>
    </div>

    <div class="report-layout">
      <ReportModalOrForm @submitted="handleSubmitted" />

      <aside class="tips-card card">
        <h2>Direct Works Dept Bridge</h2>
        <ul>
          <li>
            <strong>1. Night Reading (TDB) Lighting:</strong> Report dead hall bulbs or broken fans even when campus power is on so Works Electrical can replace tubes before evening study.
          </li>
          <li>
            <strong>2. S3 Photo Evidence:</strong> Attach a clear snapshot via presigned Amazon S3 upload so Works engineers bring the right parts on the first visit.
          </li>
          <li>
            <strong>3. SNS &amp; WhatsApp Receipt:</strong> Works Admins update status (<em>Fault Reported → In Progress → Resolved</em>), closing the SNS alert and sending optional WhatsApp confirmation.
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
  gap: 1.35rem;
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
  font-size: 1.95rem;
  font-weight: 700;
  color: #f8fafc;
}

.accent {
  color: #34d399;
}

.page-subtitle {
  margin: 0.25rem 0 0;
  color: #94a3b8;
}

.report-layout {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(260px, 1fr);
  gap: 1.25rem;
  align-items: start;
}

.tips-card {
  padding: 1.45rem;
}

.tips-card h2 {
  margin: 0 0 0.85rem;
  font-size: 1.15rem;
  font-weight: 700;
  color: #6ee7b7;
}

.tips-card ul {
  margin: 0;
  padding-left: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  color: #cbd5e1;
  line-height: 1.55;
  font-size: 0.92rem;
}

.tips-card strong {
  color: #f8fafc;
}

@media (max-width: 860px) {
  .report-layout {
    grid-template-columns: 1fr;
  }
}
</style>
