<template>
  <div
    class="inline-flex items-center justify-center pointer-events-none select-none"
    aria-hidden="true"
  >
    <svg viewBox="0 0 72 68" class="w-14 h-14 sm:w-16 sm:h-16 overflow-visible">
      <g class="skull-wobble">
        <!-- Stylized Craft Skull -->
        <path
          d="M36 8 C20 8 10 19 10 33 C10 42 15 48 21 51 V57 C21 59 23 61 25 61 H47 C49 61 51 59 51 57 V51 C57 48 62 42 62 33 C62 19 52 8 36 8 Z"
          class="fill-stone-300/20 stroke-stone-300/80"
          stroke-width="2.2"
          stroke-linejoin="round"
        />
        <!-- Eyes -->
        <circle
          cx="26"
          cy="34"
          r="5"
          class="fill-neutral-950 stroke-stone-400/60"
          stroke-width="1.2"
        />
        <circle
          cx="46"
          cy="34"
          r="5"
          class="fill-neutral-950 stroke-stone-400/60"
          stroke-width="1.2"
        />
        <!-- Nose -->
        <path d="M36 40 L33 46 H39 Z" class="fill-neutral-950" />
        <!-- Teeth lines -->
        <line
          x1="29"
          y1="53"
          x2="29"
          y2="60"
          class="stroke-stone-400/70"
          stroke-width="1.8"
          stroke-linecap="round"
        />
        <line
          x1="36"
          y1="53"
          x2="36"
          y2="60"
          class="stroke-stone-400/70"
          stroke-width="1.8"
          stroke-linecap="round"
        />
        <line
          x1="43"
          y1="53"
          x2="43"
          y2="60"
          class="stroke-stone-400/70"
          stroke-width="1.8"
          stroke-linecap="round"
        />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.skull-wobble {
  transform-origin: 36px 56px;
  animation: gentle-shake 3.4s ease-in-out infinite;
}

@keyframes gentle-shake {
  0%,
  100% {
    transform: rotate(0deg);
  }
  25% {
    transform: rotate(-4deg);
  }
  75% {
    transform: rotate(4deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .skull-wobble {
    animation: none;
  }
}
</style>
