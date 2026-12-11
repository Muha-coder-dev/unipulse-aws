<script setup lang="ts">
import { ref } from 'vue';

withDefaults(
  defineProps<{
    compact?: boolean;
  }>(),
  {
    compact: false,
  },
);

const imageFailed = ref(false);
</script>

<template>
  <span class="brand-logo" :class="{ 'is-compact': compact }">
    <span class="logo-square">
      <img
        v-if="!imageFailed"
        src="/ABG/unipulse-u-logo.jpeg"
        alt="UniPulse U logo"
        class="logo-img"
        @error="imageFailed = true"
      />
      <svg
        v-else
        class="logo-svg"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="8" fill="#06140F" />
        <path
          d="M10 10V20C10 24.4183 13.5817 28 18 28C22.4183 28 26 24.4183 26 20V10"
          stroke="#34D399"
          stroke-width="3.2"
          stroke-linecap="round"
        />
      </svg>
    </span>

    <span class="logo-text">
      <strong>UniPulse</strong>
      <small>University of Ilorin</small>
    </span>
  </span>
</template>

<style scoped>
.brand-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.72rem;
}

.logo-square {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.65rem;
  background-color: #06140f;
  border: 1px solid rgba(52, 211, 153, 0.28);
  padding: 2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}

.is-compact .logo-square {
  width: 2.15rem;
  height: 2.15rem;
}

.logo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
  border-radius: 0.45rem;
}

.logo-svg {
  width: 100%;
  height: 100%;
  display: block;
}

.logo-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.logo-text strong {
  font-family: 'Fraunces', Georgia, serif;
  font-size: 1.14rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #f8fafc;
}

.logo-text small {
  font-size: 0.72rem;
  font-weight: 600;
  color: #94a3b8;
}
</style>
