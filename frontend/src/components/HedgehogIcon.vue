<script setup lang="ts">
import { computed } from 'vue';

export type MascotPose = 'standing' | 'toast' | 'tasting' | 'chilling' | 'thumbs-up' | 'advent-box';

const props = withDefaults(
  defineProps<{
    pose?: MascotPose;
    alt?: string;
  }>(),
  {
    pose: 'standing',
    alt: 'Egel Bier Mascotte',
  },
);

const poseSrc = computed(() => `/mascot/${props.pose}.svg`);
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
