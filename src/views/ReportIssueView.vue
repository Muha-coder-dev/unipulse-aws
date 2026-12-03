<script setup lang="ts">
import { useRouter } from 'vue-router';
import ReportModalOrForm from '../components/ReportModalOrForm.vue';

const router = useRouter();

function handleSubmitted(): void {
  window.setTimeout(() => {
    void router.push('/');
  }, 900);
}
</script>

<template>
  <section class="report-page">
    <div class="page-header">
      <div>
        <h1>Report Issue or Update Venue Status</h1>
        <p class="page-subtitle">
          Log lecture hall availability, lab conditions, or campus power, water, and Wi-Fi faults in seconds.
        </p>
      </div>
      <RouterLink to="/" class="btn btn-secondary">← Back to Live Board</RouterLink>
    </div>

    <div class="report-layout">
      <ReportModalOrForm @submitted="handleSubmitted" />

      <aside class="tips-card card">
        <h2>Quick Reporting Guide</h2>
        <ul>
          <li>
            <strong>Students &amp; Class Reps:</strong> Confirm when a hall is free or report missing audio/projectors before classmates trek across campus.
          </li>
          <li>
            <strong>Lecturers &amp; Coordinators:</strong> Mark venues <em>In Session</em> or <em>Available</em> when schedules shift.
          </li>
          <li>
            <strong>Campus Operations:</strong> New fault reports appear immediately on the live board for triage (<em>Fault Reported</em> → <em>In Progress</em> → <em>Resolved</em>).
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
  font-size: 1rem;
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
  font-size: 1.1rem;
  font-weight: 800;
  color: #0f172a;
}

.tips-card ul {
  margin: 0;
  padding-left: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  color: #334155;
  line-height: 1.5;
  font-size: 0.9375rem;
}

@media (max-width: 860px) {
  .report-layout {
    grid-template-columns: 1fr;
  }
}
</style>
