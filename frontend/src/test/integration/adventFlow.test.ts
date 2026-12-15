import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useAuthStore } from '@/stores/auth';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { pb } from '@/services/pocketbase';
import { authService } from '@/services/auth';
import { mockBeers, mockUsers, mockReviews } from '../mocks/testData';

describe('Advent Calendar End-to-End User Flow', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    pb.authStore.clear();
  });

  it('completes the full flow: OTP login -> date-based unlock -> blind review submission -> score reveal', async () => {
    // ----------------------------------------------------
    // STEP 1: User logs in via passwordless OTP
    // ----------------------------------------------------
    const authStore = useAuthStore();
    expect(authStore.isAuthenticated).toBe(false);

    // Mock OTP request and verification
    vi.spyOn(authService, 'requestOTP').mockResolvedValue('otp-journey-123');
    vi.spyOn(authService, 'verifyOTP').mockResolvedValue(mockUsers.user1);
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);

    const otpId = await authStore.sendOTP('tom@example.com');
    expect(otpId).toBe('otp-journey-123');

    const loginSuccess = await authStore.verifyOTP(otpId, '654321');
    expect(loginSuccess).toBe(true);
    expect(authStore.isAuthenticated).toBe(true);
    expect(authStore.user?.name).toBe('Tom Proever');

    // ----------------------------------------------------
    // STEP 2: Beers loaded & Advent doors unlocked by date
    // ----------------------------------------------------
    const beersStore = useBeersStore();
    pb.collection = vi.fn().mockReturnValue({
      getFullList: vi.fn().mockResolvedValue(mockBeers),
    });
    pb.send = vi.fn().mockResolvedValue([]);

    await beersStore.fetchBeers();
    expect(beersStore.beers.length).toBe(24);

    // Simulate date on December 2nd, 2026
    beersStore.setSimulatedDate('2026-12-02');

    const day1Beer = beersStore.beers[0]; // 2026-12-01
    const day2Beer = beersStore.beers[1]; // 2026-12-02
    const day3Beer = beersStore.beers[2]; // 2026-12-03
    const day24Beer = beersStore.beers[23]; // 2026-12-24

    expect(beersStore.isBeerUnlocked(day1Beer)).toBe(true);
    expect(beersStore.isBeerUnlocked(day2Beer)).toBe(true);
    expect(beersStore.isBeerUnlocked(day3Beer)).toBe(false);
    expect(beersStore.isBeerUnlocked(day24Beer)).toBe(false);

    // ----------------------------------------------------
    // STEP 3: Blind rating fair-play check (Day 1)
    // ----------------------------------------------------
    const reviewsStore = useReviewsStore();
    // Simulate community reviews existing on the server for beer 1
    const otherReview = mockReviews[0]; // Emma's review (score 8.5)
    pb.collection = vi.fn().mockReturnValue({
      getFullList: vi.fn().mockResolvedValue([otherReview]),
    });

    await reviewsStore.fetchReviewsForBeer(day1Beer.id);

    // Fair-play rule: Current user has not reviewed yet, so community scores MUST be locked!
    expect(reviewsStore.hasUserReviewed(day1Beer.id)).toBe(false);
    expect(reviewsStore.isScoreUnlocked(day1Beer.id)).toBe(false);

    // ----------------------------------------------------
    // STEP 4: User submits their blind review
    // ----------------------------------------------------
    const newReview = {
      id: 'rev_tom_day1',
      beer: day1Beer.id,
      user: authStore.user!.id,
      userName: authStore.user!.name,
      score: 9.0,
      comment: 'Fantastische smaak, fruitig en volmondig!',
      taste_aroma: 'Citrus, Karamel',
      created: '2026-12-02T18:00:00Z',
      updated: '2026-12-02T18:00:00Z',
    };
    pb.collection = vi.fn().mockReturnValue({
      create: vi.fn().mockResolvedValue(newReview),
      getFullList: vi.fn().mockResolvedValue([]),
    });

    const submitResult = await reviewsStore.submitReview({
      beerId: day1Beer.id,
      score: 9.0,
      comment: 'Fantastische smaak, fruitig en volmondig!',
      taste_aroma: 'Citrus, Karamel',
    });

    expect(submitResult.success).toBe(true);

    // ----------------------------------------------------
    // STEP 5: Verification of immediate score unmasking
    // ----------------------------------------------------
    expect(reviewsStore.hasUserReviewed(day1Beer.id)).toBe(true);
    expect(reviewsStore.isScoreUnlocked(day1Beer.id)).toBe(true);
    expect(reviewsStore.getUserReview(day1Beer.id)?.score).toBe(9.0);

    // Verify community stats now include user's score:
    // Reviews: Emma (8.5) and Tom (9.0) -> Average = 8.75 -> rounded to 8.8
    const stats = reviewsStore.getBeerStats(day1Beer.id);
    expect(stats.totalReviews).toBe(2);
    expect(stats.averageScore).toBe(8.8);
    expect(stats.scoreDistribution['9-10']).toBe(1); // Tom (9.0)
    expect(stats.scoreDistribution['7-8.9']).toBe(1); // Emma (8.5)

    // ----------------------------------------------------
    // STEP 6: User logs out -> scores re-masked & review state isolated
    // ----------------------------------------------------
    authStore.logout();
    expect(authStore.isAuthenticated).toBe(false);
    expect(reviewsStore.hasUserReviewed(day1Beer.id)).toBe(false);
    expect(reviewsStore.isScoreUnlocked(day1Beer.id)).toBe(false);
    expect(reviewsStore.getUserReview(day1Beer.id)).toBeUndefined();
  });

  it('demonstrates admin privileged bypass for beer editing and unmasked scores', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.admin; // Bierista Admin (admin)
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);

    expect(authStore.isAdmin).toBe(true);

    const reviewsStore = useReviewsStore();
    // Admin has not reviewed beer 2, but scores are always visible to admin
    expect(reviewsStore.hasUserReviewed('beer_02')).toBe(false);
    expect(reviewsStore.isScoreUnlocked('beer_02')).toBe(true);

    // Admin edits beer information
    const beersStore = useBeersStore();
    beersStore.beers = [{ ...mockBeers[1] }];
    const updatedBeer = { ...mockBeers[1], description: '<p>Nieuw verhaal van de brouwer.</p>' };

    pb.collection = vi.fn().mockReturnValue({
      update: vi.fn().mockResolvedValue(updatedBeer),
    });

    const result = await beersStore.updateBeer(mockBeers[1].id, {
      description: '<p>Nieuw verhaal van de brouwer.</p>',
    });

    expect(result.description).toBe('<p>Nieuw verhaal van de brouwer.</p>');
    expect(beersStore.beers[0].description).toBe('<p>Nieuw verhaal van de brouwer.</p>');
  });
});
