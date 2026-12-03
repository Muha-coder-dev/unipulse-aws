<script setup lang="ts">
import type { CampusStatus } from '../types/unipulse';

defineProps<{
  status: CampusStatus;
}>();

const STATUS_CLASS_MAP: Record<CampusStatus, string> = {
  Available: 'badge-available',
  'In Session': 'badge-session',
  'Fault Reported': 'badge-fault',
  'In Progress': 'badge-progress',
  Resolved: 'badge-resolved',
};
</script>

<template>
  <span class="status-badge" :class="STATUS_CLASS_MAP[status]">
    <span class="status-dot" aria-hidden="true"></span>
    {{ status }}
  </span>
</template>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  white-space: nowrap;
  border: 1px solid transparent;
}

.status-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
  background-color: currentColor;
}

.badge-available {
  background-color: #ecfdf5;
  color: #065f46;
  border-color: #a7f3d0;
}

.badge-session {
  background-color: #eff6ff;
  color: #1e40af;
  border-color: #bfdbfe;
}

.badge-fault {
  background-color: #fef2f2;
  color: #991b1b;
  border-color: #fecaca;
}

.badge-progress {
  background-color: #fffbeb;
  color: #92400e;
  border-color: #fde68a;
}

.badge-resolved {
  background-color: #f1f5f9;
  color: #334155;
  border-color: #cbd5e1;
}
</style>
