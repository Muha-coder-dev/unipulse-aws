<script setup lang="ts">
import { ref } from 'vue';
import { apiState, checkApiHealth, resetDemoData } from '../services/api';

const healthMessage = ref('');
const isChecking = ref(false);
const resetNotice = ref('');

async function runHealthCheck(): Promise<void> {
  isChecking.value = true;
  resetNotice.value = '';
  try {
    const result = await checkApiHealth();
    healthMessage.value = result.message;
  } finally {
    isChecking.value = false;
  }
}

function handleResetDemo(): void {
  resetDemoData();
  resetNotice.value = 'Local Unilorin demo dataset has been restored to its default state.';
}
</script>

<template>
  <section class="system-page">
    <div class="page-header">
      <div>
        <h1>System &amp; AWS Cloud Status</h1>
        <p class="page-subtitle">
          Connection diagnostics, demo fallback controls, and AWS backend architecture overview.
        </p>
      </div>
      <RouterLink to="/" class="btn btn-secondary">← Back to Live Board</RouterLink>
    </div>

    <div class="status-grid">
      <div class="card panel">
        <h2>Runtime Connection</h2>
        <dl class="spec-list">
          <div>
            <dt>Active Mode</dt>
            <dd>
              <span class="pill" :class="apiState.mode === 'live' ? 'pill-live' : 'pill-demo'">
                {{ apiState.mode === 'live' ? 'Live AWS API' : 'Local Demo Fallback' }}
              </span>
            </dd>
          </div>
          <div>
            <dt>API Base URL</dt>
            <dd>
              <code>{{ apiState.apiBaseUrl || '(Not configured — Demo Mode active)' }}</code>
            </dd>
          </div>
          <div>
            <dt>AWS Region</dt>
            <dd><code>{{ apiState.awsRegion }}</code></dd>
          </div>
          <div v-if="apiState.lastCheckedAt">
            <dt>Last Checked</dt>
            <dd>{{ new Date(apiState.lastCheckedAt).toLocaleString() }}</dd>
          </div>
          <div v-if="apiState.lastError">
            <dt>Fallback Reason</dt>
            <dd class="muted-note">{{ apiState.lastError }}</dd>
          </div>
        </dl>

        <div class="panel-actions">
          <button type="button" class="btn btn-primary" :disabled="isChecking" @click="runHealthCheck">
            {{ isChecking ? 'Checking...' : 'Run API Health Check' }}
          </button>
          <button type="button" class="btn btn-secondary" @click="handleResetDemo">
            Reset Sample Demo Data
          </button>
        </div>

        <p v-if="healthMessage" class="feedback-msg">{{ healthMessage }}</p>
        <p v-if="resetNotice" class="feedback-msg">{{ resetNotice }}</p>
      </div>

      <div class="card panel">
        <h2>REST API Contract</h2>
        <p class="panel-intro">
          Endpoints expected by <code>src/services/api.ts</code> from API Gateway / Lambda:
        </p>
        <ul class="endpoint-list">
          <li>
            <code>GET /venues</code> — Fetch all tracked Unilorin venues and active fault reports.
          </li>
          <li>
            <code>POST /reports</code> — Submit a new fault report or venue status change.
          </li>
          <li>
            <code>PATCH /reports/:id</code> — Update an item status (<code>In Progress</code>, <code>Resolved</code>, <code>Available</code>).
          </li>
        </ul>
      </div>
    </div>

    <div class="card panel">
      <h2>AWS Cloud Architecture</h2>
      <div class="arch-grid">
        <div class="arch-box">
          <h3>AWS Amplify</h3>
          <p>Hosts the Vue 3 + Vite SPA with automated GitHub CI/CD previews and HTTPS delivery.</p>
        </div>
        <div class="arch-box">
          <h3>API Gateway + Lambda</h3>
          <p>Serverless REST endpoints handling venue queries, fault submissions, and status updates.</p>
        </div>
        <div class="arch-box">
          <h3>Amazon DynamoDB</h3>
          <p>Low-latency NoSQL table storing campus locations, categories, statuses, and timestamps.</p>
        </div>
        <div class="arch-box">
          <h3>Amazon S3 &amp; Cognito</h3>
          <p>S3 stores optional fault photo proof while Cognito authenticates reps, lecturers, and works teams.</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.system-page {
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

.status-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
}

.panel {
  padding: 1.35rem;
}

.panel h2 {
  margin: 0 0 1rem;
  font-size: 1.15rem;
  font-weight: 800;
  color: #0f172a;
}

.spec-list {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.spec-list > div {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.spec-list dt {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
}

.spec-list dd {
  margin: 0;
  font-size: 0.95rem;
  color: #0f172a;
}

.muted-note {
  color: #475569;
}

.pill {
  display: inline-block;
  padding: 0.25rem 0.7rem;
  border-radius: 999px;
  font-size: 0.8125rem;
  font-weight: 700;
}

.pill-demo {
  background-color: #fffbeb;
  color: #92400e;
  border: 1px solid #fde68a;
}

.pill-live {
  background-color: #ecfdf5;
  color: #065f46;
  border: 1px solid #a7f3d0;
}

.panel-actions {
  margin-top: 1.2rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.feedback-msg {
  margin: 0.9rem 0 0;
  padding: 0.75rem 0.9rem;
  border-radius: 0.6rem;
  background-color: #f8fafc;
  border: 1px solid #cbd5e1;
  color: #1e293b;
  font-size: 0.9rem;
}

.panel-intro {
  margin: 0 0 0.85rem;
  color: #475569;
}

.endpoint-list {
  margin: 0;
  padding-left: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  color: #334155;
  line-height: 1.5;
}

.arch-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.arch-box {
  padding: 1rem;
  border-radius: 0.75rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
}

.arch-box h3 {
  margin: 0 0 0.4rem;
  font-size: 1rem;
  color: #0f172a;
}

.arch-box p {
  margin: 0;
  font-size: 0.9rem;
  color: #475569;
  line-height: 1.5;
}

@media (max-width: 900px) {
  .status-grid,
  .arch-grid {
    grid-template-columns: 1fr;
  }
}
</style>
