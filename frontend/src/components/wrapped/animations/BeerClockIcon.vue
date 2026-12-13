<template>
  <div
    class="inline-flex items-center justify-center pointer-events-none select-none"
    aria-hidden="true"
  >
    <svg viewBox="0 0 120 120" class="w-24 h-24 sm:w-28 sm:h-28 overflow-visible drop-shadow-xl">
      <!-- Outer Warm Metallic Bezel -->
      <circle
        cx="60"
        cy="60"
        r="54"
        class="fill-base-200/95 stroke-amber-400/70"
        stroke-width="3"
      />
      <circle
        cx="60"
        cy="60"
        r="47"
        fill="none"
        stroke="rgba(251, 191, 36, 0.2)"
        stroke-width="1.2"
      />

      <!-- 12 Real Analog Clock Ticks -->
      <line
        v-for="tick in ticks"
        :key="tick.index"
        :x1="tick.x1"
        :y1="tick.y1"
        :x2="tick.x2"
        :y2="tick.y2"
        :stroke="tick.major ? 'rgba(251, 191, 36, 0.9)' : 'rgba(255, 255, 255, 0.32)'"
        :stroke-width="tick.major ? 2.6 : 1.4"
        stroke-linecap="round"
      />

      <!-- Hour Hand -->
      <line
        x1="60"
        y1="60"
        x2="60"
        y2="34"
        class="clock-hand-hour stroke-white"
        stroke-width="4"
        stroke-linecap="round"
        :style="{ '--target-angle': `${hourAngle}deg` }"
      />

      <!-- Minute Hand -->
      <line
        x1="60"
        y1="60"
        x2="60"
        y2="22"
        class="clock-hand-minute stroke-amber-400"
        stroke-width="2.6"
        stroke-linecap="round"
        :style="{ '--target-angle': `${minuteAngle}deg` }"
      />

      <!-- Center Cap -->
      <circle
        cx="60"
        cy="60"
        r="4.5"
        class="fill-amber-300 stroke-neutral-950"
        stroke-width="1.5"
      />
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  hour: number;
  minute: number;
}>();

const ticks = Array.from({ length: 12 }, (_, index) => {
  const angle = (index * 30 - 90) * (Math.PI / 180);
  const major = index % 3 === 0;
  const rInner = major ? 37 : 40;
  const rOuter = 45;
  return {
    index,
    major,
    x1: 60 + Math.cos(angle) * rInner,
    y1: 60 + Math.sin(angle) * rInner,
    x2: 60 + Math.cos(angle) * rOuter,
    y2: 60 + Math.sin(angle) * rOuter,
  };
});

const hourAngle = computed(() => ((props.hour % 12) + props.minute / 60) * 30);
const minuteAngle = computed(() => props.minute * 6);
</script>

<style scoped>
.clock-hand-hour,
.clock-hand-minute {
  transform-origin: 60px 60px;
}

.clock-hand-hour {
  animation: hand-sweep 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.1s both;
}

.clock-hand-minute {
  animation: hand-sweep 1.05s cubic-bezier(0.22, 1, 0.36, 1) 0.15s both;
}

@keyframes hand-sweep {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(var(--target-angle, 0deg));
  }
}

@media (prefers-reduced-motion: reduce) {
  .clock-hand-hour,
  .clock-hand-minute {
    animation: none;
    transform: rotate(var(--target-angle, 0deg));
  }
}
</style>
