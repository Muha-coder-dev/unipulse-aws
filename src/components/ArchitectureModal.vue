<script setup lang="ts">
import { ref } from 'vue';
import { apiConfig, resetAllDemoState } from '../services/api';

defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  close: [];
  reset: [];
}>();

const resetConfirmed = ref(false);

function handleReset(): void {
  resetAllDemoState();
  resetConfirmed.value = true;
  emit('reset');
  window.setTimeout(() => {
    resetConfirmed.value = false;
  }, 2500);
}
</script>

<template>
  <div v-if="open" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="arch-title">
    <div class="modal-card card">
      <div class="modal-header">
        <div>
          <span class="eyebrow">AWS Serverless Cloud Blueprint</span>
          <h2 id="arch-title">UniPulse <span class="accent">AWS Architecture</span></h2>
        </div>
        <button type="button" class="close-btn" aria-label="Close modal" @click="emit('close')">
          ✕
        </button>
      </div>

      <div class="flow-strip" aria-label="AWS Serverless Request Flow">
        <div class="flow-node">
          <strong>Amazon Cognito</strong>
          <span>JWT Role Auth</span>
        </div>
        <span class="flow-arrow" aria-hidden="true">→</span>
        <div class="flow-node">
          <strong>API Gateway</strong>
          <span>HTTP API</span>
        </div>
        <span class="flow-arrow" aria-hidden="true">→</span>
        <div class="flow-node">
          <strong>AWS Lambda</strong>
          <span>Campus Logic</span>
        </div>
        <span class="flow-arrow" aria-hidden="true">→</span>
        <div class="flow-node">
          <strong>DynamoDB</strong>
          <span>Halls, Faults &amp; Transit</span>
        </div>
        <span class="flow-arrow" aria-hidden="true">→</span>
        <div class="flow-node">
          <strong>Amazon S3</strong>
          <span>Presigned Uploads</span>
        </div>
        <span class="flow-arrow" aria-hidden="true">→</span>
        <div class="flow-node">
          <strong>Amazon SNS</strong>
          <span>Works &amp; WhatsApp Alerts</span>
        </div>
      </div>

      <div class="stack-grid">
        <div class="stack-item">
          <h3>Cognito Role-Scoped JWT</h3>
          <p>
            Separates Student, Verified Park Admin, and Works Dept Admin claims via <code>Authorization: Bearer</code> headers on API Gateway HTTP API.
          </p>
        </div>
        <div class="stack-item">
          <h3>API Gateway + Lambda + DynamoDB</h3>
          <p>
            Serverless endpoints handle <code>/venues</code>, <code>/faults</code>, <code>/transit</code>, and <code>/uploads/presign</code> backed by single-digit millisecond DynamoDB reads.
          </p>
        </div>
        <div class="stack-item">
          <h3>Direct S3 Presigned Uploads</h3>
          <p>
            Fault photos (dead bulbs, broken fans, faulty sockets, hostel plumbing) upload straight from mobile browsers to S3 via time-limited presigned URLs.
          </p>
        </div>
        <div class="stack-item">
          <h3>SNS Works Escalation &amp; Receipts</h3>
          <p>
            Urgent campus faults trigger Amazon SNS notifications to Works Dept admins; resolving a fault closes the SNS alert and sends optional WhatsApp confirmation.
          </p>
        </div>
      </div>

      <div class="modal-footer">
        <div class="runtime-meta">
          <span>Region: <code>{{ apiConfig.awsRegion }}</code></span>
          <span>Backend: <code>{{ apiConfig.isLiveBackendConfigured ? 'AWS HTTP API' : 'Local Edge Sync' }}</code></span>
        </div>
        <div class="footer-btns">
          <button type="button" class="btn btn-secondary btn-sm" @click="handleReset">
            {{ resetConfirmed ? 'Campus State Reset ✓' : 'Reset Sample State' }}
          </button>
          <button type="button" class="btn btn-primary btn-sm" @click="emit('close')">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  background-color: rgba(5, 17, 12, 0.78);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
}

.modal-card {
  width: 100%;
  max-width: 820px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 1.65rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.eyebrow {
  display: block;
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #34d399;
  margin-bottom: 0.25rem;
}

.modal-header h2 {
  margin: 0;
  font-family: 'Fraunces', Georgia, serif;
  font-size: 1.45rem;
  font-weight: 700;
  color: #f8fafc;
}

.accent {
  color: #34d399;
}

.close-btn {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(52, 211, 153, 0.22);
  border-radius: 0.5rem;
  width: 2rem;
  height: 2rem;
  cursor: pointer;
  color: #cbd5e1;
  font-weight: 700;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
}

.flow-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.95rem;
  border-radius: 0.75rem;
  background-color: #081c15;
  border: 1px solid rgba(52, 211, 153, 0.16);
}

.flow-node {
  display: flex;
  flex-direction: column;
  background: #06140f;
  border: 1px solid rgba(52, 211, 153, 0.2);
  border-radius: 0.55rem;
  padding: 0.45rem 0.75rem;
  font-size: 0.8rem;
}

.flow-node strong {
  color: #f8fafc;
}

.flow-node span {
  color: #94a3b8;
  font-size: 0.72rem;
}

.flow-arrow {
  color: #34d399;
  font-weight: 800;
}

.stack-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
}

.stack-item {
  padding: 1rem;
  border-radius: 0.75rem;
  background-color: #081c15;
  border: 1px solid rgba(52, 211, 153, 0.16);
}

.stack-item h3 {
  margin: 0 0 0.35rem;
  font-size: 0.95rem;
  color: #6ee7b7;
}

.stack-item p {
  margin: 0;
  font-size: 0.875rem;
  color: #cbd5e1;
  line-height: 1.55;
}

.modal-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem;
  border-top: 1px solid rgba(52, 211, 153, 0.14);
  padding-top: 1rem;
}

.runtime-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.9rem;
  font-size: 0.8125rem;
  color: #94a3b8;
}

.footer-btns {
  display: flex;
  gap: 0.55rem;
}

@media (max-width: 680px) {
  .stack-grid {
    grid-template-columns: 1fr;
  }
}
</style>
