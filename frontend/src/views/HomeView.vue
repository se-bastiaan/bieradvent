<template>
  <div class="space-y-8 sm:space-y-12">
    <!-- Hero Banner -->
    <TitleBanner v-if="hasAdventStarted" :year="wrappedYear" />
    <WrappedHero v-if="isWrappedReady" />
    <TodayBeerHero
      v-if="(!isAdventFinished && hasAdventStarted) || beersStore.isSimulationActive"
    />
    <AdventGrid v-if="hasAdventStarted" />
    <AdventCountdown v-else-if="!beersStore.loading" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { getWrappedYear } from '@/services/wrapped';
import TodayBeerHero from '@/components/TodayBeerHero.vue';
import AdventGrid from '@/components/AdventGrid.vue';
import WrappedHero from '@/components/WrappedHero.vue';
import AdventCountdown from '@/components/AdventCountdown.vue';
import TitleBanner from '@/components/TitleBanner.vue';

const authStore = useAuthStore();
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
  if (beersStore.beers.length === 0) return false;
  const allUnlocked = beersStore.beers.every((b) => beersStore.isBeerUnlocked(b));
  if (!allUnlocked) return false;
  const lastBeer = beersStore.beers[beersStore.beers.length - 1];
  if (!lastBeer || !lastBeer.unlock_date) return false;
  return beersStore.isBeerUnlocked(lastBeer);
});

const isWrappedReady = computed(() => {
  if (beersStore.forceWrapped) return true;
  return (
    beersStore.beers.length > 0 &&
    isAdventFinished.value &&
    beersStore.beers.every((beer) => reviewsStore.hasUserReviewed(beer.id))
  );
});

onMounted(async () => {
  if (beersStore.beers.length === 0) {
    await beersStore.fetchBeers();
  }
  if (authStore.isAuthenticated) {
    await reviewsStore.fetchUserReviews();
  }
});
</script>
