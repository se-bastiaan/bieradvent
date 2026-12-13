<template>
  <div
    class="inline-flex items-center justify-center pointer-events-none select-none"
    aria-hidden="true"
  >
    <svg viewBox="0 0 96 76" class="w-20 h-16 sm:w-24 sm:h-20 overflow-visible">
      <!-- Center Pillar & Base -->
      <line
        x1="48"
        y1="14"
        x2="48"
        y2="64"
        class="stroke-amber-400/80"
        stroke-width="3"
        stroke-linecap="round"
      />
      <path
        d="M32 66 C38 62 58 62 64 66"
        class="stroke-amber-400/80"
        stroke-width="3.5"
        fill="none"
        stroke-linecap="round"
      />
      <circle cx="48" cy="18" r="4" class="fill-amber-300" />

      <!-- Tilting Beam & Pans -->
      <g class="scale-beam" :style="{ '--tilt-angle': `${tiltAngle}deg` }">
        <line
          x1="16"
          y1="22"
          x2="80"
          y2="22"
          class="stroke-amber-300"
          stroke-width="3"
          stroke-linecap="round"
        />
        <!-- Left Pan -->
        <path
          d="M18 22 L12 40 L24 40 Z"
          fill="none"
          class="stroke-amber-200/70"
          stroke-width="1.5"
        />
        <path
          d="M9 40 C12 47 24 47 27 40 Z"
          class="fill-amber-400/80 stroke-amber-200"
          stroke-width="1.2"
        />
        <!-- Right Pan -->
        <path
          d="M78 22 L72 40 L84 40 Z"
          fill="none"
          class="stroke-amber-200/70"
          stroke-width="1.5"
        />
        <path
          d="M69 40 C72 47 84 47 87 40 Z"
          class="fill-stone-300/70 stroke-stone-200"
          stroke-width="1.2"
        />
      </g>
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { GenerosityClassification } from '@/types';

const props = defineProps<{
  mode: GenerosityClassification;
}>();

const tiltAngle = computed(() => {
  if (props.mode === 'generous') return -12;
  if (props.mode === 'critical') return 12;
  return 0;
});
</script>

<style scoped>
.scale-beam {
  transform-origin: 48px 22px;
  animation:
    scale-settle 0.9s cubic-bezier(0.34, 1.56, 0.64, 1) 0.15s both,
    scale-balance-sway 3.6s ease-in-out 1.05s infinite;
}

@keyframes scale-settle {
  0% {
    transform: rotate(0deg);
  }
  45% {
    transform: rotate(calc(var(--tilt-angle, 0deg) * 1.35));
  }
  100% {
    transform: rotate(var(--tilt-angle, 0deg));
  }
}

@keyframes scale-balance-sway {
  0%,
  100% {
    transform: rotate(var(--tilt-angle, 0deg));
  }
  50% {
    transform: rotate(calc(var(--tilt-angle, 0deg) + 3deg));
  }
}

@media (prefers-reduced-motion: reduce) {
  .scale-beam {
    animation: none;
    transform: rotate(var(--tilt-angle, 0deg));
  }
}
</style>
