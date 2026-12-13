<template>
  <span>{{ formattedValue }}{{ suffix }}</span>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { formatScore } from '@/services/wrapped';

const props = withDefaults(
  defineProps<{
    value: number;
    decimals?: number;
    duration?: number;
    suffix?: string;
  }>(),
  {
    decimals: 0,
    duration: 750,
    suffix: '',
  },
);

const displayValue = ref(props.value);
let frameId: number | null = null;

function shouldSkipAnimation(): boolean {
  if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
    return true;
  }
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }
  return false;
}

function stopAnimation() {
  if (frameId !== null && typeof window !== 'undefined') {
    window.cancelAnimationFrame(frameId);
    frameId = null;
  }
}

function startCountUp(target: number) {
  stopAnimation();
  if (shouldSkipAnimation() || !Number.isFinite(target) || target <= 0) {
    displayValue.value = target;
    return;
  }

  const startTime = performance.now();
  displayValue.value = 0;

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / props.duration);
    // Cubic ease-out
    const eased = 1 - Math.pow(1 - progress, 3);
    displayValue.value = target * eased;

    if (progress < 1) {
      frameId = window.requestAnimationFrame(step);
    } else {
      displayValue.value = target;
      frameId = null;
    }
  };

  frameId = window.requestAnimationFrame(step);
}

const formattedValue = computed(() => {
  if (props.decimals > 0) {
    return formatScore(displayValue.value, props.decimals);
  }
  return String(Math.round(displayValue.value));
});

watch(
  () => props.value,
  (next) => {
    startCountUp(next);
  },
);

onMounted(() => {
  startCountUp(props.value);
});

onUnmounted(() => {
  stopAnimation();
});
</script>
