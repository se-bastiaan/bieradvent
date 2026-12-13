<template>
  <div
    class="absolute inset-0 overflow-hidden pointer-events-none select-none z-0 flex items-center justify-center"
    aria-hidden="true"
  >
    <div class="golden-rays-disc"></div>
    <div class="golden-halo-pulse"></div>
  </div>
</template>

<style scoped>
.golden-rays-disc {
  position: absolute;
  width: 145%;
  aspect-ratio: 1;
  background: repeating-conic-gradient(
    from 0deg,
    transparent 0deg,
    rgba(251, 191, 36, 0.055) 12deg,
    transparent 24deg,
    transparent 45deg
  );
  mask-image: radial-gradient(circle at center, rgba(0, 0, 0, 0.65) 0%, transparent 58%);
  -webkit-mask-image: radial-gradient(circle at center, rgba(0, 0, 0, 0.65) 0%, transparent 58%);
  animation: rays-spin 55s linear infinite;
  will-change: transform;
}

.golden-halo-pulse {
  position: absolute;
  width: 20rem;
  height: 20rem;
  border-radius: 9999px;
  background: radial-gradient(circle, rgba(245, 158, 11, 0.12) 0%, transparent 70%);
  animation: halo-breathe 6s ease-in-out infinite;
  will-change: transform, opacity;
}

@keyframes rays-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes halo-breathe {
  0%,
  100% {
    transform: scale(0.96);
    opacity: 0.55;
  }
  50% {
    transform: scale(1.04);
    opacity: 0.85;
  }
}

@media (prefers-reduced-motion: reduce) {
  .golden-rays-disc,
  .golden-halo-pulse {
    animation: none;
  }
}
</style>
