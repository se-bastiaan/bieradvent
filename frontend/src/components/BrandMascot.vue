<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { resolveMascotAssetUrl } from '@/services/brand';

export type MascotPose = 'standing' | 'toast' | 'tasting' | 'chilling' | 'thumbs-up' | 'advent-box';

const { t } = useI18n();

const props = withDefaults(
  defineProps<{
    pose?: MascotPose;
    alt?: string;
  }>(),
  {
    pose: 'standing',
    alt: '',
  },
);

const poseSrc = computed(() => resolveMascotAssetUrl(props.pose));
const resolvedAlt = computed(() => props.alt || t('common.mascotAlt'));
</script>

<template>
  <img
    :src="poseSrc"
    :alt="resolvedAlt"
    class="select-none pointer-events-none object-contain inline-block shrink-0"
    draggable="false"
    aria-hidden="true"
    role="img"
  />
</template>

<style scoped></style>
