<template>
  <div
    class="inline-flex items-center justify-center pointer-events-none select-none"
    aria-hidden="true"
  >
    <svg viewBox="0 0 88 76" class="w-16 h-14 sm:w-20 sm:h-16 overflow-visible">
      <!-- Fizz Spray Burst -->
      <g class="fizz-burst">
        <circle cx="44" cy="14" r="2.2" class="fill-yellow-200" />
        <circle cx="32" cy="18" r="1.8" class="fill-amber-300" />
        <circle cx="56" cy="18" r="1.8" class="fill-amber-300" />
        <circle cx="24" cy="28" r="1.5" class="fill-amber-200" />
        <circle cx="64" cy="28" r="1.5" class="fill-amber-200" />
        <path
          d="M44 26 L44 17 M36 28 L31 20 M52 28 L57 20"
          class="stroke-amber-300"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>

      <!-- Bottle Neck -->
      <path
        d="M35 42 L53 42 L56 68 C56 70 54 72 52 72 L36 72 C34 72 32 70 32 68 Z"
        class="fill-amber-900/80 stroke-amber-400/70"
        stroke-width="2"
      />
      <rect
        x="33"
        y="38"
        width="22"
        height="5"
        rx="2.5"
        class="fill-amber-500/40 stroke-amber-400/80"
        stroke-width="1.5"
      />

      <!-- Popping Crown Cap -->
      <g class="crown-cap">
        <path
          d="M31 35 L33 28 C33 26.5 34.5 25.5 36 25.5 L52 25.5 C53.5 25.5 55 26.5 55 28 L57 35 Z"
          class="fill-amber-400 stroke-yellow-200"
          stroke-width="1.5"
        />
        <path
          d="M32 35 L35 37 L38 35 L41 37 L44 35 L47 37 L50 35 L53 37 L56 35"
          class="stroke-amber-700"
          stroke-width="1.8"
          fill="none"
          stroke-linejoin="round"
        />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.crown-cap {
  transform-origin: 54px 35px;
  animation: cap-pop 0.75s cubic-bezier(0.34, 1.56, 0.64, 1) 0.15s both;
}

.fizz-burst {
  transform-origin: 44px 32px;
  animation: fizz-spray 0.85s ease-out 0.25s both;
}

@keyframes cap-pop {
  0% {
    transform: translate(0, 2px) rotate(0deg);
  }
  55% {
    transform: translate(8px, -14px) rotate(26deg);
  }
  100% {
    transform: translate(6px, -11px) rotate(20deg);
  }
}

@keyframes fizz-spray {
  0% {
    opacity: 0;
    transform: scale(0.3) translateY(8px);
  }
  45% {
    opacity: 1;
    transform: scale(1.08) translateY(-4px);
  }
  100% {
    opacity: 0.75;
    transform: scale(1) translateY(-6px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .crown-cap {
    animation: none;
    transform: translate(6px, -11px) rotate(20deg);
  }
  .fizz-burst {
    animation: none;
    opacity: 0.75;
  }
}
</style>
