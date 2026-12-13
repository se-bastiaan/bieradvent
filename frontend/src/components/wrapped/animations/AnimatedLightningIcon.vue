<template>
  <div
    class="inline-flex items-center justify-center pointer-events-none select-none"
    aria-hidden="true"
  >
    <svg viewBox="0 0 64 72" class="w-12 h-14 sm:w-14 sm:h-16 overflow-visible">
      <path
        d="M36 6 L14 38 L30 38 L24 66 L50 30 L34 30 Z"
        class="bolt-pulse fill-amber-400 stroke-yellow-200"
        stroke-width="2"
        stroke-linejoin="round"
      />
    </svg>
  </div>
</template>

<style scoped>
.bolt-pulse {
  transform-origin: 32px 36px;
  animation: bolt-zap 2.2s ease-in-out infinite;
}

@keyframes bolt-zap {
  0%,
  100% {
    transform: scale(1);
    filter: drop-shadow(0 0 6px rgba(251, 191, 36, 0.45));
  }
  18% {
    transform: scale(1.09) rotate(-2deg);
    filter: drop-shadow(0 0 16px rgba(254, 240, 138, 0.85));
  }
  32% {
    transform: scale(0.98);
  }
}

@media (prefers-reduced-motion: reduce) {
  .bolt-pulse {
    animation: none;
  }
}
</style>
