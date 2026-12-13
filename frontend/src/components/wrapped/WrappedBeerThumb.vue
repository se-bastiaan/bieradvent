<template>
  <div
    class="relative overflow-hidden bg-base-300 border border-amber-500/30 shrink-0 shadow-md flex items-center justify-center"
    :class="sizeClasses"
  >
    <img
      v-if="imageUrl"
      :src="imageUrl"
      :alt="beer.name"
      class="w-full h-full object-cover object-[50%_65%]"
      :style="imageStyle"
      loading="lazy"
    />
    <span v-else class="text-xl" aria-hidden="true">🍺</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Beer } from '@/types';
import { getBeerImageUrl } from '@/services/pocketbase';
import { getBeerImageStyle } from '@/services/imageFocus';

const props = withDefaults(
  defineProps<{
    beer: Beer;
    size?: 'sm' | 'md' | 'lg';
  }>(),
  {
    size: 'sm',
  },
);

const imageUrl = computed(() => (props.beer.image ? getBeerImageUrl(props.beer, '300x0') : ''));
const imageStyle = computed(() => getBeerImageStyle(props.beer.image_focus));

const sizeClasses = computed(() => {
  if (props.size === 'lg') return 'w-24 h-24 sm:w-28 sm:h-28 rounded-2xl';
  if (props.size === 'md') return 'w-14 h-14 sm:w-16 sm:h-16 rounded-2xl';
  return 'w-11 h-11 sm:w-12 sm:h-12 rounded-xl';
});
</script>
