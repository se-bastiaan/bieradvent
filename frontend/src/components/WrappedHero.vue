<template>
  <section
    class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-400 border-2 border-yellow-300 shadow-2xl p-6 sm:p-8 text-neutral-950"
  >
    <div class="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
      <div class="flex items-center gap-4 sm:gap-6 text-center sm:text-left">
        <div>
          <h2 class="text-2xl sm:text-3xl font-black text-neutral-950 tracking-tight">
            {{ t('wrappedHero.title', { year: wrappedYear }) }}
          </h2>
          <p class="text-xs sm:text-sm font-bold text-neutral-900/90 mt-1 max-w-xl">
            {{ t('wrappedHero.subtitle') }}
          </p>
        </div>
      </div>

      <router-link
        to="/wrapped"
        class="btn btn-neutral btn-md sm:btn-lg font-black text-amber-400 rounded-2xl shadow-2xl border-none hover:bg-black w-full md:w-auto transform hover:scale-[1.02] transition-all"
      >
        {{ t('wrappedHero.cta') }}
        <SparklesIcon class="w-5 h-5 ml-1 text-amber-400" />
      </router-link>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useBeersStore } from '@/stores/beers';
import { getWrappedYear } from '@/services/dates';
import { SparklesIcon } from '@heroicons/vue/24/outline';

const { t } = useI18n();
const beersStore = useBeersStore();

const wrappedYear = computed(() => getWrappedYear(beersStore.beers));
</script>
