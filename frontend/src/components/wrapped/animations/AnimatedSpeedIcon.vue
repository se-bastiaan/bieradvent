<template>
  <div
    class="inline-flex items-center justify-center pointer-events-none select-none"
    aria-hidden="true"
  >
    <!-- Early Bird: Sweeping Speedometer Gauge -->
    <svg
      v-if="mode === 'early'"
      viewBox="0 0 96 68"
      class="w-20 h-14 sm:w-24 sm:h-16 overflow-visible"
    >
      <path
        d="M14 54 A34 34 0 0 1 82 54"
        fill="none"
        class="stroke-base-content/20"
        stroke-width="6"
        stroke-linecap="round"
      />
      <path
        d="M14 54 A34 34 0 0 1 82 54"
        fill="none"
        class="stroke-emerald-400"
        stroke-width="6"
        stroke-linecap="round"
        stroke-dasharray="107"
        stroke-dashoffset="22"
      />
      <line
        x1="48"
        y1="54"
        x2="48"
        y2="24"
        class="speed-needle stroke-amber-300"
        stroke-width="3.2"
        stroke-linecap="round"
      />
      <circle cx="48" cy="54" r="5" class="fill-amber-400 stroke-neutral-950" stroke-width="1.5" />
    </svg>

    <!-- Late / Relaxed Taster: Gliding Golden-Shelled Snail -->
    <svg v-else viewBox="0 0 104 68" class="w-24 h-16 sm:w-28 sm:h-18 overflow-visible">
      <!-- Relaxed Trail Lines -->
      <line
        x1="8"
        y1="54"
        x2="22"
        y2="54"
        class="stroke-sky-400/45"
        stroke-width="2"
        stroke-linecap="round"
      />
      <line
        x1="14"
        y1="48"
        x2="24"
        y2="48"
        class="stroke-sky-400/30"
        stroke-width="1.5"
        stroke-linecap="round"
      />

      <g class="snail-glide">
        <!-- Snail Body -->
        <path
          d="M24 54 C30 54 68 54 78 52 C84 51 87 46 84 41 C81 36 74 39 72 44 L34 45 C27 45 22 49 24 54 Z"
          class="fill-sky-300/80 stroke-sky-200/80"
          stroke-width="1.5"
        />
        <!-- Antennae -->
        <path
          d="M80 40 L86 28 M84 42 L92 33"
          class="stroke-sky-200"
          stroke-width="1.8"
          stroke-linecap="round"
        />
        <circle cx="86.5" cy="27.5" r="2" class="fill-amber-300" />
        <circle cx="92.5" cy="32.5" r="2" class="fill-amber-300" />

        <!-- Golden Spiral Shell -->
        <circle
          cx="50"
          cy="36"
          r="18"
          class="fill-amber-500/90 stroke-yellow-200"
          stroke-width="2"
        />
        <path
          d="M50 36 m0 -10 a10 10 0 1 1 -10 10 a6.5 6.5 0 1 1 6.5 6.5 a3.5 3.5 0 1 1 -3.5 -3.5"
          fill="none"
          class="stroke-neutral-950/70"
          stroke-width="2.2"
          stroke-linecap="round"
        />
      </g>
    </svg>
  </div>
</template>

<script setup lang="ts">
import type { PunctualityClassification } from '@/types';

defineProps<{
  mode: PunctualityClassification;
}>();
</script>

<style scoped>
.speed-needle {
  transform-origin: 48px 54px;
  animation: needle-rev 0.95s cubic-bezier(0.34, 1.56, 0.64, 1) 0.15s both;
}

.snail-glide {
  animation: snail-crawl 3.4s ease-in-out infinite;
}

@keyframes needle-rev {
  0% {
    transform: rotate(-75deg);
  }
  70% {
    transform: rotate(62deg);
  }
  100% {
    transform: rotate(52deg);
  }
}

@keyframes snail-crawl {
  0%,
  100% {
    transform: translateX(-3px);
  }
  50% {
    transform: translateX(5px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .speed-needle {
    animation: none;
    transform: rotate(52deg);
  }
  .snail-glide {
    animation: none;
  }
}
</style>
