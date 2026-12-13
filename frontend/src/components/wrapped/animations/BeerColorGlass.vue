<template>
  <div
    class="inline-flex flex-col items-center justify-center pointer-events-none select-none"
    aria-hidden="true"
  >
    <svg viewBox="0 0 96 124" class="w-20 h-26 sm:w-24 sm:h-30 overflow-visible drop-shadow-xl">
      <defs>
        <clipPath id="tulip-glass-clip">
          <path d="M22 18 C20 46 24 68 48 74 C72 68 76 46 74 18 Z" />
        </clipPath>
        <linearGradient id="glass-highlight" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.32" />
          <stop offset="28%" stop-color="#ffffff" stop-opacity="0.06" />
          <stop offset="75%" stop-color="#000000" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0.28" />
        </linearGradient>
      </defs>

      <!-- Beer Liquid Inside Glass (tinted with user's weighted EBC color!) -->
      <g clip-path="url(#tulip-glass-clip)">
        <rect x="16" y="26" width="64" height="54" class="glass-liquid" :fill="beerHex" />
        <!-- Creamy Foam Head -->
        <path
          d="M16 26 C26 21 36 27 48 23 C60 19 70 25 80 26 L80 14 L16 14 Z"
          class="glass-foam"
          :fill="foamColor"
        />
        <!-- Tiny Rising Bubbles Inside Glass -->
        <circle cx="38" cy="60" r="1.5" fill="rgba(255,255,255,0.55)" class="mini-bubble-1" />
        <circle cx="52" cy="64" r="1.3" fill="rgba(255,255,255,0.5)" class="mini-bubble-2" />
        <circle cx="45" cy="54" r="1.1" fill="rgba(255,255,255,0.45)" class="mini-bubble-3" />
        <!-- Specular Glass Shading -->
        <rect x="16" y="14" width="64" height="66" fill="url(#glass-highlight)" />
      </g>

      <!-- Tulip Glass Outline, Stem & Base -->
      <path
        d="M22 18 C20 46 24 68 48 74 C72 68 76 46 74 18 Z"
        fill="none"
        stroke="rgba(253, 230, 138, 0.55)"
        stroke-width="2"
      />
      <path
        d="M48 74 L48 106 M30 108 C38 104 58 104 66 108"
        fill="none"
        stroke="rgba(253, 230, 138, 0.5)"
        stroke-width="3"
        stroke-linecap="round"
      />
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { convertEbcToHex } from '@/services/ebcColor';

const props = defineProps<{
  ebc: number | null;
}>();

const beerHex = computed(() => {
  if (props.ebc === null || isNaN(props.ebc) || props.ebc <= 0) {
    return '#d97706';
  }
  return convertEbcToHex(props.ebc);
});

const foamColor = computed(() => {
  // Richer tan foam for dark stouts/quads, bright cream foam for lighter beers
  if (props.ebc !== null && props.ebc >= 45) {
    return '#e7d3b7';
  }
  return '#fef3c7';
});
</script>

<style scoped>
.glass-liquid {
  transform-origin: center bottom;
  animation: liquid-fill 0.85s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.glass-foam {
  animation: foam-settle 0.9s ease-out 0.15s both;
}

.mini-bubble-1 {
  animation: glass-bubble 2.4s ease-in infinite;
}
.mini-bubble-2 {
  animation: glass-bubble 2.9s ease-in 0.7s infinite;
}
.mini-bubble-3 {
  animation: glass-bubble 2.1s ease-in 1.3s infinite;
}

@keyframes liquid-fill {
  from {
    transform: translateY(48px);
  }
  to {
    transform: translateY(0);
  }
}

@keyframes foam-settle {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes glass-bubble {
  0% {
    transform: translateY(0);
    opacity: 0;
  }
  25% {
    opacity: 0.7;
  }
  100% {
    transform: translateY(-30px);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .glass-liquid,
  .glass-foam,
  .mini-bubble-1,
  .mini-bubble-2,
  .mini-bubble-3 {
    animation: none;
  }
}
</style>
