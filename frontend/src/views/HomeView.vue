<template>
  <div class="space-y-8 sm:space-y-12">
    <!-- Loading Skeleton -->
    <div
      v-if="beersStore.loading && beersStore.beers.length === 0"
      class="space-y-8 animate-pulse"
      aria-busy="true"
      aria-label="Adventbox wordt geladen"
    >
      <div class="h-44 sm:h-52 rounded-3xl bg-base-200 border border-amber-500/15"></div>
      <div class="h-64 sm:h-72 rounded-3xl bg-base-200 border border-amber-500/15"></div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          v-for="n in 8"
          :key="n"
          class="h-32 sm:h-56 rounded-2xl bg-base-200 border border-amber-500/10"
        ></div>
      </div>
    </div>

    <!-- Error State with Retry -->
    <div
      v-else-if="beersStore.error && beersStore.beers.length === 0"
      class="glass-panel rounded-3xl p-8 sm:p-10 text-center max-w-lg mx-auto space-y-4"
      role="alert"
    >
      <p class="text-lg font-black text-white">Kon de Adventbox niet laden</p>
      <p class="text-sm text-base-content/75">{{ beersStore.error }}</p>
      <button
        type="button"
        class="btn btn-primary rounded-xl font-black text-neutral-950"
        @click="retryLoad"
      >
        Opnieuw proberen
      </button>
    </div>

    <!-- Loaded Content -->
    <template v-else>
      <TitleBanner v-if="hasAdventStarted" :year="wrappedYear" />
      <WrappedHero v-if="isWrappedReady" />
      <TodayBeerHero
        v-if="(!isAdventFinished && hasAdventStarted) || beersStore.isSimulationActive"
      />
      <AdventGrid v-if="hasAdventStarted" />
      <AdventCountdown v-else />
    </template>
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

async function retryLoad() {
  await beersStore.fetchBeers();
  if (authStore.isAuthenticated) {
    await reviewsStore.fetchUserReviews();
  }
}

onMounted(async () => {
  if (beersStore.beers.length === 0) {
    await beersStore.fetchBeers();
  }
  if (authStore.isAuthenticated && Object.keys(reviewsStore.userReviewsByBeer).length === 0) {
    await reviewsStore.fetchUserReviews();
  }
});
</script>
