<template>
  <section class="my-8 sm:my-10">
    <!-- Progress & Filter Header -->
    <div class="glass-panel p-5 sm:p-6 rounded-3xl mb-8 border border-amber-500/25 shadow-xl">
      <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <!-- Progress Info -->
        <div>
          <div class="flex items-center gap-2 mb-1">
            <SparklesIcon class="w-5 h-5 text-warning" />
            <h2 class="text-lg sm:text-xl font-black text-white">Jouw Advent Ontdekkingsreis</h2>
          </div>
          <p class="text-xs sm:text-sm text-stone-300 font-medium">
            <span class="text-warning font-bold">{{ unlockedBeersCount }}</span> van
            {{ totalBeersCount }} bieren ontgrendeld •
            <span class="text-warning font-bold">{{ reviewedCount }}</span> bieren door jou
            beoordeeld
          </p>
        </div>
      </div>
    </div>
    <!-- Doors Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
      <AdventDoorCard
        v-for="(beer, index) in beersStore.beers"
        :key="beer.id"
        :day="getBeerDay(beer, index)"
        :beer="beer"
      />
      <template v-if="beersStore.beers.length === 0">
        <AdventDoorCard v-for="(beer, index) in Array(24).fill(0)" :key="index" :day="index + 1" />
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import AdventDoorCard from './AdventDoorCard.vue';
import { SparklesIcon } from '@heroicons/vue/24/outline';
import type { Beer } from '@/types';
import { getBeerDayNumber } from '@/services/dates';

const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();

const totalBeersCount = computed(() => Math.max(24, beersStore.beers.length));

const unlockedBeersCount = computed(() => {
  return beersStore.beers.filter((b) => beersStore.isBeerUnlocked(b)).length;
});

const reviewedCount = computed(() => {
  return Object.keys(reviewsStore.userReviewsByBeer).length;
});

function getBeerDay(beer: Beer, index: number): number {
  if (beer?.unlock_date) {
    return getBeerDayNumber(beer.unlock_date, index + 1);
  }
  return index + 1;
}
</script>
