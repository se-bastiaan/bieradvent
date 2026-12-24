import { describe, it, expect } from 'vitest';
import { useWrappedAvailability } from '@/composables/useWrappedAvailability';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { brandConfig } from '@/services/brand';
import { mockBeers } from '../mocks/testData';

describe('useWrappedAvailability', () => {
  it('stays not ready when beers list is empty', () => {
    const beersStore = useBeersStore();
    beersStore.beers = [];

    const {
      totalBeers,
      unlockedCount,
      reviewedCount,
      isAdventFinished,
      hasCompletedAllReviews,
      isWrappedReady,
    } = useWrappedAvailability();

    expect(totalBeers.value).toBe(0);
    expect(unlockedCount.value).toBe(0);
    expect(reviewedCount.value).toBe(0);
    expect(isAdventFinished.value).toBe(false);
    expect(hasCompletedAllReviews.value).toBe(false);
    expect(isWrappedReady.value).toBe(false);
  });

  it('tracks partial doors and partial reviews accurately', () => {
    const beersStore = useBeersStore();
    const reviewsStore = useReviewsStore();
    beersStore.beers = mockBeers.map((b) => ({ ...b }));
    beersStore.setSimulatedDate('2026-12-10');

    for (const b of beersStore.beers.slice(0, 10)) {
      reviewsStore.userReviewsByBeer[b.id] = {
        id: `r_${b.id}`,
        beer: b.id,
        user: 'u1',
        userName: 'Jan',
        score: 8,
        created: '2026-12-10T10:00:00Z',
        updated: '2026-12-10T10:00:00Z',
      };
    }

    const {
      wrappedYear,
      unlockedCount,
      reviewedCount,
      isAdventFinished,
      hasCompletedAllReviews,
      isWrappedReady,
    } = useWrappedAvailability();

    expect(wrappedYear.value).toBe(2026);
    expect(unlockedCount.value).toBe(10);
    expect(reviewedCount.value).toBe(10);
    expect(isAdventFinished.value).toBe(false);
    expect(hasCompletedAllReviews.value).toBe(false);
    expect(isWrappedReady.value).toBe(false);
  });

  it('becomes ready once all doors are revealed and all beers are reviewed', () => {
    const beersStore = useBeersStore();
    const reviewsStore = useReviewsStore();
    beersStore.beers = mockBeers.map((b) => ({ ...b }));
    beersStore.setSimulatedDate('2026-12-24');

    const { isAdventFinished, hasCompletedAllReviews, isWrappedReady } = useWrappedAvailability();

    expect(isAdventFinished.value).toBe(true);
    expect(hasCompletedAllReviews.value).toBe(false);
    expect(isWrappedReady.value).toBe(false);

    for (const b of beersStore.beers) {
      reviewsStore.userReviewsByBeer[b.id] = {
        id: `r_${b.id}`,
        beer: b.id,
        user: 'u1',
        userName: 'Jan',
        score: 8,
        created: '2026-12-24T10:00:00Z',
        updated: '2026-12-24T10:00:00Z',
      };
    }

    expect(hasCompletedAllReviews.value).toBe(true);
    expect(isWrappedReady.value).toBe(true);
  });

  it('respects forceWrapped override without marking reviews as completed', () => {
    const beersStore = useBeersStore();
    beersStore.beers = mockBeers.map((b) => ({ ...b }));
    beersStore.setSimulatedDate('2026-12-05');
    beersStore.setForceWrapped(true);

    const { isAdventFinished, hasCompletedAllReviews, isWrappedReady } = useWrappedAvailability();

    expect(isAdventFinished.value).toBe(false);
    expect(hasCompletedAllReviews.value).toBe(false);
    expect(isWrappedReady.value).toBe(true);
  });

  it('stays not ready when wrapped is disabled in brandConfig', () => {
    brandConfig.wrapped = false;
    try {
      const beersStore = useBeersStore();
      const reviewsStore = useReviewsStore();
      beersStore.beers = mockBeers.map((b) => ({ ...b }));
      beersStore.setSimulatedDate('2026-12-24');
      for (const b of beersStore.beers) {
        reviewsStore.userReviewsByBeer[b.id] = {
          id: `r_${b.id}`,
          beer: b.id,
          user: 'u1',
          userName: 'Jan',
          score: 8,
          created: '2026-12-24T10:00:00Z',
          updated: '2026-12-24T10:00:00Z',
        };
      }

      const { hasCompletedAllReviews, isWrappedReady } = useWrappedAvailability();

      expect(hasCompletedAllReviews.value).toBe(true);
      expect(isWrappedReady.value).toBe(false);
    } finally {
      brandConfig.wrapped = true;
    }
  });
});
