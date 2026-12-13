<template>
  <div
    class="inline-flex flex-col items-center justify-center pointer-events-none select-none"
    aria-hidden="true"
  >
    <svg viewBox="0 0 96 124" class="w-20 h-26 sm:w-24 sm:h-30 overflow-visible drop-shadow-xl">
      <defs>
        <clipPath id="beer-glass-clip">
          <path
            d="M20 24 C18 36 20 46 24 62 L29.5 100 C30 102.5 33 104 38 104 L58 104 C63 104 66 102.5 66.5 100 L72 62 C76 46 78 36 76 24 Z"
          />
        </clipPath>
        <linearGradient id="glass-highlight" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.3" />
          <stop offset="26%" stop-color="#ffffff" stop-opacity="0.06" />
          <stop offset="75%" stop-color="#000000" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0.28" />
        </linearGradient>
      </defs>

      <!-- Thick Glass Base Backdrop -->
      <path
        d="M29.5 100 L30 104 C30.5 109 34 112 39 112 L57 112 C62 112 65.5 109 66 104 L66.5 100 C62 103.5 34 103.5 29.5 100 Z"
        fill="rgba(253, 230, 138, 0.14)"
      />

      <!-- Beer Liquid Inside Glass (tinted with user's weighted EBC color!) -->
      <g clip-path="url(#beer-glass-clip)">
        <rect x="16" y="34" width="64" height="72" class="glass-liquid" :fill="beerHex" />
        <!-- Creamy Foam Head (Inside Rim) -->
        <path
          d="M16 38 C28 34 38 41 50 37 C62 33 72 39 80 38 L80 20 L16 20 Z"
          class="glass-foam"
          :fill="foamColor"
        />
        <!-- Tiny Rising Bubbles Inside Glass -->
        <circle cx="38" cy="90" r="1.5" fill="rgba(255,255,255,0.55)" class="mini-bubble-1" />
        <circle cx="54" cy="94" r="1.3" fill="rgba(255,255,255,0.5)" class="mini-bubble-2" />
        <circle cx="46" cy="80" r="1.1" fill="rgba(255,255,255,0.45)" class="mini-bubble-3" />
        <circle cx="59" cy="76" r="1.2" fill="rgba(255,255,255,0.4)" class="mini-bubble-4" />
        <!-- Specular Glass Shading -->
        <rect x="16" y="20" width="64" height="86" fill="url(#glass-highlight)" />
      </g>

      <!-- Craft Pint Glass Outline & Thick Base Line -->
      <path
        d="M20 24 C18 36 20 46 24 62 L30 104 C30.5 109 34 112 39 112 L57 112 C62 112 65.5 109 66 104 L72 62 C76 46 78 36 76 24"
        fill="none"
        stroke="rgba(253, 230, 138, 0.6)"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <!-- Inner Thick Base Floor Curve -->
      <path
        d="M30 102 Q48 106 66 102"
        fill="none"
        stroke="rgba(253, 230, 138, 0.35)"
        stroke-width="1.5"
        stroke-linecap="round"
      />
      <!-- Vertical Specular Glint -->
      <path
        d="M26 42 C25.5 54 28 74 32.5 94"
        fill="none"
        stroke="rgba(255, 255, 255, 0.35)"
        stroke-width="2"
        stroke-linecap="round"
      />

      <!-- Puffy Creamy Foam Crown Over Rim -->
      <path
        d="M19 25 C18 18 25 14 33 16 C37 10 46 9 53 12 C59 9 68 12 71 17 C77 16 79 20 77 25 C68 28 58 25 48 27 C38 29 28 25 19 25 Z"
        class="glass-foam"
        :fill="foamColor"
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
.mini-bubble-4 {
  animation: glass-bubble 2.6s ease-in 0.35s infinite;
}

@keyframes liquid-fill {
  from {
    transform: translateY(68px);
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
    transform: translateY(-44px);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .glass-liquid,
  .glass-foam,
  .mini-bubble-1,
  .mini-bubble-2,
  .mini-bubble-3,
  .mini-bubble-4 {
    animation: none;
  }
}
</style>
