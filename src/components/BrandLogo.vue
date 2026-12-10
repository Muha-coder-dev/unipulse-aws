<script setup lang="ts">
import { ref } from 'vue';

withDefaults(
  defineProps<{
    theme?: 'light' | 'dark';
    compact?: boolean;
  }>(),
  {
    theme: 'light',
    compact: false,
  },
);

const imageSrc = ref('/ABG/unipulse-logo.png');
const showSvgFallback = ref(false);

function handleLogoError(): void {
  if (imageSrc.value === '/ABG/unipulse-logo.png') {
    imageSrc.value = '/ABG/unipulse-logo.jpeg';
    return;
  }
  showSvgFallback.value = true;
}
</script>

<template>
  <span class="brand-logo" :class="[`theme-${theme}`, { 'is-compact': compact }]">
    <span class="logo-frame">
      <img
        v-if="!showSvgFallback"
        :src="imageSrc"
        alt="UniPulse Unilorin logo"
        class="logo-img"
        @error="handleLogoError"
      />
      <svg
        v-else
        class="logo-svg"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="9" fill="#059669" />
        <path
          d="M7 19H12.2L15.4 10.5L20.3 25.5L23.8 15.5L26 19H29"
          stroke="#FFFFFF"
          stroke-width="2.6"
          stroke-linecap="round"
          stroke-linejoin="round"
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

.logo-frame {
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 0.65rem;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: #059669;
  border: 1px solid rgba(15, 23, 42, 0.08);
  flex-shrink: 0;
}

.is-compact .logo-frame {
  width: 2.1rem;
  height: 2.1rem;
}

.logo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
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
  font-size: 1.08rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.logo-text small {
  font-size: 0.72rem;
  font-weight: 600;
}

.theme-light .logo-text strong {
  color: #0f172a;
}

.theme-light .logo-text small {
  color: #64748b;
}

.theme-dark .logo-text strong {
  color: #ffffff;
}

.theme-dark .logo-text small {
  color: #94a3b8;
}

.theme-dark .logo-frame {
  border-color: rgba(255, 255, 255, 0.16);
}
</style>
