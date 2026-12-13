<template>
  <span
    class="inline-flex items-center justify-center pointer-events-none select-none align-middle"
    aria-hidden="true"
  >
    <svg viewBox="0 0 36 28" class="w-4 h-3.5 sm:w-5 sm:h-4 overflow-visible">
      <g class="crown-bob">
        <path
          d="M4 22 L2 8 L11 14 L18 4 L25 14 L34 8 L32 22 Z"
          class="fill-amber-400 stroke-yellow-200"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
        <rect x="4" y="22" width="28" height="3.5" rx="1.5" class="fill-amber-500" />
        <circle cx="18" cy="3.5" r="2" class="fill-yellow-200" />
        <circle cx="2.5" cy="7.5" r="1.6" class="fill-yellow-200" />
        <circle cx="33.5" cy="7.5" r="1.6" class="fill-yellow-200" />
      </g>
    </svg>
  </span>
</template>

<style scoped>
.crown-bob {
  transform-origin: 18px 22px;
  animation: crown-float 2.8s ease-in-out infinite;
}

@keyframes crown-float {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-2px) rotate(-3deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .crown-bob {
    animation: none;
  }
}
</style>
