<template>
  <div
    class="absolute inset-0 overflow-hidden pointer-events-none select-none z-0"
    aria-hidden="true"
  >
    <!-- Left Crimson Pulse -->
    <div
      class="split-pulse-left absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-error/18 via-error/6 to-transparent"
    ></div>

    <!-- Right Emerald Pulse -->
    <div
      class="split-pulse-right absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-emerald-500/18 via-emerald-500/6 to-transparent"
    ></div>

    <!-- Center Tension Seam -->
    <div
      class="split-seam absolute top-10 bottom-10 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-transparent via-amber-300/40 to-transparent"
    ></div>
  </div>
</template>

<style scoped>
.split-pulse-left {
  animation: split-breathe 3.8s ease-in-out infinite;
}

.split-pulse-right {
  animation: split-breathe 3.8s ease-in-out 1.9s infinite;
}

.split-seam {
  animation: seam-flicker 2.6s ease-in-out infinite;
}

@keyframes split-breathe {
  0%,
  100% {
    opacity: 0.45;
  }
  50% {
    opacity: 1;
  }
}

@keyframes seam-flicker {
  0%,
  100% {
    opacity: 0.2;
  }
  50% {
    opacity: 0.7;
  }
}

@media (prefers-reduced-motion: reduce) {
  .split-pulse-left,
  .split-pulse-right,
  .split-seam {
    animation: none;
  }
}
</style>
