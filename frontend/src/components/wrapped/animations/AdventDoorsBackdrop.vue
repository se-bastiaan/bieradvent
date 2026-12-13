<template>
  <div
    class="absolute inset-0 overflow-hidden pointer-events-none select-none z-0"
    aria-hidden="true"
  >
    <div
      v-for="door in doors"
      :key="door.day"
      class="advent-mini-frame absolute w-10 h-12 sm:w-12 sm:h-14 rounded-lg border border-amber-400/20 bg-amber-400/15"
      :style="{
        top: door.top,
        left: door.left,
        right: door.right,
        bottom: door.bottom,
      }"
    >
      <div
        class="advent-mini-flap absolute inset-0 rounded-lg bg-base-200/80 border border-amber-500/30 flex items-center justify-center text-[10px] font-black text-amber-300/70"
        :style="{ animationDelay: `${door.delay}s` }"
      >
        {{ door.day }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface MiniDoor {
  day: number;
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  delay: number;
}

const doors: MiniDoor[] = [
  { day: 1, top: '12%', left: '5%', delay: 0.2 },
  { day: 6, top: '14%', right: '5%', delay: 0.6 },
  { day: 12, bottom: '18%', left: '6%', delay: 1.0 },
  { day: 18, bottom: '16%', right: '6%', delay: 1.4 },
  { day: 24, top: '44%', right: '3%', delay: 1.8 },
];
</script>

<style scoped>
.advent-mini-frame {
  perspective: 420px;
  opacity: 0.5;
  box-shadow: inset 0 0 14px rgba(251, 191, 36, 0.3);
}

.advent-mini-flap {
  transform-origin: left center;
  animation: mini-door-swing 4.8s ease-in-out infinite;
  will-change: transform;
}

@keyframes mini-door-swing {
  0%,
  15% {
    transform: rotateY(0deg);
  }
  45%,
  70% {
    transform: rotateY(-102deg);
  }
  100% {
    transform: rotateY(0deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .advent-mini-flap {
    animation: none;
    transform: rotateY(-45deg);
  }
}
</style>
