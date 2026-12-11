<script setup lang="ts">
import type { CampusStatus, TransitCrowdLevel } from '../types/unipulse';

type BadgeValue = CampusStatus | TransitCrowdLevel;

defineProps<{
  status: BadgeValue;
}>();

const STATUS_CLASS_MAP: Record<BadgeValue, string> = {
  Available: 'badge-emerald',
  Light: 'badge-emerald',
  'In Session': 'badge-slate',
  Moderate: 'badge-amber',
  'In Progress': 'badge-amber',
  'Fault Reported': 'badge-coral',
  Heavy: 'badge-coral',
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
  gap: 0.42rem;
  padding: 0.32rem 0.75rem;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  white-space: nowrap;
  border: 1px solid transparent;
}

.status-dot {
  width: 0.46rem;
  height: 0.46rem;
  border-radius: 999px;
  background-color: currentColor;
}

.badge-emerald {
  background-color: rgba(16, 185, 129, 0.16);
  color: #34d399;
  border-color: rgba(52, 211, 153, 0.35);
}

.badge-amber {
  background-color: rgba(251, 191, 36, 0.14);
  color: #fbbf24;
  border-color: rgba(251, 191, 36, 0.35);
}

.badge-coral {
  background-color: rgba(248, 113, 113, 0.14);
  color: #f87171;
  border-color: rgba(248, 113, 113, 0.35);
}

.badge-slate {
  background-color: rgba(148, 163, 184, 0.14);
  color: #cbd5e1;
  border-color: rgba(148, 163, 184, 0.28);
}

.badge-resolved {
  background-color: rgba(52, 211, 153, 0.08);
  color: #a7f3d0;
  border-color: rgba(52, 211, 153, 0.2);
}
</style>
