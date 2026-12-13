<template>
  <div
    class="inline-flex items-center justify-center pointer-events-none select-none"
    aria-hidden="true"
  >
    <svg viewBox="0 0 110 80" class="w-24 h-18 sm:w-28 sm:h-20 overflow-visible">
      <!-- Golden Clink Sparkle -->
      <g class="clink-spark">
        <path
          d="M55 8 L57.5 15 L64.5 17.5 L57.5 20 L55 27 L52.5 20 L45.5 17.5 L52.5 15 Z"
          class="fill-yellow-300"
        />
        <circle cx="43" cy="11" r="1.8" class="fill-amber-300" />
        <circle cx="67" cy="11" r="1.8" class="fill-amber-300" />
      </g>

      <!-- Left Craft Beer Glass -->
      <g class="glass-left">
        <path
          d="M22 26 L44 26 L41 64 C41 67 38.5 69 35.5 69 L30.5 69 C27.5 69 25 67 25 64 Z"
          class="fill-amber-500/80 stroke-amber-200/80"
          stroke-width="2"
        />
        <path d="M21 26 C21 21 27 20 33 21 C39 20 45 21 45 26 Z" class="fill-amber-50/90" />
        <line
          x1="28"
          y1="34"
          x2="29"
          y2="58"
          class="stroke-yellow-200/50"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>

      <!-- Right Craft Beer Glass -->
      <g class="glass-right">
        <path
          d="M66 26 L88 26 L85 64 C85 67 82.5 69 79.5 69 L74.5 69 C71.5 69 69 67 69 64 Z"
          class="fill-amber-600/85 stroke-amber-200/80"
          stroke-width="2"
        />
        <path d="M65 26 C65 21 71 20 77 21 C83 20 89 21 89 26 Z" class="fill-amber-50/90" />
        <line
          x1="82"
          y1="34"
          x2="81"
          y2="58"
          class="stroke-yellow-200/50"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.glass-left {
  transform-origin: 36px 66px;
  animation: clink-left 0.9s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s both;
}

.glass-right {
  transform-origin: 74px 66px;
  animation: clink-right 0.9s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s both;
}

.clink-spark {
  transform-origin: 55px 17.5px;
  animation: spark-pop 0.8s ease-out 0.32s both;
}

@keyframes clink-left {
  0% {
    transform: translateX(-8px) rotate(-14deg);
  }
  45% {
    transform: translateX(7px) rotate(12deg);
  }
  100% {
    transform: translateX(4px) rotate(7deg);
  }
}

@keyframes clink-right {
  0% {
    transform: translateX(8px) rotate(14deg);
  }
  45% {
    transform: translateX(-7px) rotate(-12deg);
  }
  100% {
    transform: translateX(-4px) rotate(-7deg);
  }
}

@keyframes spark-pop {
  0% {
    opacity: 0;
    transform: scale(0.2) rotate(-20deg);
  }
  50% {
    opacity: 1;
    transform: scale(1.2) rotate(8deg);
  }
  100% {
    opacity: 0.9;
    transform: scale(1) rotate(0deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .glass-left {
    animation: none;
    transform: translateX(4px) rotate(7deg);
  }
  .glass-right {
    animation: none;
    transform: translateX(-4px) rotate(-7deg);
  }
  .clink-spark {
    animation: none;
    opacity: 0.9;
  }
}
</style>
