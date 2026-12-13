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
  width: 150%;
  aspect-ratio: 1;
  background: repeating-conic-gradient(
    from 0deg,
    rgba(251, 191, 36, 0.14) 0deg 10deg,
    transparent 10deg 26deg
  );
  mask-image: radial-gradient(circle at center, rgba(0, 0, 0, 0.85) 0%, transparent 66%);
  -webkit-mask-image: radial-gradient(circle at center, rgba(0, 0, 0, 0.85) 0%, transparent 66%);
  animation: rays-spin 28s linear infinite;
  will-change: transform;
}

.golden-halo-pulse {
  position: absolute;
  width: 22rem;
  height: 22rem;
  border-radius: 9999px;
  background: radial-gradient(circle, rgba(245, 158, 11, 0.22) 0%, transparent 70%);
  animation: halo-breathe 4.5s ease-in-out infinite;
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
    transform: scale(0.92);
    opacity: 0.55;
  }
  50% {
    transform: scale(1.08);
    opacity: 0.9;
  }
}

@media (prefers-reduced-motion: reduce) {
  .golden-rays-disc,
  .golden-halo-pulse {
    animation: none;
  }
}
</style>
