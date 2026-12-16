import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useReviewsStore } from '@/stores/reviews';
import { useAuthStore } from '@/stores/auth';
import { pb } from '@/services/pocketbase';
import { mockUsers, mockReviews } from '../mocks/testData';

describe('useReviewsStore', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('Blind Review Mechanism (Fair-Play)', () => {
    it('locks scores for regular users until they submit their own review', () => {
      const authStore = useAuthStore();
      authStore.user = mockUsers.user1; // regular user
      const reviewsStore = useReviewsStore();

      // Beer 1 has not been reviewed by user1 yet
      expect(reviewsStore.hasUserReviewed('beer_01')).toBe(false);
      expect(reviewsStore.isScoreUnlocked('beer_01')).toBe(false);

      // Simulate user submitting a review for Beer 1
      reviewsStore.userReviewsByBeer['beer_01'] = {
        id: 'rev_user1',
        beer: 'beer_01',
        user: mockUsers.user1.id,
        userName: mockUsers.user1.name,
        score: 8.0,
        created: '2026-12-01T20:00:00Z',
        updated: '2026-12-01T20:00:00Z',
      };

      // Now scores should be unlocked!
      expect(reviewsStore.hasUserReviewed('beer_01')).toBe(true);
      expect(reviewsStore.isScoreUnlocked('beer_01')).toBe(true);
    });

    it('always unlocks scores for admins regardless of whether they reviewed the beer', () => {
      const authStore = useAuthStore();
      authStore.user = mockUsers.admin; // admin user
      const reviewsStore = useReviewsStore();

      expect(reviewsStore.hasUserReviewed('beer_01')).toBe(false);
      expect(reviewsStore.isScoreUnlocked('beer_01')).toBe(true);
    });

    it('clears user reviews and locks scores when reset() is called on logout', () => {
      const reviewsStore = useReviewsStore();

      reviewsStore.userReviewsByBeer['beer_01'] = {
        id: 'rev_stale',
        beer: 'beer_01',
        user: 'some_user',
        score: 8.0,
      } as any;

      expect(reviewsStore.hasUserReviewed('beer_01')).toBe(true);
      expect(reviewsStore.getUserReview('beer_01')).toBeDefined();
      expect(reviewsStore.isScoreUnlocked('beer_01')).toBe(true);

      reviewsStore.reset();

      expect(reviewsStore.hasUserReviewed('beer_01')).toBe(false);
      expect(reviewsStore.getUserReview('beer_01')).toBeUndefined();
      expect(reviewsStore.isScoreUnlocked('beer_01')).toBe(false);
    });

    it('clears all reviews and errors on reset()', () => {
      const reviewsStore = useReviewsStore();
      reviewsStore.userReviewsByBeer['beer_01'] = { id: 'rev_1' } as any;
      reviewsStore.reviewsByBeer['beer_01'] = [{ id: 'rev_1' } as any];
      reviewsStore.error = 'Some error';

      reviewsStore.reset();

      expect(reviewsStore.userReviewsByBeer).toEqual({});
      expect(reviewsStore.reviewsByBeer).toEqual({});
      expect(reviewsStore.error).toBeNull();
    });
  });

  describe('getBeerStats', () => {
    it('returns empty stats with zeroes when no reviews exist', () => {
      const reviewsStore = useReviewsStore();
      const stats = reviewsStore.getBeerStats('beer_99');

      expect(stats.beerId).toBe('beer_99');
      expect(stats.averageScore).toBe(0);
      expect(stats.totalReviews).toBe(0);
      expect(stats.scoreDistribution['9-10']).toBe(0);
    });

    it('accurately calculates average score and distribution across buckets', () => {
      const reviewsStore = useReviewsStore();
      reviewsStore.reviewsByBeer['beer_01'] = [
        { ...mockReviews[0], score: 9.5 }, // 9-10
        { ...mockReviews[1], score: 8.0 }, // 7-8.9
        { ...mockReviews[2], score: 6.0 }, // 5-6.9
        { ...mockReviews[0], id: 'r4', score: 4.0 }, // 0-4.9
      ];

      const stats = reviewsStore.getBeerStats('beer_01');
      // Sum: 9.5 + 8.0 + 6.0 + 4.0 = 27.5 / 4 = 6.875 -> 6.9
      expect(stats.averageScore).toBe(6.9);
      expect(stats.totalReviews).toBe(4);
      expect(stats.scoreDistribution['9-10']).toBe(1);
      expect(stats.scoreDistribution['7-8.9']).toBe(1);
      expect(stats.scoreDistribution['5-6.9']).toBe(1);
      expect(stats.scoreDistribution['0-4.9']).toBe(1);
    });
  });

  describe('fetchReviewsForBeer', () => {
    it('populates reviews and identifies current user review', async () => {
      const authStore = useAuthStore();
      authStore.user = mockUsers.user2; // Emma
      const reviewsStore = useReviewsStore();

      const getFullListSpy = vi.fn().mockResolvedValue([mockReviews[0], mockReviews[1]]);
      pb.collection = vi.fn().mockReturnValue({ getFullList: getFullListSpy });

      await reviewsStore.fetchReviewsForBeer('beer_01');

      expect(getFullListSpy).toHaveBeenCalledWith({
        filter: 'beer = "beer_01"',
        sort: '-created',
        requestKey: 'reviews-beer-beer_01',
      });
      expect(reviewsStore.reviewsByBeer['beer_01'].length).toBe(2);
      expect(reviewsStore.userReviewsByBeer['beer_01']).toBeDefined();
      expect(reviewsStore.userReviewsByBeer['beer_01'].user).toBe(mockUsers.user2.id);
    });
  });

  describe('submitReview', () => {
    it('rejects submission if user is not authenticated', async () => {
      const authStore = useAuthStore();
      authStore.user = null;
      const reviewsStore = useReviewsStore();

      const res = await reviewsStore.submitReview({
        beerId: 'beer_01',
        score: 8.5,
      });

      expect(res.success).toBe(false);
      expect(res.error).toContain('ingelogd zijn');
    });

    it('creates new review and unlocks scores for that beer', async () => {
      const authStore = useAuthStore();
      authStore.user = mockUsers.user1;
      const reviewsStore = useReviewsStore();

      const createdReview = {
        id: 'rev_new',
        beer: 'beer_01',
        user: mockUsers.user1.id,
        userName: mockUsers.user1.name,
        score: 9.0,
        comment: 'Heerlijk!',
        taste_aroma: 'Citrus',
        created: '2026-12-01T20:00:00Z',
        updated: '2026-12-01T20:00:00Z',
      };

      const createSpy = vi.fn().mockResolvedValue(createdReview);
      pb.collection = vi.fn().mockReturnValue({ create: createSpy });

      const res = await reviewsStore.submitReview({
        beerId: 'beer_01',
        score: 9.0,
        comment: 'Heerlijk!',
        taste_aroma: 'Citrus',
      });

      expect(res.success).toBe(true);
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          beer: 'beer_01',
          user: mockUsers.user1.id,
          score: 9.0,
        }),
      );
      expect(reviewsStore.hasUserReviewed('beer_01')).toBe(true);
      expect(reviewsStore.isScoreUnlocked('beer_01')).toBe(true);
      expect(reviewsStore.reviewsByBeer['beer_01']).toContainEqual(createdReview);
    });

    it('updates existing review when user has already reviewed', async () => {
      const authStore = useAuthStore();
      authStore.user = mockUsers.user1;
      const reviewsStore = useReviewsStore();

      const existingReview = {
        id: 'rev_existing',
        beer: 'beer_01',
        user: mockUsers.user1.id,
        userName: mockUsers.user1.name,
        score: 7.0,
        created: '2026-12-01T20:00:00Z',
        updated: '2026-12-01T20:00:00Z',
      };
      reviewsStore.userReviewsByBeer['beer_01'] = existingReview;
      reviewsStore.reviewsByBeer['beer_01'] = [existingReview];

      const updatedReview = { ...existingReview, score: 8.5 };
      const updateSpy = vi.fn().mockResolvedValue(updatedReview);
      pb.collection = vi.fn().mockReturnValue({ update: updateSpy });

      const res = await reviewsStore.submitReview({
        beerId: 'beer_01',
        score: 8.5,
      });

      expect(res.success).toBe(true);
      expect(updateSpy).toHaveBeenCalledWith(
        'rev_existing',
        expect.objectContaining({ score: 8.5 }),
      );
      expect(reviewsStore.getUserReview('beer_01')?.score).toBe(8.5);
    });
  });

  describe('deleteReview', () => {
    it('deletes review from backend and local store caches', async () => {
      const reviewsStore = useReviewsStore();
      const rev = mockReviews[0];
      reviewsStore.userReviewsByBeer[rev.beer] = rev;
      reviewsStore.reviewsByBeer[rev.beer] = [rev];

      const deleteSpy = vi.fn().mockResolvedValue(true);
      pb.collection = vi.fn().mockReturnValue({ delete: deleteSpy });

      const ok = await reviewsStore.deleteReview(rev.id, rev.beer);

      expect(ok).toBe(true);
      expect(deleteSpy).toHaveBeenCalledWith(rev.id);
      expect(reviewsStore.hasUserReviewed(rev.beer)).toBe(false);
      expect(reviewsStore.reviewsByBeer[rev.beer]).toEqual([]);
    });
  });

  describe('fetchReviewersForBeer', () => {
    it('fetches only score-free reviewer fields and clears them on reset/remove', async () => {
      const reviewsStore = useReviewsStore();
      const mockPreviews = [
        { id: 'rev_1', user: 'u1', userName: 'Aart', userAvatar: '' },
        { id: 'rev_2', user: 'u2', userName: 'Bennie', userAvatar: '' },
      ];
      const sendSpy = vi.spyOn(pb, 'send').mockResolvedValue(mockPreviews);

      await reviewsStore.fetchReviewersForBeer('beer_01');

      expect(sendSpy).toHaveBeenCalledWith('/api/custom/beer-reviewers/beer_01', {});
      expect(reviewsStore.reviewersByBeer['beer_01']).toEqual(mockPreviews);

      reviewsStore.removeBeerReviews('beer_01');
      expect(reviewsStore.reviewersByBeer['beer_01']).toBeUndefined();

      await reviewsStore.fetchReviewersForBeer('beer_01');
      reviewsStore.reset();
      expect(reviewsStore.reviewersByBeer).toEqual({});
    });
  });

  describe('removeBeerReviews', () => {
    it('clears all reviews and user reviews for a specific beer', () => {
      const reviewsStore = useReviewsStore();
      const rev = mockReviews[0];
      reviewsStore.userReviewsByBeer[rev.beer] = rev;
      reviewsStore.reviewsByBeer[rev.beer] = [rev];

      expect(reviewsStore.hasUserReviewed(rev.beer)).toBe(true);

      reviewsStore.removeBeerReviews(rev.beer);

      expect(reviewsStore.userReviewsByBeer[rev.beer]).toBeUndefined();
      expect(reviewsStore.reviewsByBeer[rev.beer]).toBeUndefined();
      expect(reviewsStore.hasUserReviewed(rev.beer)).toBe(false);
    });
  });

  describe('requestKey, 400 retry, errors, and removeUserReviews', () => {
    it('passes distinct requestKey options to prevent PocketBase SDK auto-cancellation', async () => {
      const authStore = useAuthStore();
      authStore.user = mockUsers.user1;
      const reviewsStore = useReviewsStore();

      const getFullListSpy = vi.fn().mockResolvedValue([]);
      pb.collection = vi.fn().mockReturnValue({ getFullList: getFullListSpy });

      await Promise.all([
        reviewsStore.fetchReviewsForBeer('beer_01'),
        reviewsStore.fetchUserReviews(),
        reviewsStore.fetchAllReviews(),
      ]);

      const keys = getFullListSpy.mock.calls.map((c) => c[0]?.requestKey);
      expect(keys).toEqual(['reviews-beer-beer_01', 'reviews-user', 'reviews-all']);
    });

    it('retries submitReview as update when create hits a 400 unique constraint', async () => {
      const authStore = useAuthStore();
      authStore.user = mockUsers.user1;
      const reviewsStore = useReviewsStore();

      const updatedReview = { ...mockReviews[0], score: 9.0 };
      const err400 = Object.assign(new Error('Failed to create record.'), { status: 400 });
      const createSpy = vi.fn().mockRejectedValue(err400);
      const getFirstListItemSpy = vi.fn().mockResolvedValue(mockReviews[0]);
      const updateSpy = vi.fn().mockResolvedValue(updatedReview);

      pb.collection = vi.fn().mockReturnValue({
        create: createSpy,
        getFirstListItem: getFirstListItemSpy,
        update: updateSpy,
      });

      const res = await reviewsStore.submitReview({ beerId: 'beer_01', score: 9.0 });
      expect(res.success).toBe(true);
      expect(getFirstListItemSpy).toHaveBeenCalled();
      expect(updateSpy).toHaveBeenCalledWith(
        mockReviews[0].id,
        expect.objectContaining({ score: 9.0 }),
      );
    });

    it('records beerReviewsError on fetch failures and prunes deleted user reviews', async () => {
      const reviewsStore = useReviewsStore();
      pb.collection = vi.fn().mockReturnValue({
        getFullList: vi.fn().mockRejectedValue(new Error('DB busy')),
        delete: vi.fn().mockRejectedValue(new Error('Forbidden')),
      });
      vi.spyOn(pb, 'send').mockRejectedValue(new Error('Reviewers offline'));

      await reviewsStore.fetchReviewsForBeer('beer_01');
      expect(reviewsStore.beerReviewsError).toBe('DB busy');

      await reviewsStore.fetchReviewersForBeer('beer_01');
      expect(reviewsStore.beerReviewsError).toBe('Reviewers offline');

      await reviewsStore.fetchAllReviews();
      expect(reviewsStore.error).toBe('DB busy');

      expect(await reviewsStore.deleteReview('rev_1', 'beer_01')).toBe(false);

      reviewsStore.reviewsByBeer['beer_01'] = [mockReviews[0], mockReviews[1]];
      reviewsStore.removeUserReviews(mockReviews[0].user);
      expect(reviewsStore.reviewsByBeer['beer_01']).toEqual([mockReviews[1]]);
    });
  });
});
