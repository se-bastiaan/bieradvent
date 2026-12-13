<template>
  <div
    class="absolute inset-0 overflow-hidden pointer-events-none select-none z-0"
    aria-hidden="true"
  >
    <span
      v-for="bubble in visibleBubbles"
      :key="bubble.id"
      class="beer-bubble absolute rounded-full"
      :class="toneClass"
      :style="{
        left: `${bubble.left}%`,
        width: `${bubble.size}px`,
        height: `${bubble.size}px`,
        animationDuration: `${bubble.duration}s`,
        animationDelay: `${bubble.delay}s`,
        '--bubble-sway': `${bubble.sway}px`,
      }"
    ></span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface BubbleSpec {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  sway: number;
}

const props = withDefaults(
  defineProps<{
    intensity?: 'calm' | 'lively';
    tone?: 'amber' | 'emerald' | 'rose' | 'indigo';
  }>(),
  {
    intensity: 'calm',
    tone: 'amber',
  },
);

// Deterministic bubble field (no Math.random SSR/hydration or test jitter)
const ALL_BUBBLES: BubbleSpec[] = [
  { id: 1, left: 8, size: 4, duration: 6.4, delay: -1.2, sway: 6 },
  { id: 2, left: 16, size: 6, duration: 7.8, delay: -4.1, sway: -8 },
  { id: 3, left: 24, size: 3, duration: 5.5, delay: -2.7, sway: 5 },
  { id: 4, left: 32, size: 7, duration: 8.2, delay: -5.4, sway: -6 },
  { id: 5, left: 41, size: 4, duration: 6.1, delay: -0.8, sway: 7 },
  { id: 6, left: 52, size: 5, duration: 7.1, delay: -3.5, sway: -7 },
  { id: 7, left: 61, size: 3, duration: 5.9, delay: -4.9, sway: 4 },
  { id: 8, left: 70, size: 6, duration: 7.4, delay: -2.1, sway: -5 },
  { id: 9, left: 79, size: 4, duration: 6.6, delay: -5.8, sway: 6 },
  { id: 10, left: 88, size: 5, duration: 7.0, delay: -1.6, sway: -6 },
  { id: 11, left: 12, size: 5, duration: 5.2, delay: -3.1, sway: 8 },
  { id: 12, left: 28, size: 4, duration: 4.8, delay: -1.9, sway: -5 },
  { id: 13, left: 46, size: 6, duration: 5.7, delay: -4.4, sway: 6 },
  { id: 14, left: 66, size: 5, duration: 5.1, delay: -0.5, sway: -7 },
  { id: 15, left: 83, size: 7, duration: 6.0, delay: -3.8, sway: 5 },
  { id: 16, left: 93, size: 4, duration: 5.4, delay: -2.4, sway: -4 },
];

const visibleBubbles = computed(() =>
  props.intensity === 'lively' ? ALL_BUBBLES : ALL_BUBBLES.slice(0, 10),
);

const toneClass = computed(() => {
  if (props.tone === 'emerald') return 'bg-emerald-300/30 border border-emerald-200/35';
  if (props.tone === 'rose') return 'bg-rose-300/25 border border-rose-200/30';
  if (props.tone === 'indigo') return 'bg-indigo-300/25 border border-amber-200/30';
  return 'bg-amber-300/30 border border-yellow-200/40';
});
</script>

<style scoped>
.beer-bubble {
  bottom: -14px;
  animation-name: beer-bubble-rise;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  will-change: transform, opacity;
}

@keyframes beer-bubble-rise {
  0% {
    transform: translate3d(0, 0, 0) scale(0.75);
    opacity: 0;
  }
  15% {
    opacity: 0.75;
  }
  50% {
    transform: translate3d(var(--bubble-sway, 6px), -260px, 0) scale(1);
    opacity: 0.55;
  }
  85% {
    opacity: 0.25;
  }
  100% {
    transform: translate3d(calc(var(--bubble-sway, 6px) * -0.6), -540px, 0) scale(1.15);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .beer-bubble {
    animation: none;
    display: none;
  }
}
</style>
