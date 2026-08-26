<template>
  <div class="space-y-8 sm:space-y-12">
    <!-- Hero Banner -->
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
          Exclusieve Adventskalender {{ wrappedYear }}
        </div>

        <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight mb-3">
          De
          <span
            class="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500"
            >Egel Bier</span
          >
          Adventbox
        </h1>

        <p class="text-sm sm:text-base text-neutral-content/85 leading-relaxed max-w-2xl mb-6">
          24 dagen aftellen naar Kerstmis met handgekozen speciaalbieren
        </p>
      </div>
    </section>

    <WrappedHero v-if="isWrappedReady" />
    <TodayBeerHero v-if="!isAdventFinished || beersStore.isSimulationActive" />
    <AdventGrid v-if="hasAdventStarted" />
    <AdventCountdown v-else />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { getWrappedYear } from '@/services/wrapped';
import TodayBeerHero from '@/components/TodayBeerHero.vue';
import AdventGrid from '@/components/AdventGrid.vue';
import { SparklesIcon } from '@heroicons/vue/24/outline';
import WrappedHero from '@/components/WrappedHero.vue';
import AdventCountdown from '@/components/AdventCountdown.vue';

const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();

const wrappedYear = computed(() => getWrappedYear(beersStore.beers));

const unlockedCount = computed(
  () => beersStore.beers.filter((b) => beersStore.isBeerUnlocked(b)).length,
);

const hasAdventStarted = computed(() => {
  return unlockedCount.value > 0;
});

const isAdventFinished = computed(() => {
  return unlockedCount.value >= beersStore.beers.length;
});

const isWrappedReady = computed(() => {
  return (
    isAdventFinished.value &&
    beersStore.beers.every((beer) => reviewsStore.hasUserReviewed(beer.id))
  );
});

onMounted(async () => {
  if (beersStore.beers.length === 0) {
    await beersStore.fetchBeers();
  }
  await reviewsStore.fetchAllReviews();
});
</script>
