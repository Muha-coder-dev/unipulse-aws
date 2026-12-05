<script setup lang="ts">
import type { CampusStatus, TransitCrowdLevel } from '../types/unipulse';

type BadgeValue = CampusStatus | TransitCrowdLevel;

defineProps<{
  status: BadgeValue;
}>();

const STATUS_CLASS_MAP: Record<BadgeValue, string> = {
  Available: 'badge-emerald',
  'Free / Walk-On': 'badge-emerald',
  'In Session': 'badge-slate',
  Booked: 'badge-amber',
  'Moderate Queue': 'badge-amber',
  'In Progress': 'badge-amber',
  'Fault Reported': 'badge-coral',
  'Heavy Rush': 'badge-coral',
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
  padding: 0.32rem 0.72rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  white-space: nowrap;
  border: 1px solid transparent;
}

.status-dot {
  width: 0.48rem;
  height: 0.48rem;
  border-radius: 999px;
  background-color: currentColor;
}

.badge-emerald {
  background-color: #ecfdf5;
  color: #059669;
  border-color: #a7f3d0;
}

.badge-amber {
  background-color: #fffbeb;
  color: #d97706;
  border-color: #fde68a;
}

.badge-coral {
  background-color: #fef2f2;
  color: #dc2626;
  border-color: #fecaca;
}

.badge-slate {
  background-color: #eff6ff;
  color: #1d4ed8;
  border-color: #bfdbfe;
}

.badge-resolved {
  background-color: #f1f5f9;
  color: #334155;
  border-color: #cbd5e1;
}
</style>
