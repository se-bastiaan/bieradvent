<script setup lang="ts">
import { computed } from 'vue';
import { resolveMascotAssetUrl } from '@/services/brand';

export type MascotPose = 'standing' | 'toast' | 'tasting' | 'chilling' | 'thumbs-up' | 'advent-box';

const props = withDefaults(
  defineProps<{
    pose?: MascotPose;
    alt?: string;
  }>(),
  {
    pose: 'standing',
    alt: 'Adventbox Mascotte',
  },
);

const poseSrc = computed(() => resolveMascotAssetUrl(props.pose));
</script>

<template>
  <img
    :src="poseSrc"
    :alt="alt"
    class="select-none pointer-events-none object-contain inline-block shrink-0"
    draggable="false"
    aria-hidden="true"
    role="img"
  />
</template>

<style scoped></style>
