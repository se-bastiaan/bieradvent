<template>
  <div
    class="absolute inset-0 overflow-hidden pointer-events-none select-none z-0"
    aria-hidden="true"
  >
    <div class="beer-pour-body absolute inset-x-0 bottom-0" :style="{ height: `${clampedFill}%` }">
      <!-- Undulating Creamy Foam Crest (refined opacity for contrast) -->
      <div class="relative -top-8 h-10 w-[200%] flex foam-wave-back opacity-70">
        <svg viewBox="0 0 600 40" preserveAspectRatio="none" class="w-1/2 h-full fill-amber-100/35">
          <path
            d="M0,22 C55,6 105,36 165,18 C225,2 285,34 345,16 C405,2 465,34 525,18 C555,10 580,16 600,22 L600,40 L0,40 Z"
          />
        </svg>
        <svg viewBox="0 0 600 40" preserveAspectRatio="none" class="w-1/2 h-full fill-amber-100/35">
          <path
            d="M0,22 C55,6 105,36 165,18 C225,2 285,34 345,16 C405,2 465,34 525,18 C555,10 580,16 600,22 L600,40 L0,40 Z"
          />
        </svg>
      </div>

      <div class="relative -top-16 h-9 w-[200%] flex foam-wave-front">
        <svg viewBox="0 0 600 40" preserveAspectRatio="none" class="w-1/2 h-full fill-amber-50/48">
          <path
            d="M0,24 C65,36 125,8 190,22 C255,36 315,6 380,22 C445,36 510,10 565,20 C582,23 592,24 600,24 L600,40 L0,40 Z"
          />
        </svg>
        <svg viewBox="0 0 600 40" preserveAspectRatio="none" class="w-1/2 h-full fill-amber-50/48">
          <path
            d="M0,24 C65,36 125,8 190,22 C255,36 315,6 380,22 C445,36 510,10 565,20 C582,23 592,24 600,24 L600,40 L0,40 Z"
          />
        </svg>
      </div>

      <!-- Creamy Foam Collar Transitioning Into Beer Liquid -->
      <div
        class="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-amber-50/32 via-amber-100/18 to-transparent"
      ></div>

      <!-- Warm Translucent Amber Beer Liquid -->
      <div
        class="absolute inset-0 bg-gradient-to-t from-amber-700/30 via-amber-600/20 to-amber-400/14"
      ></div>
    </div>

    <!-- Center Readability Scrim so foreground typography always stays razor-sharp -->
    <div class="pour-readability-scrim absolute inset-0"></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    fillPercent?: number;
  }>(),
  {
    fillPercent: 70,
  },
);

const clampedFill = computed(() => Math.max(22, Math.min(90, Math.round(props.fillPercent))));
</script>

<style scoped>
.beer-pour-body {
  animation: beer-pour-rise 0.95s cubic-bezier(0.22, 1, 0.36, 1) both;
  will-change: transform;
}

.foam-wave-front {
  animation: foam-drift 7.5s linear infinite;
  will-change: transform;
}

.foam-wave-back {
  animation: foam-drift 11s linear infinite reverse;
  will-change: transform;
}

.pour-readability-scrim {
  background: radial-gradient(
    ellipse 86% 72% at 50% 48%,
    rgba(15, 11, 8, 0.76) 0%,
    rgba(15, 11, 8, 0.42) 58%,
    transparent 100%
  );
}

@keyframes beer-pour-rise {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

@keyframes foam-drift {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .beer-pour-body,
  .foam-wave-front,
  .foam-wave-back {
    animation: none;
  }
}
</style>
