<template>
  <div
    class="absolute inset-0 overflow-hidden pointer-events-none select-none z-0"
    aria-hidden="true"
  >
    <!-- Top-Left Hop Cone -->
    <svg
      viewBox="0 0 64 64"
      class="hop-float-a absolute top-10 -left-3 w-16 h-16 sm:w-20 sm:h-20 text-emerald-400/18"
      fill="currentColor"
    >
      <path
        d="M32 6 C24 14 16 24 18 38 C20 50 28 56 32 58 C36 56 44 50 46 38 C48 24 40 14 32 6 Z"
      />
      <path
        d="M20 26 C26 22 38 22 44 26 M19 36 C26 32 38 32 45 36 M23 46 C28 43 36 43 41 46"
        stroke="rgba(10,8,6,0.45)"
        stroke-width="2"
        fill="none"
      />
    </svg>

    <!-- Top-Right Barley Stalk -->
    <svg
      viewBox="0 0 64 96"
      class="hop-float-b absolute top-14 -right-2 w-14 h-20 sm:w-16 sm:h-24 text-amber-400/20"
      fill="currentColor"
    >
      <line x1="32" y1="10" x2="32" y2="88" stroke="currentColor" stroke-width="2.5" />
      <ellipse cx="24" cy="24" rx="5" ry="9" transform="rotate(-28 24 24)" />
      <ellipse cx="40" cy="24" rx="5" ry="9" transform="rotate(28 40 24)" />
      <ellipse cx="23" cy="40" rx="5.5" ry="10" transform="rotate(-30 23 40)" />
      <ellipse cx="41" cy="40" rx="5.5" ry="10" transform="rotate(30 41 40)" />
      <ellipse cx="24" cy="57" rx="5" ry="9" transform="rotate(-28 24 57)" />
      <ellipse cx="40" cy="57" rx="5" ry="9" transform="rotate(28 40 57)" />
    </svg>

    <!-- Bottom-Left Barley Stalk -->
    <svg
      viewBox="0 0 64 96"
      class="hop-float-b absolute bottom-12 left-2 w-12 h-18 sm:w-14 sm:h-20 text-amber-300/15"
      fill="currentColor"
    >
      <line x1="32" y1="12" x2="32" y2="86" stroke="currentColor" stroke-width="2.5" />
      <ellipse cx="24" cy="28" rx="5" ry="9" transform="rotate(-28 24 28)" />
      <ellipse cx="40" cy="28" rx="5" ry="9" transform="rotate(28 40 28)" />
      <ellipse cx="24" cy="46" rx="5" ry="9" transform="rotate(-28 24 46)" />
      <ellipse cx="40" cy="46" rx="5" ry="9" transform="rotate(28 40 46)" />
    </svg>

    <!-- Bottom-Right Hop Cone -->
    <svg
      viewBox="0 0 64 64"
      class="hop-float-a absolute bottom-10 -right-2 w-16 h-16 sm:w-20 sm:h-20 text-emerald-300/15"
      fill="currentColor"
    >
      <path
        d="M32 6 C24 14 16 24 18 38 C20 50 28 56 32 58 C36 56 44 50 46 38 C48 24 40 14 32 6 Z"
      />
      <path
        d="M20 26 C26 22 38 22 44 26 M19 36 C26 32 38 32 45 36"
        stroke="rgba(10,8,6,0.45)"
        stroke-width="2"
        fill="none"
      />
    </svg>
  </div>
</template>

<style scoped>
.hop-float-a {
  animation: drift-a 8s ease-in-out infinite;
  will-change: transform;
}

.hop-float-b {
  animation: drift-b 9.5s ease-in-out infinite;
  will-change: transform;
}

@keyframes drift-a {
  0%,
  100% {
    transform: translate3d(0, 0, 0) rotate(-10deg);
  }
  50% {
    transform: translate3d(6px, -12px, 0) rotate(-2deg);
  }
}

@keyframes drift-b {
  0%,
  100% {
    transform: translate3d(0, 0, 0) rotate(12deg);
  }
  50% {
    transform: translate3d(-6px, 10px, 0) rotate(20deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hop-float-a,
  .hop-float-b {
    animation: none;
  }
}
</style>
