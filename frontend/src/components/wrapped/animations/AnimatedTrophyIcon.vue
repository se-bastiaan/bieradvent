<template>
  <div
    class="inline-flex items-center justify-center pointer-events-none select-none"
    aria-hidden="true"
  >
    <svg viewBox="0 0 88 76" class="w-16 h-14 sm:w-20 sm:h-16 overflow-visible">
      <!-- Twinkling Stars -->
      <path
        d="M16 14 L18 19 L23 21 L18 23 L16 28 L14 23 L9 21 L14 19 Z"
        class="trophy-star-a fill-yellow-300"
      />
      <path
        d="M72 10 L73.5 14 L77.5 15.5 L73.5 17 L72 21 L70.5 17 L66.5 15.5 L70.5 14 Z"
        class="trophy-star-b fill-amber-300"
      />

      <!-- Golden Chalice / Trophy -->
      <g class="trophy-body">
        <path
          d="M28 16 H60 V28 C60 39 53 47 44 49 C35 47 28 39 28 28 Z"
          class="fill-amber-400 stroke-yellow-200"
          stroke-width="2"
        />
        <!-- Handles -->
        <path
          d="M28 21 H20 C19 31 23 36 30 37"
          fill="none"
          class="stroke-amber-300"
          stroke-width="2.5"
          stroke-linecap="round"
        />
        <path
          d="M60 21 H68 C69 31 65 36 58 37"
          fill="none"
          class="stroke-amber-300"
          stroke-width="2.5"
          stroke-linecap="round"
        />
        <!-- Stem & Pedestal -->
        <rect x="40" y="48" width="8" height="12" class="fill-amber-500" />
        <rect
          x="30"
          y="60"
          width="28"
          height="7"
          rx="3"
          class="fill-amber-400 stroke-yellow-200"
          stroke-width="1.5"
        />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.trophy-body {
  transform-origin: 44px 62px;
  animation: trophy-lift 0.75s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

.trophy-star-a {
  transform-origin: 16px 21px;
  animation: star-twinkle 2.2s ease-in-out infinite;
}

.trophy-star-b {
  transform-origin: 72px 15.5px;
  animation: star-twinkle 2.2s ease-in-out 0.9s infinite;
}

@keyframes trophy-lift {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.85);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes star-twinkle {
  0%,
  100% {
    opacity: 0.4;
    transform: scale(0.8);
  }
  50% {
    opacity: 1;
    transform: scale(1.15);
  }
}

@media (prefers-reduced-motion: reduce) {
  .trophy-body,
  .trophy-star-a,
  .trophy-star-b {
    animation: none;
  }
}
</style>
