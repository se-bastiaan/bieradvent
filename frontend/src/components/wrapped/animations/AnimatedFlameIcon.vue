<template>
  <div
    class="inline-flex items-center justify-center pointer-events-none select-none"
    aria-hidden="true"
  >
    <svg viewBox="0 0 64 72" class="w-12 h-14 sm:w-14 sm:h-16 overflow-visible">
      <path
        d="M32 6 C44 20 52 31 52 44 C52 56 43 66 32 66 C21 66 12 56 12 44 C12 35 17 26 22 20 C21 27 25 31 28 31 C26 22 28 13 32 6 Z"
        class="flame-outer fill-orange-500/90"
      />
      <path
        d="M32 24 C39 33 43 40 43 48 C43 56 38 62 32 62 C26 62 21 56 21 48 C21 41 25 35 32 24 Z"
        class="flame-inner fill-amber-300"
      />
      <ellipse cx="32" cy="54" rx="5.5" ry="7" class="fill-yellow-100/90" />
    </svg>
  </div>
</template>

<style scoped>
.flame-outer {
  transform-origin: 32px 62px;
  animation: flame-flicker 1.9s ease-in-out infinite;
}

.flame-inner {
  transform-origin: 32px 60px;
  animation: flame-flicker 1.4s ease-in-out 0.25s infinite;
}

@keyframes flame-flicker {
  0%,
  100% {
    transform: scale(1, 1) rotate(0deg);
  }
  35% {
    transform: scale(0.96, 1.06) rotate(-2deg);
  }
  70% {
    transform: scale(1.03, 0.97) rotate(2deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .flame-outer,
  .flame-inner {
    animation: none;
  }
}
</style>
