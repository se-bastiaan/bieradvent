<template>
  <div
    v-if="imageUrl"
    class="absolute inset-0 overflow-hidden pointer-events-none select-none z-0"
    aria-hidden="true"
  >
    <img
      :src="imageUrl"
      alt=""
      class="beer-photo-bleed w-full h-full object-cover blur-3xl scale-125 opacity-25 saturate-150"
    />
    <div class="photo-readability-veil absolute inset-0"></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Beer } from '@/types';
import { getBeerImageUrl } from '@/services/pocketbase';

const props = defineProps<{
  beer?: Beer | null;
}>();

const imageUrl = computed(() => (props.beer?.image ? getBeerImageUrl(props.beer, '300x0') : ''));
</script>

<style scoped>
.beer-photo-bleed {
  animation: photo-bleed-in 0.7s ease-out both;
}

.photo-readability-veil {
  background: radial-gradient(
    ellipse 85% 75% at 50% 45%,
    rgba(16, 12, 9, 0.52) 0%,
    rgba(12, 9, 7, 0.78) 100%
  );
}

@keyframes photo-bleed-in {
  from {
    opacity: 0;
    transform: scale(1.35);
  }
  to {
    opacity: 0.25;
    transform: scale(1.25);
  }
}

@media (prefers-reduced-motion: reduce) {
  .beer-photo-bleed {
    animation: none;
  }
}
</style>
