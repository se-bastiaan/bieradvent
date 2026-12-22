<template>
  <section
    class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral via-base-100 to-amber-950/60 border border-amber-500/20 shadow-2xl p-6 sm:p-10"
  >
    <div
      class="absolute -top-24 -right-24 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none"
    ></div>
    <div
      class="absolute -bottom-24 -left-24 w-96 h-96 bg-amber-700/15 rounded-full blur-3xl pointer-events-none"
    ></div>

    <div class="relative z-10 max-w-4xl">
      <div
        class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold mb-3 tracking-wide uppercase"
      >
        <SparklesIcon class="w-4 h-4 text-amber-400" />
        {{ t('banner.badge', { year }) }}
      </div>

      <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight mb-3">
        {{ t('banner.articlePrefix') }}
        <span
          class="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500"
          >{{ brandConfig.shortName }}</span
        >
        <template v-if="!brandConfig.shortName.toLowerCase().includes('advent')">
          {{ ' ' + t('banner.adventboxSuffix') }}</template
        >
      </h1>

      <p class="text-sm sm:text-base text-neutral-content/85 leading-relaxed max-w-2xl mb-6">
        {{ brandConfig.bannerSubtitle || t('banner.subtitle') }}
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { SparklesIcon } from '@heroicons/vue/24/outline';
import { brandConfig } from '@/services/brand';

const { t } = useI18n();

defineProps<{
  year: number;
}>();
</script>
