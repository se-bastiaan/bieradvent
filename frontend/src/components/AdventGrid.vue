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
      v-if="filteredBeers.length > 0"
      class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
    >
      <AdventDoorCard v-for="beer in filteredBeers" :key="beer.id" :beer="beer" />
    </div>

    <!-- Empty State -->
    <div
      v-else
      class="card bg-base-200 text-center py-16 px-4 rounded-3xl border border-dashed border-amber-500/30 shadow-xl"
    >
      <div class="card-body items-center">
        <div
          class="w-16 h-16 rounded-full bg-neutral text-warning mx-auto flex items-center justify-center mb-2 text-2xl border border-amber-500/20 shadow"
        >
          🔍
        </div>
        <h3 class="card-title text-base font-black text-white">Geen bieren gevonden</h3>
        <p class="text-xs sm:text-sm text-stone-300 max-w-md mx-auto mb-4 font-medium">
          Er zijn geen bieren die voldoen aan je huidige zoekopdracht of filter.
        </p>
        <button
          @click="resetFilters"
          class="btn btn-sm btn-outline border-warning/40 text-warning font-bold rounded-xl"
        >
          Reset filters
        </button>
      </div>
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

const activeFilter = ref<'all' | 'unlocked' | 'reviewed' | 'to-review'>('all');
const searchQuery = ref<string>('');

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

const filteredBeers = computed(() => {
  return beersStore.sortedBeers.filter((beer) => {
    const isUnlocked = beersStore.isBeerUnlocked(beer);
    const hasReviewed = reviewsStore.hasUserReviewed(beer.id);

    if (activeFilter.value === 'unlocked' && !isUnlocked) return false;
    if (activeFilter.value === 'reviewed' && !hasReviewed) return false;
    if (activeFilter.value === 'to-review' && (!isUnlocked || hasReviewed)) return false;

    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase().trim();
      const matchDay = beer.day.toString() === q || `dag ${beer.day}`.includes(q);
      if (matchDay) return true;

      if (isUnlocked) {
        return (
          beer.name.toLowerCase().includes(q) ||
          beer.brewery.toLowerCase().includes(q) ||
          beer.style.toLowerCase().includes(q)
        );
      }
      return false;
    }

    return true;
  });
});

function resetFilters() {
  activeFilter.value = 'all';
  searchQuery.value = '';
}
</script>
