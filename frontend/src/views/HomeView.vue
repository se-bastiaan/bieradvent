<template>
  <div class="space-y-8 sm:space-y-12">
    <!-- Hero Banner -->
    <section class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral via-base-100 to-amber-950/60 border border-amber-500/20 shadow-2xl p-6 sm:p-10">
      <div class="absolute -top-24 -right-24 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none"></div>
      <div class="absolute -bottom-24 -left-24 w-96 h-96 bg-amber-700/15 rounded-full blur-3xl pointer-events-none"></div>

      <div class="relative z-10 max-w-4xl">
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold mb-3 tracking-wide uppercase">
          <SparklesIcon class="w-4 h-4 text-amber-400" />
          Exclusieve Adventskalender 2026
        </div>

        <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight mb-3">
          De <span class="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500">Egel Bier</span> Adventbox
        </h1>

        <p class="text-sm sm:text-base text-neutral-content/85 leading-relaxed max-w-2xl mb-6">
          24 dagen aftellen naar Kerstmis met speciaalbieren gecureerd door bierista <strong>Chris Jager</strong>. Proef blind, geef jouw cijfer en ontdek de meningen van de community!
        </p>

        <!-- Curator Callout Card -->
        <div class="flex items-center gap-3.5 bg-neutral/85 p-3.5 sm:p-4 rounded-2xl border border-amber-500/20 backdrop-blur-sm max-w-lg">
          <div class="w-11 h-11 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center font-black text-neutral-950 text-base flex-shrink-0 shadow-md">
            CJ
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="font-bold text-xs sm:text-sm text-amber-200">Chris Jager</span>
              <span class="badge badge-warning badge-xs font-bold text-neutral-950">Bierista</span>
            </div>
            <p class="text-[11px] sm:text-xs text-neutral-content/80 italic mt-0.5">
              "Proef met aandacht en beoordeel eerst blind voor je de community score ziet!"
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Front and Center: Bier van Vandaag -->
    <TodayBeerHero />

    <!-- 24-Door Advent Grid -->
    <AdventGrid />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import TodayBeerHero from '@/components/TodayBeerHero.vue';
import AdventGrid from '@/components/AdventGrid.vue';
import { SparklesIcon } from '@heroicons/vue/24/outline';

const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();

onMounted(async () => {
  if (beersStore.beers.length === 0) {
    await beersStore.fetchBeers();
  }
  await reviewsStore.fetchAllReviews();
});
</script>
