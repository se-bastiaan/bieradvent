import { defineStore } from 'pinia';
import { ref } from 'vue';
import { pb } from '@/services/pocketbase';
import { useAuthStore } from './auth';
import type { Review, ReviewerPreview, BeerStats } from '@/types';

export const useReviewsStore = defineStore('reviews', () => {
  const authStore = useAuthStore();

  // Mapping of beerId -> List of reviews
  const reviewsByBeer = ref<Record<string, Review[]>>({});

  // Mapping of beerId -> Score-free reviewer previews (shown while blind review is locked)
  const reviewersByBeer = ref<Record<string, ReviewerPreview[]>>({});

  // Mapping of beerId -> Current User's own review
  const userReviewsByBeer = ref<Record<string, Review>>({});

  const loading = ref<boolean>(false);
  const submitting = ref<boolean>(false);
  const error = ref<string | null>(null);
  const beerReviewsError = ref<string | null>(null);

  let inFlightUserReviews: Promise<void> | null = null;
  let inFlightAllReviews: Promise<void> | null = null;

  function buildFilter(expr: string, params: Record<string, unknown>, fallback: string): string {
    return typeof pb.filter === 'function' ? pb.filter(expr, params) : fallback;
  }

  // Checks if current user has already submitted a review for this beer
  function hasUserReviewed(beerId: string | undefined): boolean {
    if (!beerId) return false;
    return !!userReviewsByBeer.value[beerId];
  }

  // Determines if scores and community reviews may be revealed
  // Scores are ONLY visible if the user has entered their own review, or if the user is an admin!
  function isScoreUnlocked(beerId: string): boolean {
    if (!beerId) return false;
    if (authStore.isAdmin) return true;
    return hasUserReviewed(beerId);
  }

  // Returns user's own review for a beer
  function getUserReview(beerId: string): Review | undefined {
    if (!beerId) return undefined;
    return userReviewsByBeer.value[beerId];
  }

  // Resets user reviews and cached community reviews (e.g. on logout or session expiration)
  function reset(): void {
    userReviewsByBeer.value = {};
    reviewsByBeer.value = {};
    reviewersByBeer.value = {};
    error.value = null;
    beerReviewsError.value = null;
  }

  // Removes cached reviews authored by a deleted participant
  function removeUserReviews(userId: string): void {
    const nextReviews: Record<string, Review[]> = {};
    for (const [beerId, list] of Object.entries(reviewsByBeer.value)) {
      nextReviews[beerId] = list.filter((r) => r.user !== userId);
    }
    reviewsByBeer.value = nextReviews;

    const nextReviewers: Record<string, ReviewerPreview[]> = {};
    for (const [beerId, list] of Object.entries(reviewersByBeer.value)) {
      nextReviewers[beerId] = list.filter((r) => r.user !== userId);
    }
    reviewersByBeer.value = nextReviewers;

    const nextUserReviews: Record<string, Review> = {};
    for (const [beerId, review] of Object.entries(userReviewsByBeer.value)) {
      if (review.user !== userId) {
        nextUserReviews[beerId] = review;
      }
    }
    userReviewsByBeer.value = nextUserReviews;
  }

  // Removes cached reviews for a specific beer (e.g. when beer is deleted)
  function removeBeerReviews(beerId: string): void {
    if (reviewsByBeer.value[beerId]) {
      const nextReviews = { ...reviewsByBeer.value };
      delete nextReviews[beerId];
      reviewsByBeer.value = nextReviews;
    }
    if (reviewersByBeer.value[beerId]) {
      const nextReviewers = { ...reviewersByBeer.value };
      delete nextReviewers[beerId];
      reviewersByBeer.value = nextReviewers;
    }
    if (userReviewsByBeer.value[beerId]) {
      const nextUserReviews = { ...userReviewsByBeer.value };
      delete nextUserReviews[beerId];
      userReviewsByBeer.value = nextUserReviews;
    }
  }

  // Calculates aggregated statistics for a beer
  function getBeerStats(beerId: string): BeerStats {
    const reviews = reviewsByBeer.value[beerId] || [];
    if (reviews.length === 0) {
      return {
        beerId,
        averageScore: 0,
        totalReviews: 0,
        scoreDistribution: {
          '9-10': 0,
          '7-8.9': 0,
          '5-6.9': 0,
          '0-4.9': 0,
        },
      };
    }

    const total = reviews.length;
    const sum = reviews.reduce((acc, r) => acc + (Number(r.score) || 0), 0);
    const avg = Math.round((sum / total) * 10) / 10;

    const distribution: Record<string, number> = {
      '9-10': 0,
      '7-8.9': 0,
      '5-6.9': 0,
      '0-4.9': 0,
    };

    reviews.forEach((r) => {
      const s = Number(r.score) || 0;
      if (s >= 9) distribution['9-10']++;
      else if (s >= 7) distribution['7-8.9']++;
      else if (s >= 5) distribution['5-6.9']++;
      else distribution['0-4.9']++;
    });

    return {
      beerId,
      averageScore: avg,
      totalReviews: total,
      scoreDistribution: distribution,
    };
  }

  // Fetch score-free reviewer previews for a specific beer (used while blind review is locked)
  async function fetchReviewersForBeer(beerId: string) {
    if (!beerId) return;
    beerReviewsError.value = null;
    try {
      const records = await pb.send<ReviewerPreview[]>(
        `/api/custom/beer-reviewers/${encodeURIComponent(beerId)}`,
        {},
      );
      reviewersByBeer.value[beerId] = Array.isArray(records) ? records : [];
    } catch (err: unknown) {
      console.error(`Error fetching reviewers for beer ${beerId}:`, err);
      beerReviewsError.value =
        err instanceof Error ? err.message : 'Kon de proevers voor dit bier niet ophalen.';
    }
  }

  // Fetch reviews for a specific beer
  async function fetchReviewsForBeer(beerId: string) {
    if (!beerId) return;
    loading.value = true;
    beerReviewsError.value = null;
    try {
      const records = await pb.collection('reviews').getFullList<Review>({
        filter: buildFilter('beer = {:beerId}', { beerId }, `beer="${beerId}"`),
        sort: '-created',
        requestKey: `reviews-beer-${beerId}`,
      });
      reviewsByBeer.value[beerId] = records;

      // Update user review reference if current user is in the list
      if (authStore.user) {
        const myReview = records.find((r) => r.user === authStore.user?.id);
        if (myReview) {
          userReviewsByBeer.value[beerId] = myReview;
        }
      }
    } catch (err: unknown) {
      console.error(`Error fetching reviews for beer ${beerId}:`, err);
      beerReviewsError.value =
        err instanceof Error ? err.message : 'Kon de beoordelingen voor dit bier niet ophalen.';
    } finally {
      loading.value = false;
    }
  }

  // Fetch all reviews written by current user across all beers
  async function fetchUserReviews() {
    if (!authStore.user) {
      userReviewsByBeer.value = {};
      return;
    }
    if (inFlightUserReviews) return inFlightUserReviews;

    const userId = authStore.user.id;
    inFlightUserReviews = (async () => {
      try {
        const records = await pb.collection('reviews').getFullList<Review>({
          sort: '-created',
          filter: buildFilter('user = {:userId}', { userId }, `user="${userId}"`),
          requestKey: 'reviews-user',
        });
        const mapping: Record<string, Review> = {};
        records.forEach((r) => {
          // Records are sorted newest-first (-created); preserve the newest entry per beer
          if (!mapping[r.beer]) {
            mapping[r.beer] = r;
          }
        });
        userReviewsByBeer.value = mapping;
      } catch (err) {
        console.error('Error fetching user reviews:', err);
      } finally {
        inFlightUserReviews = null;
      }
    })();

    return inFlightUserReviews;
  }

  // Fetch all reviews in database (useful for admin or preloading stats)
  async function fetchAllReviews() {
    if (inFlightAllReviews) return inFlightAllReviews;

    error.value = null;
    inFlightAllReviews = (async () => {
      try {
        const records = await pb.collection('reviews').getFullList<Review>({
          sort: '-created',
          requestKey: 'reviews-all',
        });
        const grouped: Record<string, Review[]> = {};
        const userGrouped: Record<string, Review> = {};

        records.forEach((r) => {
          if (!grouped[r.beer]) grouped[r.beer] = [];
          grouped[r.beer].push(r);

          if (authStore.user && r.user === authStore.user.id && !userGrouped[r.beer]) {
            userGrouped[r.beer] = r;
          }
        });

        reviewsByBeer.value = grouped;
        if (authStore.user) {
          userReviewsByBeer.value = userGrouped;
        }
      } catch (err: unknown) {
        console.error('Error fetching all reviews:', err);
        error.value = err instanceof Error ? err.message : 'Kon de beoordelingen niet ophalen.';
      } finally {
        inFlightAllReviews = null;
      }
    })();

    return inFlightAllReviews;
  }

  // Submit or update a review
  async function submitReview(payload: {
    beerId: string;
    score: number;
    comment?: string;
    taste_aroma?: string;
  }): Promise<{ success: boolean; review?: Review; error?: string }> {
    if (!authStore.user) {
      return { success: false, error: 'Je moet ingelogd zijn om een beoordeling te geven.' };
    }

    submitting.value = true;
    error.value = null;

    try {
      const existing = userReviewsByBeer.value[payload.beerId];
      let savedReview: Review;

      const reviewData = {
        beer: payload.beerId,
        user: authStore.user.id,
        userName: authStore.user.name || authStore.user.email.split('@')[0],
        userAvatar: authStore.user.avatar || '',
        score: Math.min(10, Math.max(0, Number(payload.score))),
        comment: payload.comment || '',
        taste_aroma: payload.taste_aroma || '',
      };

      if (existing) {
        // Update existing review
        savedReview = await pb.collection('reviews').update<Review>(existing.id, reviewData);
      } else {
        // Create new review; if local cache missed an existing review (400 unique constraint), retry as update
        try {
          savedReview = await pb.collection('reviews').create<Review>(reviewData);
        } catch (createErr: unknown) {
          const status = (createErr as { status?: number })?.status;
          if (status !== 400) throw createErr;

          const existingRemote = await pb
            .collection('reviews')
            .getFirstListItem<Review>(
              buildFilter(
                'beer = {:beerId} && user = {:userId}',
                { beerId: payload.beerId, userId: authStore.user.id },
                `beer="${payload.beerId}" && user="${authStore.user.id}"`,
              ),
              { requestKey: null },
            )
            .catch(() => null);

          if (!existingRemote) throw createErr;
          savedReview = await pb
            .collection('reviews')
            .update<Review>(existingRemote.id, reviewData);
        }
      }

      // Update local state immediately
      userReviewsByBeer.value[payload.beerId] = savedReview;

      // Update reviews list for this beer
      if (!reviewsByBeer.value[payload.beerId]) {
        reviewsByBeer.value[payload.beerId] = [];
      }
      const list = reviewsByBeer.value[payload.beerId];
      const index = list.findIndex((r) => r.id === savedReview.id);
      if (index !== -1) {
        list[index] = savedReview;
      } else {
        list.unshift(savedReview);
      }

      return { success: true, review: savedReview };
    } catch (err: unknown) {
      console.error('Error submitting review:', err);
      const msg =
        err instanceof Error ? err.message : 'Kon beoordeling niet opslaan. Probeer het opnieuw.';
      error.value = msg;
      return { success: false, error: msg };
    } finally {
      submitting.value = false;
    }
  }

  // Delete a review
  async function deleteReview(reviewId: string, beerId: string): Promise<boolean> {
    try {
      await pb.collection('reviews').delete(reviewId);
      if (userReviewsByBeer.value[beerId]?.id === reviewId) {
        const next = { ...userReviewsByBeer.value };
        delete next[beerId];
        userReviewsByBeer.value = next;
      }
      if (reviewsByBeer.value[beerId]) {
        reviewsByBeer.value[beerId] = reviewsByBeer.value[beerId].filter((r) => r.id !== reviewId);
      }
      return true;
    } catch (err) {
      console.error('Error deleting review:', err);
      return false;
    }
  }

  return {
    reviewsByBeer,
    reviewersByBeer,
    userReviewsByBeer,
    loading,
    submitting,
    error,
    beerReviewsError,
    hasUserReviewed,
    isScoreUnlocked,
    getUserReview,
    getBeerStats,
    fetchReviewersForBeer,
    fetchReviewsForBeer,
    fetchUserReviews,
    fetchAllReviews,
    submitReview,
    deleteReview,
    reset,
    removeBeerReviews,
    removeUserReviews,
  };
});
