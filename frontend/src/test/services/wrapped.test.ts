import { describe, it, expect } from 'vitest';
import {
  calculateWrappedStats,
  calculateSampleStandardDeviation,
  calculateMedian,
  formatScore,
  formatScoreDiff,
  formatDurationDutch,
  getWrappedYear,
} from '@/services/wrapped';
import type { Beer, Review, User } from '@/types';

describe('Wrapped Calculation Service', () => {
  describe('Helper & Utility Functions', () => {
    it('determines dynamic year from beer unlock dates', () => {
      const sampleBeers2026: Beer[] = [
        {
          id: 'b1',
          name: 'Bier 1',
          brewery: 'Brouwerij A',
          style: 'Blond',
          abv: 6,
          unlock_date: '2026-12-01',
        },
        {
          id: 'b24',
          name: 'Bier 24',
          brewery: 'Brouwerij B',
          style: 'Stout',
          abv: 11,
          unlock_date: '2026-12-24',
        },
      ];
      expect(getWrappedYear(sampleBeers2026)).toBe(2026);

      const sampleBeers2027: Beer[] = [
        {
          id: 'b1',
          name: 'Bier 1',
          brewery: 'Brouwerij A',
          style: 'Blond',
          abv: 6,
          unlock_date: '2027-12-01',
        },
        {
          id: 'b24',
          name: 'Bier 24',
          brewery: 'Brouwerij B',
          style: 'Stout',
          abv: 11,
          unlock_date: '2027-12-24',
        },
      ];
      expect(getWrappedYear(sampleBeers2027)).toBe(2027);
    });

    it('calculates sample standard deviation with Bessel correction (N - 1)', () => {
      const sampleScores = [4.0, 9.0, 8.0];
      // Mean = 7.0. sum squared diffs = (4-7)^2 + (9-7)^2 + (8-7)^2 = 9 + 4 + 1 = 14. s = sqrt(14 / 2) = sqrt(7) ≈ 2.64575
      const stdDev = calculateSampleStandardDeviation(sampleScores);
      expect(stdDev).toBeCloseTo(Math.sqrt(7), 4);
      expect(calculateSampleStandardDeviation([5.0])).toBe(0);
      expect(calculateSampleStandardDeviation([])).toBe(0);
    });

    it('calculates median correctly for odd and even datasets', () => {
      expect(calculateMedian([1, 3, 2])).toBe(2);
      expect(calculateMedian([1, 2, 3, 4])).toBe(2.5);
      expect(calculateMedian([])).toBe(0);
    });

    it('formats Dutch durations naturally', () => {
      expect(formatDurationDutch(8 * 3600 * 1000)).toBe('8 uur');
      expect(formatDurationDutch(27 * 3600 * 1000)).toBe('1 dag en 3 uur');
      expect(formatDurationDutch(48 * 3600 * 1000)).toBe('2 dagen');
      expect(formatDurationDutch(45 * 60 * 1000)).toBe('45 minuten');
      expect(formatDurationDutch(60 * 1000)).toBe('1 minuut');
    });

    it('formats scores and differences with Dutch commas', () => {
      expect(formatScore(8.5)).toBe('8,5');
      expect(formatScore(8.75, 2)).toBe('8,75');
      expect(formatScoreDiff(1.2)).toBe('+1,2');
      expect(formatScoreDiff(-0.5)).toBe('-0,5');
      expect(formatScoreDiff(0)).toBe('0,0');
    });
  });

  describe('Comprehensive Wrapped Calculations', () => {
    const testUser: User = {
      id: 'u1',
      name: 'Tom Proever',
      email: 'proever@egelbier.nl',
      role: 'user',
    };
    const chrisUser: User = {
      id: 'u_chris',
      name: 'Chris Jager',
      email: 'chris@egelbier.nl',
      role: 'admin',
    };

    const beers: Beer[] = Array.from({ length: 24 }, (_, i) => {
      const day = i + 1;
      const dayStr = day < 10 ? `0${day}` : `${day}`;
      return {
        id: `beer_${day}`,
        name: `Bier Dag ${day}`,
        brewery: `Brouwerij ${day}`,
        style: day % 2 === 0 ? 'Tripel' : 'IPA',
        abv: 7.0 + (day % 4),
        unlock_date: `2026-12-${dayStr}`,
      };
    });

    const userReviewsMap: Record<string, Review> = {};
    const allReviewsMap: Record<string, Review[]> = {};

    // Beer 1: User score 9.5 (on-time), Chris score 9.0, Other score 8.0, 7.5. Total ratings = 4
    const b1Id = 'beer_1';
    userReviewsMap[b1Id] = {
      id: 'r_u1_b1',
      beer: b1Id,
      user: testUser.id,
      userName: testUser.name,
      score: 9.5,
      taste_aroma: '🍋 Citrus, 🌾 Brood & Graan, 🌿 Kruidig',
      created: '2026-12-01T19:00:00Z',
      updated: '2026-12-01T19:00:00Z',
    };
    allReviewsMap[b1Id] = [
      userReviewsMap[b1Id],
      {
        id: 'r_chris_b1',
        beer: b1Id,
        user: chrisUser.id,
        userName: chrisUser.name,
        score: 9.0,
        created: '2026-12-01T17:00:00Z',
        updated: '2026-12-01T17:00:00Z',
      },
      {
        id: 'r_u2_b1',
        beer: b1Id,
        user: 'u2',
        userName: 'Emma',
        score: 8.0,
        created: '2026-12-02T19:00:00Z',
        updated: '2026-12-02T19:00:00Z',
      },
      {
        id: 'r_u3_b1',
        beer: b1Id,
        user: 'u3',
        userName: 'Lars',
        score: 7.5,
        created: '2026-12-02T20:00:00Z',
        updated: '2026-12-02T20:00:00Z',
      },
    ];

    // Beer 2: User score 4.0 (Nope of year), 3 ratings: 4.0, 5.0, 4.5. Average = 4.5 (Lowest community rating)
    const b2Id = 'beer_2';
    userReviewsMap[b2Id] = {
      id: 'r_u1_b2',
      beer: b2Id,
      user: testUser.id,
      userName: testUser.name,
      score: 4.0,
      taste_aroma: '🌊 Waterig / Dun',
      created: '2026-12-02T20:00:00Z',
      updated: '2026-12-02T20:00:00Z',
    };
    allReviewsMap[b2Id] = [
      userReviewsMap[b2Id],
      {
        id: 'r_u2_b2',
        beer: b2Id,
        user: 'u2',
        userName: 'Emma',
        score: 5.0,
        created: '2026-12-02T18:00:00Z',
        updated: '2026-12-02T18:00:00Z',
      },
      {
        id: 'r_u3_b2',
        beer: b2Id,
        user: 'u3',
        userName: 'Lars',
        score: 4.5,
        created: '2026-12-02T21:00:00Z',
        updated: '2026-12-02T21:00:00Z',
      },
    ];

    // Beer 3: Divisive beer! Scores: 3.0, 10.0, 9.0 (High std dev)
    const b3Id = 'beer_3';
    userReviewsMap[b3Id] = {
      id: 'r_u1_b3',
      beer: b3Id,
      user: testUser.id,
      userName: testUser.name,
      score: 9.0,
      taste_aroma: '🍋 Citrus, 🥭 Tropisch Fruit',
      created: '2026-12-03T18:00:00Z',
      updated: '2026-12-03T18:00:00Z',
    };
    allReviewsMap[b3Id] = [
      userReviewsMap[b3Id],
      {
        id: 'r_u2_b3',
        beer: b3Id,
        user: 'u2',
        userName: 'Emma',
        score: 10.0,
        created: '2026-12-03T20:00:00Z',
        updated: '2026-12-03T20:00:00Z',
      },
      {
        id: 'r_u3_b3',
        beer: b3Id,
        user: 'u3',
        userName: 'Lars',
        score: 3.0,
        created: '2026-12-03T22:00:00Z',
        updated: '2026-12-03T22:00:00Z',
      },
    ];

    // Beer 4: User score 8.5
    const b4Id = 'beer_4';
    userReviewsMap[b4Id] = {
      id: 'r_u1_b4',
      beer: b4Id,
      user: testUser.id,
      userName: testUser.name,
      score: 8.5,
      taste_aroma: '🍋 Citrus, 🥭 Tropisch Fruit, 🍯 Karamel & Honing',
      created: '2026-12-04T19:00:00Z',
      updated: '2026-12-04T19:00:00Z',
    };
    allReviewsMap[b4Id] = [
      userReviewsMap[b4Id],
      {
        id: 'r_u2_b4',
        beer: b4Id,
        user: 'u2',
        userName: 'Emma',
        score: 8.5,
        created: '2026-12-04T18:00:00Z',
        updated: '2026-12-04T18:00:00Z',
      },
      {
        id: 'r_u3_b4',
        beer: b4Id,
        user: 'u3',
        userName: 'Lars',
        score: 8.0,
        created: '2026-12-04T21:00:00Z',
        updated: '2026-12-04T21:00:00Z',
      },
    ];

    // Beer 5: User score 8.0 (late review: submitted on 6 Dec instead of 5 Dec)
    const b5Id = 'beer_5';
    userReviewsMap[b5Id] = {
      id: 'r_u1_b5',
      beer: b5Id,
      user: testUser.id,
      userName: testUser.name,
      score: 8.0,
      taste_aroma: '🌾 Brood & Graan, 🍯 Karamel & Honing',
      created: '2026-12-06T12:00:00Z',
      updated: '2026-12-06T12:00:00Z',
    };
    allReviewsMap[b5Id] = [
      userReviewsMap[b5Id],
      {
        id: 'r_u2_b5',
        beer: b5Id,
        user: 'u2',
        userName: 'Emma',
        score: 8.0,
        created: '2026-12-05T19:00:00Z',
        updated: '2026-12-05T19:00:00Z',
      },
      {
        id: 'r_u3_b5',
        beer: b5Id,
        user: 'u3',
        userName: 'Lars',
        score: 8.0,
        created: '2026-12-05T20:00:00Z',
        updated: '2026-12-05T20:00:00Z',
      },
    ];

    // Beer 6: Only 2 reviews in community (does NOT qualify for favorite / divisive due to min 3 ratings rule)
    const b6Id = 'beer_6';
    allReviewsMap[b6Id] = [
      {
        id: 'r_u2_b6',
        beer: b6Id,
        user: 'u2',
        userName: 'Emma',
        score: 10.0,
        created: '2026-12-06T18:00:00Z',
        updated: '2026-12-06T18:00:00Z',
      },
      {
        id: 'r_u3_b6',
        beer: b6Id,
        user: 'u3',
        userName: 'Lars',
        score: 10.0,
        created: '2026-12-06T19:00:00Z',
        updated: '2026-12-06T19:00:00Z',
      },
    ];

    const stats = calculateWrappedStats(testUser, beers, userReviewsMap, allReviewsMap);

    it('calculates reviewed count and average score accurately', () => {
      expect(stats.reviewedBeers).toBe(5);
      // User scores: 9.5 + 4.0 + 9.0 + 8.5 + 8.0 = 39.0 / 5 = 7.8
      expect(stats.averageScore).toBeCloseTo(7.8, 2);
    });

    it('ranks user Top 5 strictly by user score with deterministic tie-breaking', () => {
      expect(stats.topFive.length).toBe(5);
      expect(stats.topFive[0].beer.id).toBe('beer_1');
      expect(stats.topFive[0].userScore).toBe(9.5);
      expect(stats.topFive[1].beer.id).toBe('beer_3');
      expect(stats.topFive[1].userScore).toBe(9.0);
      expect(stats.topFive[4].beer.id).toBe('beer_2');
      expect(stats.topFive[4].userScore).toBe(4.0);
    });

    it('identifies user lowest rated beer ("Nope" of the year)', () => {
      expect(stats.lowestRated).not.toBeNull();
      expect(stats.lowestRated?.beer.id).toBe('beer_2');
      expect(stats.lowestRated?.userScore).toBe(4.0);
    });

    it('aggregates tasting tags and identifies top pairs', () => {
      expect(stats.tastingProfile.mostUsedTag?.tag).toBe('🍋 Citrus');
      expect(stats.tastingProfile.mostUsedTag?.count).toBe(3);
      expect(stats.tastingProfile.topCombination).not.toBeNull();
      expect(stats.tastingProfile.topCombination?.tags).toEqual(
        expect.arrayContaining(['🍋 Citrus', '🥭 Tropisch Fruit']),
      );
    });

    it('calculates community favorite and least favorite with minimum 3 ratings requirement', () => {
      expect(stats.communityFavorite).not.toBeNull();
      expect(stats.communityFavorite?.beer.id).toBe('beer_1');

      expect(stats.communityLeastFavorite).not.toBeNull();
      expect(stats.communityLeastFavorite?.beer.id).toBe('beer_2');
      expect(stats.communityLeastFavorite?.averageScore).toBeCloseTo(4.5, 2);
    });

    it('finds the most divisive beer using sample standard deviation', () => {
      expect(stats.mostDivisive).not.toBeNull();
      expect(stats.mostDivisive?.beer.id).toBe('beer_3');
      expect(stats.mostDivisive?.minScore).toBe(3.0);
      expect(stats.mostDivisive?.maxScore).toBe(10.0);
    });

    it('calculates same-day count and streak correctly', () => {
      expect(stats.sameDayCount).toBe(4);
      expect(stats.longestSameDayStreak).toBe(4);
      expect(stats.isWareAdventist).toBe(false);
    });

    it('awards Ware Adventist status when all 24 beers are on time', () => {
      const perfectUserReviews: Record<string, Review> = {};
      beers.forEach((beer) => {
        perfectUserReviews[beer.id] = {
          id: `r_perfect_${beer.id}`,
          beer: beer.id,
          user: testUser.id,
          userName: testUser.name,
          score: 8.5,
          created: `${beer.unlock_date}T20:00:00Z`,
          updated: `${beer.unlock_date}T20:00:00Z`,
        };
      });
      const perfectStats = calculateWrappedStats(
        testUser,
        beers,
        perfectUserReviews,
        allReviewsMap,
      );
      expect(perfectStats.sameDayCount).toBe(24);
      expect(perfectStats.longestSameDayStreak).toBe(24);
      expect(perfectStats.isWareAdventist).toBe(true);
    });

    it('calculates relative punctuality excluding current user', () => {
      expect(stats.punctuality.comparableBeersCount).toBe(5);
      expect(stats.punctuality.fastest).not.toBeNull();
      expect(stats.punctuality.slowest).not.toBeNull();
      expect(['early', 'late', 'exact']).toContain(stats.punctuality.classification);
    });

    it('handles no comparable timing data gracefully', () => {
      const lonelyReviews: Record<string, Review> = {
        beer_1: {
          id: 'r_lonely',
          beer: 'beer_1',
          user: 'u1',
          userName: 'Tom',
          score: 8.0,
          created: '2026-12-01T20:00:00Z',
          updated: '2026-12-01T20:00:00Z',
        },
      };
      const lonelyStats = calculateWrappedStats(testUser, beers, lonelyReviews, {
        beer_1: [lonelyReviews.beer_1],
      });
      expect(lonelyStats.punctuality.classification).toBe('insufficient_data');
      expect(lonelyStats.punctuality.fastest).toBeNull();
    });

    it('calculates generosity comparing user average against crowd average for matching beers', () => {
      expect(stats.generosity.userAverage).toBeGreaterThan(0);
      expect(stats.generosity.communityAverage).toBeGreaterThan(0);
      expect(stats.generosity.classification).not.toBe('no_data');
    });
  });
});
