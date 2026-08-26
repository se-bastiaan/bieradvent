<template>
  <section
    class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-400 border-2 border-yellow-300 shadow-2xl p-6 sm:p-8 text-neutral-950"
  >
    <div class="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
      <div class="flex items-center gap-4 sm:gap-6 text-center sm:text-left">
        <div>
          <h2 class="text-2xl sm:text-3xl font-black text-neutral-950 tracking-tight">
            Jouw Advent Wrapped {{ wrappedYear }} staat klaar!
          </h2>
          <p class="text-xs sm:text-sm font-bold text-neutral-900/90 mt-1 max-w-xl">
            Ontdek jouw proefstatistieken, top 5 bieren, de publieksfavoriet en jouw unieke
            bierprofiel.
          </p>
        </div>
      </div>

      <router-link
        to="/wrapped"
        class="btn btn-neutral btn-md sm:btn-lg font-black text-amber-400 rounded-2xl shadow-2xl border-none hover:bg-black w-full md:w-auto transform hover:scale-[1.02] transition-all"
      >
        Bekijk jouw wrapped
        <SparklesIcon class="w-5 h-5 ml-1 text-amber-400" />
      </router-link>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useBeersStore } from '@/stores/beers';
import { getWrappedYear } from '@/services/wrapped';
import { SparklesIcon } from '@heroicons/vue/24/outline';

const beersStore = useBeersStore();

const wrappedYear = computed(() => getWrappedYear(beersStore.beers));
</script>
