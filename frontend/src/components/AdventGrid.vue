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
            <span class="text-warning font-bold">{{ unlockedBeersCount }}</span> van 24 bieren
            ontgrendeld • <span class="text-warning font-bold">{{ reviewedCount }}</span> bieren
            door jou beoordeeld
          </p>
        </div>
      </div>
    </div>
    <!-- 24 Doors Grid -->
    <div
      v-if="beersStore.beers.length > 0"
      class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
    >
      <AdventDoorCard
        v-for="(beer, index) in beersStore.beers"
        :key="beer.id"
        :day="index + 1"
        :beer="beer"
      />
    </div>

    <!-- Empty State -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
      <AdventDoorCard v-for="(beer, index) in Array(24).fill(0)" :day="index + 1" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import AdventDoorCard from './AdventDoorCard.vue';
import { SparklesIcon, MagnifyingGlassIcon, XMarkIcon } from '@heroicons/vue/24/outline';

const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();

const unlockedBeersCount = computed(() => {
  return beersStore.beers.filter((b) => beersStore.isBeerUnlocked(b)).length;
});

const reviewedCount = computed(() => {
  return Object.keys(reviewsStore.userReviewsByBeer).length;
});

const toReviewCount = computed(() => {
  return beersStore.beers.filter(
    (b) => beersStore.isBeerUnlocked(b) && !reviewsStore.hasUserReviewed(b.id),
  ).length;
});

const filterTabs = computed(() => [
  { id: 'all' as const, label: 'Alle 24 Dagen', count: beersStore.beers.length },
  { id: 'unlocked' as const, label: 'Ontgrendeld', count: unlockedBeersCount.value },
  { id: 'reviewed' as const, label: 'Mijn Reviews', count: reviewedCount.value },
  { id: 'to-review' as const, label: 'Nog te Proeven', count: toReviewCount.value },
]);
</script>
