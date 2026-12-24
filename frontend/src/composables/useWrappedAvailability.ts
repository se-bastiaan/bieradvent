import { computed } from 'vue';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { getWrappedYear } from '@/services/dates';
import { brandConfig } from '@/services/brand';

export function useWrappedAvailability() {
  const beersStore = useBeersStore();
  const reviewsStore = useReviewsStore();

  const wrappedYear = computed(() => getWrappedYear(beersStore.beers));
  const totalBeers = computed(() => beersStore.beers.length);

  const unlockedCount = computed(
    () => beersStore.beers.filter((b) => beersStore.isBeerRevealed(b)).length,
  );

  const reviewedCount = computed(
    () => beersStore.beers.filter((b) => reviewsStore.hasUserReviewed(b.id)).length,
  );

  const isAdventFinished = computed(
    () => totalBeers.value > 0 && unlockedCount.value === totalBeers.value,
  );

  const hasCompletedAllReviews = computed(
    () => isAdventFinished.value && reviewedCount.value === totalBeers.value,
  );

  const isWrappedReady = computed(
    () => brandConfig.wrapped && (beersStore.forceWrapped || hasCompletedAllReviews.value),
  );

  return {
    wrappedYear,
    totalBeers,
    unlockedCount,
    reviewedCount,
    isAdventFinished,
    hasCompletedAllReviews,
    isWrappedReady,
  };
}
