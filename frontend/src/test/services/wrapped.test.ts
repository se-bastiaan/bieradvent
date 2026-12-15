import { describe, it, expect } from 'vitest';
import {
  calculateWrappedStats,
  calculateSampleStandardDeviation,
  calculateMedian,
  calculateSoulColour,
  calculateBeerAge,
  calculateEarliestBeer,
  calculateDailyPace,
  calculateBeerBuddy,
  formatScore,
  formatScoreDiff,
  formatDurationDutch,
  getWrappedYear,
  buildWrappedShareText,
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
      email: 'proever@example.com',
      role: 'user',
    };
    const chrisUser: User = {
      id: 'u_chris',
      name: 'Bierista Admin',
      email: 'chris@example.com',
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

    it('includes beerAge, earliestBeer, dailyPace, and beerBuddy in WrappedStats', () => {
      expect(stats.beerAge).not.toBeNull();
      expect(stats.beerAge!.age).toBeGreaterThanOrEqual(18);
      expect(stats.beerAge!.age).toBeLessThanOrEqual(85);

      // Beer 5 was reviewed at 12:00Z = 13:00 CET (earliest among 13:00, 19:00, 20:00, 21:00)
      expect(stats.earliestBeer).not.toBeNull();
      expect(stats.earliestBeer?.beer.id).toBe('beer_5');
      expect(stats.earliestBeer?.formattedTime).toBe('13:00');
      expect(stats.earliestBeer?.label).toContain('Lunchbiertje');

      // Each of the 5 reviews is on a separate day -> max 1 per day
      expect(stats.dailyPace).not.toBeNull();
      expect(stats.dailyPace?.activeDays).toBe(5);
      expect(stats.dailyPace?.maxBeersInOneDay).toBe(1);
      expect(stats.dailyPace?.multiBeerDaysCount).toBe(0);

      // Emma (u2) vs Lars (u3) across 5 shared beers:
      // Emma diffs: |9.5-8.0|=1.5, |4.0-5.0|=1.0, |9.0-10.0|=1.0, |8.5-8.5|=0, |8.0-8.0|=0 -> MAE = 0.7 -> 86%
      // Lars diffs: |9.5-7.5|=2.0, |4.0-4.5|=0.5, |9.0-3.0|=6.0, |8.5-8.0|=0.5, |8.0-8.0|=0 -> MAE = 1.8 -> 64%
      expect(stats.beerBuddy).not.toBeNull();
      expect(stats.beerBuddy?.userId).toBe('u2');
      expect(stats.beerBuddy?.userName).toBe('Emma');
      expect(stats.beerBuddy?.sharedBeersCount).toBe(5);
      expect(stats.beerBuddy?.averageScoreDiff).toBeCloseTo(0.7, 2);
      expect(stats.beerBuddy?.matchPercentage).toBe(86);
      // Shared favorite: beer_3 (9.0 + 10.0 = 19.0) beats beer_1 (9.5 + 8.0 = 17.5)
      expect(stats.beerBuddy?.sharedFavoriteBeer?.beer.id).toBe('beer_3');
    });
  });

  describe('New Wrapped Statistics Calculations', () => {
    const makeBeer = (overrides: Partial<Beer> & { id: string }): Beer => ({
      name: `Beer ${overrides.id}`,
      brewery: 'Brouwerij Test',
      style: 'Blond',
      abv: 6.5,
      unlock_date: '2026-12-01',
      ...overrides,
    });

    const makeReview = (overrides: Partial<Review> & { id: string; beer: string }): Review => ({
      user: 'u1',
      userName: 'Tom',
      score: 8.0,
      created: '2026-12-01T19:00:00Z',
      updated: '2026-12-01T19:00:00Z',
      ...overrides,
    });

    describe('calculateSoulColour', () => {
      it('returns null when there are no reviews or no valid positive EBC values', () => {
        expect(calculateSoulColour([])).toBeNull();
        expect(
          calculateSoulColour([
            {
              beer: makeBeer({ id: 'no-ebc', ebc: undefined }),
              review: makeReview({ id: 'r1', beer: 'no-ebc', score: 8.5 }),
            },
            {
              beer: makeBeer({ id: 'zero-ebc', ebc: 0 }),
              review: makeReview({ id: 'r2', beer: 'zero-ebc', score: 9.0 }),
            },
          ]),
        ).toBeNull();
      });

      it('maps EBC values across all 13 official EBC tiers with hex colour and clamped spectrumPercent', () => {
        const cases: Array<{ ebc: number; tier: string; colourName: string }> = [
          { ebc: 3, tier: 'bleek', colourName: 'Parelend Bleek' },
          { ebc: 6, tier: 'stro', colourName: 'Helder Strogeel' },
          { ebc: 8, tier: 'lichtblond', colourName: 'Zomers Lichtblond' },
          { ebc: 11, tier: 'blond', colourName: 'Zonnig Goudblond' },
          { ebc: 16, tier: 'geel', colourName: 'Stralend Zonnegoud' },
          { ebc: 23, tier: 'goud', colourName: 'Warm Honinggoud' },
          { ebc: 28, tier: 'amber', colourName: 'Koperen Amber' },
          { ebc: 33, tier: 'koper', colourName: 'Vurig Koperrood' },
          { ebc: 38, tier: 'bruin', colourName: 'Geroosterd Hazelnootbruin' },
          { ebc: 45, tier: 'roodbruin', colourName: 'Gloeiend Robijnrood' },
          { ebc: 55, tier: 'donkerbruin', colourName: 'Diep Kastanjebruin' },
          { ebc: 90, tier: 'zeer-donkerbruin', colourName: 'Gebrand Espresso' },
          { ebc: 125, tier: 'zwart', colourName: 'Fluwelen Nachtzwart' },
        ];

        cases.forEach(({ ebc, tier, colourName }) => {
          const result = calculateSoulColour([
            {
              beer: makeBeer({ id: `ebc-${ebc}`, ebc }),
              review: makeReview({ id: `r-${ebc}`, beer: `ebc-${ebc}`, score: 8.5 }),
            },
          ]);

          expect(result).not.toBeNull();
          expect(result!.ebc).toBe(ebc);
          expect(result!.tier).toBe(tier);
          expect(result!.colourName).toBe(colourName);
          expect(result!.hex).toMatch(/^#[0-9a-f]{6}$/i);
          expect(result!.spectrumPercent).toBeGreaterThanOrEqual(5);
          expect(result!.spectrumPercent).toBeLessThanOrEqual(95);
        });
      });

      it('differentiates two users on the same advent box based on their personal scores', () => {
        const lightBeer = makeBeer({ id: 'l', ebc: 10 });
        const darkBeer = makeBeer({ id: 'd', ebc: 80 });

        const lightLover = calculateSoulColour([
          { beer: lightBeer, review: makeReview({ id: 'rl1', beer: 'l', score: 9.5 }) },
          { beer: darkBeer, review: makeReview({ id: 'rl2', beer: 'd', score: 5.0 }) },
        ]);
        const darkLover = calculateSoulColour([
          { beer: lightBeer, review: makeReview({ id: 'rd1', beer: 'l', score: 5.0 }) },
          { beer: darkBeer, review: makeReview({ id: 'rd2', beer: 'd', score: 9.5 }) },
        ]);

        expect(lightLover).not.toBeNull();
        expect(darkLover).not.toBeNull();
        expect(lightLover!.ebc).toBeLessThan(20);
        expect(darkLover!.ebc).toBeGreaterThan(65);
        expect(darkLover!.spectrumPercent).toBeGreaterThan(lightLover!.spectrumPercent);
      });

      it('ignores zero-valued EBC entries without distorting weighted EBC', () => {
        const result = calculateSoulColour([
          {
            beer: makeBeer({ id: 'valid', ebc: 40 }),
            review: makeReview({ id: 'rv1', beer: 'valid', score: 8.0 }),
          },
          {
            beer: makeBeer({ id: 'missing', ebc: 0 }),
            review: makeReview({ id: 'rv2', beer: 'missing', score: 10.0 }),
          },
        ]);

        expect(result).not.toBeNull();
        expect(result!.ebc).toBe(40);
        expect(result!.tier).toBe('bruin');
      });
    });

    describe('calculateBeerAge', () => {
      it('returns null when there are no reviews', () => {
        expect(calculateBeerAge([])).toBeNull();
      });

      it('assigns older beer age to heavy classic dark styles and younger age to modern hazy IPAs', () => {
        const classicBeers = [
          {
            beer: makeBeer({
              id: 'c1',
              style: 'Barrel-Aged Quadrupel',
              abv: 11.5,
              ebc: 90,
              ibu: 50,
            }),
            review: makeReview({ id: 'rc1', beer: 'c1', score: 9.5 }),
          },
          {
            beer: makeBeer({ id: 'c2', style: 'Baltic Porter', abv: 9.5, ebc: 85, ibu: 35 }),
            review: makeReview({ id: 'rc2', beer: 'c2', score: 9.0 }),
          },
        ];

        const modernBeers = [
          {
            beer: makeBeer({ id: 'm1', style: 'New England NEIPA', abv: 5.5, ebc: 10, ibu: 30 }),
            review: makeReview({ id: 'rm1', beer: 'm1', score: 9.5 }),
          },
          {
            beer: makeBeer({ id: 'm2', style: 'Hazy Juicy IPA', abv: 5.8, ebc: 12, ibu: 35 }),
            review: makeReview({ id: 'rm2', beer: 'm2', score: 9.0 }),
          },
        ];

        const classicAge = calculateBeerAge(classicBeers);
        const modernAge = calculateBeerAge(modernBeers);

        expect(classicAge).not.toBeNull();
        expect(modernAge).not.toBeNull();
        expect(classicAge!.age).toBeGreaterThanOrEqual(61);
        expect(classicAge!.dominantVibe).toBe('classic');
        expect(classicAge!.personaTitle).toBe('Klassieke Kloosterkenner');

        expect(modernAge!.age).toBeLessThanOrEqual(29);
        expect(modernAge!.dominantVibe).toBe('modern');
        expect(modernAge!.personaTitle).toBe('Moderne Craft-Ontdekker');
      });

      it('clamps beer age strictly between 18 and 85', () => {
        const ultraLight = [
          {
            beer: makeBeer({ id: 'l1', style: 'Hazy NEIPA', abv: 0.5, ebc: 5, ibu: 10 }),
            review: makeReview({ id: 'rl1', beer: 'l1', score: 10 }),
          },
        ];
        const ultraHeavy = [
          {
            beer: makeBeer({
              id: 'h1',
              style: 'Barrel-Aged Quadrupel',
              abv: 25.0,
              ebc: 150,
              ibu: 80,
            }),
            review: makeReview({ id: 'rh1', beer: 'h1', score: 10 }),
          },
        ];

        expect(calculateBeerAge(ultraLight)!.age).toBe(18);
        expect(calculateBeerAge(ultraHeavy)!.age).toBe(85);
      });

      it('ignores zero-valued EBC/IBU defaults and differentiates preferences on the same box', () => {
        const sharedBox = [
          makeBeer({ id: 's1', style: 'Quadrupel', abv: 10.5, ebc: 80, ibu: 30 }),
          makeBeer({ id: 's2', style: 'Hazy NEIPA', abv: 6.0, ebc: 0, ibu: 0 }),
        ];

        const classicFan = calculateBeerAge([
          { beer: sharedBox[0], review: makeReview({ id: 'cf1', beer: 's1', score: 9.5 }) },
          { beer: sharedBox[1], review: makeReview({ id: 'cf2', beer: 's2', score: 5.5 }) },
        ]);
        const modernFan = calculateBeerAge([
          { beer: sharedBox[0], review: makeReview({ id: 'mf1', beer: 's1', score: 5.5 }) },
          { beer: sharedBox[1], review: makeReview({ id: 'mf2', beer: 's2', score: 9.5 }) },
        ]);

        expect(classicFan!.age).toBeGreaterThan(modernFan!.age + 25);
        expect(classicFan!.dominantVibe).toBe('classic');
        expect(modernFan!.dominantVibe).toBe('modern');
        expect(classicFan!.traits).toContain('Houdt van klassiekers');
        expect(modernFan!.traits).toContain('Fan van modern craft');
      });

      it('adjusts beer age and traits based on tasting-note verbosity', () => {
        const beer = makeBeer({ id: 'b1', style: 'Blond', abv: 7.5, ibu: 25 });
        const verbose = calculateBeerAge([
          {
            beer,
            review: makeReview({
              id: 'rv',
              beer: 'b1',
              score: 8.0,
              comment:
                'Een schitterend gebalanceerd bier met tonen van rijpe peer, honing, zachte kruidigheid en een lange droge afdronk.',
            }),
          },
        ]);
        const terse = calculateBeerAge([
          {
            beer,
            review: makeReview({ id: 'rt', beer: 'b1', score: 8.0, comment: '' }),
          },
        ]);

        expect(verbose).not.toBeNull();
        expect(terse).not.toBeNull();
        expect(verbose!.age).toBeGreaterThan(terse!.age);
        expect(verbose!.traits).toContain('Uitgebreide proefnotities');
        expect(terse!.traits).toContain('Kort maar krachtig');
      });
    });

    describe('calculateEarliestBeer', () => {
      it('starts the beer day strictly at 00:00 in Europe/Amsterdam timezone', () => {
        // 2026-12-01T23:15:00Z = 2026-12-02 00:15 CET (Europe/Amsterdam)
        // 2026-12-02T09:30:00Z = 2026-12-02 10:30 CET
        const items = [
          {
            beer: makeBeer({ id: 'b_morning', name: 'Ochtend Blond' }),
            review: makeReview({
              id: 'r_m',
              beer: 'b_morning',
              created: '2026-12-02T09:30:00Z',
            }),
          },
          {
            beer: makeBeer({ id: 'b_midnight', name: 'Nacht Quadrupel' }),
            review: makeReview({
              id: 'r_n',
              beer: 'b_midnight',
              created: '2026-12-01T23:15:00Z',
            }),
          },
        ];

        const earliest = calculateEarliestBeer(items);
        expect(earliest).not.toBeNull();
        expect(earliest?.beer.id).toBe('b_midnight');
        expect(earliest?.formattedTime).toBe('00:15');
        expect(earliest?.hour).toBe(0);
        expect(earliest?.minute).toBe(15);
        expect(earliest?.label).toContain('Nachtbraker');
      });

      it('classifies morning beers accurately', () => {
        // 2026-12-05T09:05:00Z = 10:05 CET
        const earliest = calculateEarliestBeer([
          {
            beer: makeBeer({ id: 'b1' }),
            review: makeReview({ id: 'r1', beer: 'b1', created: '2026-12-05T09:05:00Z' }),
          },
        ]);
        expect(earliest?.formattedTime).toBe('10:05');
        expect(earliest?.label).toContain('Ochtendbiertje');
      });

      it('returns null when no valid timestamps exist', () => {
        expect(calculateEarliestBeer([])).toBeNull();
      });
    });

    describe('calculateDailyPace', () => {
      it('identifies peak days, tied peak days, and multi-beer days in Europe/Amsterdam', () => {
        const items = [
          // 5 Dec CET: 3 beers
          {
            beer: makeBeer({ id: 'b1', name: 'Sint Tripel' }),
            review: makeReview({ id: 'r1', beer: 'b1', created: '2026-12-05T16:00:00Z' }),
          },
          {
            beer: makeBeer({ id: 'b2', name: 'Sint Porter' }),
            review: makeReview({ id: 'r2', beer: 'b2', created: '2026-12-05T18:00:00Z' }),
          },
          {
            beer: makeBeer({ id: 'b3', name: 'Sint Quad' }),
            review: makeReview({ id: 'r3', beer: 'b3', created: '2026-12-05T21:00:00Z' }),
          },
          // 10 Dec CET: 3 beers (tied for peak! Note 23:30Z on 9 Dec = 00:30 CET on 10 Dec)
          {
            beer: makeBeer({ id: 'b4', name: 'Bier A' }),
            review: makeReview({ id: 'r4', beer: 'b4', created: '2026-12-09T23:30:00Z' }),
          },
          {
            beer: makeBeer({ id: 'b5', name: 'Bier B' }),
            review: makeReview({ id: 'r5', beer: 'b5', created: '2026-12-10T17:00:00Z' }),
          },
          {
            beer: makeBeer({ id: 'b6', name: 'Bier C' }),
            review: makeReview({ id: 'r6', beer: 'b6', created: '2026-12-10T20:00:00Z' }),
          },
          // 12 Dec CET: 2 beers
          {
            beer: makeBeer({ id: 'b7', name: 'Bier D' }),
            review: makeReview({ id: 'r7', beer: 'b7', created: '2026-12-12T18:00:00Z' }),
          },
          {
            beer: makeBeer({ id: 'b8', name: 'Bier E' }),
            review: makeReview({ id: 'r8', beer: 'b8', created: '2026-12-12T20:00:00Z' }),
          },
          // 15 Dec CET: 1 beer
          {
            beer: makeBeer({ id: 'b9', name: 'Bier F' }),
            review: makeReview({ id: 'r9', beer: 'b9', created: '2026-12-15T19:00:00Z' }),
          },
        ];

        const pace = calculateDailyPace(items);
        expect(pace).not.toBeNull();
        expect(pace?.activeDays).toBe(4);
        expect(pace?.averagePerActiveDay).toBeCloseTo(9 / 4, 2);
        expect(pace?.maxBeersInOneDay).toBe(3);
        expect(pace?.peakDays.map((d) => d.dateKey)).toEqual(['2026-12-05', '2026-12-10']);
        expect(pace?.multiBeerDaysCount).toBe(3);
        expect(pace?.multiBeerDays.map((d) => d.dateKey)).toEqual([
          '2026-12-05',
          '2026-12-10',
          '2026-12-12',
        ]);
      });
    });

    describe('calculateBeerBuddy', () => {
      it('requires at least 3 shared beers and ignores self', () => {
        const b1 = makeBeer({ id: 'b1' });
        const b2 = makeBeer({ id: 'b2' });
        const b3 = makeBeer({ id: 'b3' });

        const userItems = [
          { beer: b1, review: makeReview({ id: 'r1', beer: 'b1', user: 'u1', score: 8.0 }) },
          { beer: b2, review: makeReview({ id: 'r2', beer: 'b2', user: 'u1', score: 9.0 }) },
          { beer: b3, review: makeReview({ id: 'r3', beer: 'b3', user: 'u1', score: 7.0 }) },
        ];

        // u2 only shares 2 beers -> should NOT qualify
        const allReviews: Record<string, Review[]> = {
          b1: [
            userItems[0].review,
            makeReview({ id: 'r1_u2', beer: 'b1', user: 'u2', userName: 'Anna', score: 8.0 }),
          ],
          b2: [
            userItems[1].review,
            makeReview({ id: 'r2_u2', beer: 'b2', user: 'u2', userName: 'Anna', score: 9.0 }),
          ],
          b3: [userItems[2].review],
        };

        expect(calculateBeerBuddy('u1', userItems, allReviews)).toBeNull();
      });

      it('breaks ties deterministically by shared beers count and shared tags', () => {
        const b1 = makeBeer({ id: 'b1' });
        const b2 = makeBeer({ id: 'b2' });
        const b3 = makeBeer({ id: 'b3' });
        const b4 = makeBeer({ id: 'b4' });

        const userItems = [
          {
            beer: b1,
            review: makeReview({
              id: 'r1',
              beer: 'b1',
              user: 'u1',
              score: 8.0,
              taste_aroma: '🍋 Citrus',
            }),
          },
          { beer: b2, review: makeReview({ id: 'r2', beer: 'b2', user: 'u1', score: 8.0 }) },
          { beer: b3, review: makeReview({ id: 'r3', beer: 'b3', user: 'u1', score: 8.0 }) },
          { beer: b4, review: makeReview({ id: 'r4', beer: 'b4', user: 'u1', score: 8.0 }) },
        ];

        // u2 (3 shared beers, MAE 0) vs u3 (4 shared beers, MAE 0) -> u3 wins on sharedBeersCount
        const allReviews: Record<string, Review[]> = {
          b1: [
            userItems[0].review,
            makeReview({ id: 'u2_1', beer: 'b1', user: 'u2', userName: 'Anna', score: 8.0 }),
            makeReview({ id: 'u3_1', beer: 'b1', user: 'u3', userName: 'Bram', score: 8.0 }),
          ],
          b2: [
            userItems[1].review,
            makeReview({ id: 'u2_2', beer: 'b2', user: 'u2', userName: 'Anna', score: 8.0 }),
            makeReview({ id: 'u3_2', beer: 'b2', user: 'u3', userName: 'Bram', score: 8.0 }),
          ],
          b3: [
            userItems[2].review,
            makeReview({ id: 'u2_3', beer: 'b3', user: 'u2', userName: 'Anna', score: 8.0 }),
            makeReview({ id: 'u3_3', beer: 'b3', user: 'u3', userName: 'Bram', score: 8.0 }),
          ],
          b4: [
            userItems[3].review,
            makeReview({ id: 'u3_4', beer: 'b4', user: 'u3', userName: 'Bram', score: 8.0 }),
          ],
        };

        const buddy = calculateBeerBuddy('u1', userItems, allReviews);
        expect(buddy).not.toBeNull();
        expect(buddy?.userId).toBe('u3');
        expect(buddy?.matchPercentage).toBe(100);
        expect(buddy?.sharedBeersCount).toBe(4);
      });
    });

    describe('generosity edge cases & share text', () => {
      it('returns no_data when no other users reviewed the same beers', () => {
        const b1 = makeBeer({ id: 'b1' });
        const user: User = { id: 'u1', email: 'u1@test.nl', name: 'Tom', role: 'user' };
        const rev = makeReview({ id: 'r1', beer: 'b1', user: 'u1', score: 8.5 });

        const stats = calculateWrappedStats(user, [b1], { b1: rev }, { b1: [rev] });
        expect(stats.generosity.classification).toBe('no_data');
      });

      it('ignores beers without other reviewers when calculating generosity', () => {
        const b1 = makeBeer({ id: 'b1' });
        const b2 = makeBeer({ id: 'b2' });
        const user: User = { id: 'u1', email: 'u1@test.nl', name: 'Tom', role: 'user' };
        const r1 = makeReview({ id: 'r1', beer: 'b1', user: 'u1', score: 7.0 });
        const r2 = makeReview({ id: 'r2', beer: 'b2', user: 'u1', score: 9.0 });
        const other1 = makeReview({ id: 'o1', beer: 'b1', user: 'u2', score: 8.0 });

        const stats = calculateWrappedStats(
          user,
          [b1, b2],
          { b1: r1, b2: r2 },
          { b1: [r1, other1], b2: [r2] },
        );
        // Only b1 has another reviewer: user 7.0 vs community 8.0 => -1.0 (critical)
        expect(stats.generosity.userAverage).toBeCloseTo(7.0, 2);
        expect(stats.generosity.communityAverage).toBeCloseTo(8.0, 2);
        expect(stats.generosity.classification).toBe('critical');
      });

      it('builds share text including #1 beer and key highlights', () => {
        const b1 = makeBeer({ id: 'b1', name: 'Gouden Egel Tripel' });
        const user: User = { id: 'u1', email: 'u1@test.nl', name: 'Tom Proever', role: 'user' };
        const r1 = makeReview({
          id: 'r1',
          beer: 'b1',
          user: 'u1',
          score: 9.5,
          created: '2026-12-01T18:30:00.000Z',
        });

        const stats = calculateWrappedStats(user, [b1], { b1: r1 }, { b1: [r1] });
        const shareText = buildWrappedShareText(stats, '🏆 Top proever!');

        expect(shareText).toContain('Bier Adventbox Wrapped 2026');
        expect(shareText).not.toContain('Tom Proever');
        expect(shareText).toContain('#1 Bier: Gouden Egel Tripel (9,5)');
        expect(shareText).toContain('🏆 Top proever!');
      });

      it('attaches userScore to community highlights and most divisive beer when reviewed by user', () => {
        const b1 = makeBeer({ id: 'b1', name: 'Topper' });
        const b2 = makeBeer({ id: 'b2', name: 'Minder' });
        const user: User = { id: 'u1', email: 'u1@test.nl', name: 'Tom', role: 'user' };

        const r1 = makeReview({ id: 'r1', beer: 'b1', user: 'u1', score: 9.0 });
        const r2 = makeReview({ id: 'r2', beer: 'b2', user: 'u1', score: 5.5 });

        const allReviews: Record<string, Review[]> = {
          b1: [
            r1,
            makeReview({ id: 'o1', beer: 'b1', user: 'u2', score: 9.0 }),
            makeReview({ id: 'o2', beer: 'b1', user: 'u3', score: 8.5 }),
          ],
          b2: [
            r2,
            makeReview({ id: 'o3', beer: 'b2', user: 'u2', score: 3.0 }),
            makeReview({ id: 'o4', beer: 'b2', user: 'u3', score: 8.5 }),
          ],
        };

        const stats = calculateWrappedStats(user, [b1, b2], { b1: r1, b2: r2 }, allReviews);
        expect(stats.communityFavorite?.beer.id).toBe('b1');
        expect(stats.communityFavorite?.userScore).toBe(9.0);
        expect(stats.communityLeastFavorite?.beer.id).toBe('b2');
        expect(stats.communityLeastFavorite?.userScore).toBe(5.5);
        expect(stats.mostDivisive?.beer.id).toBe('b2');
        expect(stats.mostDivisive?.userScore).toBe(5.5);
      });

      it('computes preference-weighted EBC and adventDays longest-streak tiles', () => {
        const b1 = makeBeer({ id: 'b1', unlock_date: '2026-12-01 00:00:00.000Z', ebc: 12 });
        const b2 = makeBeer({ id: 'b2', unlock_date: '2026-12-02 00:00:00.000Z', ebc: 65 });
        const b3 = makeBeer({ id: 'b3', unlock_date: '2026-12-03 00:00:00.000Z', ebc: 70 });
        const b4 = makeBeer({ id: 'b4', unlock_date: '2026-12-04 00:00:00.000Z', ebc: 20 });
        const user: User = { id: 'u1', email: 'u1@test.nl', name: 'Tom', role: 'user' };

        // Day 1 late, Day 2 & 3 on-time (longest streak = 2), Day 4 missed
        const r1 = makeReview({
          id: 'r1',
          beer: 'b1',
          user: 'u1',
          score: 5.0,
          created: '2026-12-05T18:00:00.000Z',
        });
        const r2 = makeReview({
          id: 'r2',
          beer: 'b2',
          user: 'u1',
          score: 9.0,
          created: '2026-12-02T18:00:00.000Z',
        });
        const r3 = makeReview({
          id: 'r3',
          beer: 'b3',
          user: 'u1',
          score: 9.0,
          created: '2026-12-03T18:00:00.000Z',
        });

        const stats = calculateWrappedStats(
          user,
          [b1, b2, b3, b4],
          { b1: r1, b2: r2, b3: r3 },
          { b1: [r1], b2: [r2], b3: [r3] },
        );

        // High-rated dark beers (65 & 70 EBC) dominate soulColour EBC
        expect(stats.soulColour).not.toBeNull();
        expect(stats.soulColour!.ebc).toBeGreaterThan(55);

        const shareText = buildWrappedShareText(stats, 'Proost!');
        expect(shareText).toContain('Zielkleur:');
        expect(shareText).toContain('Bierleeftijd:');

        expect(stats.adventDays).toEqual([
          { day: 1, beerCount: 1, onTimeCount: 0, status: 'late', inLongestStreak: false },
          { day: 2, beerCount: 1, onTimeCount: 1, status: 'on-time', inLongestStreak: true },
          { day: 3, beerCount: 1, onTimeCount: 1, status: 'on-time', inLongestStreak: true },
          { day: 4, beerCount: 1, onTimeCount: 0, status: 'missed', inLongestStreak: false },
        ]);
      });

      it('groups multiple beers on the same calendar day into a single adventDays tile and day-based streak', () => {
        const b1 = makeBeer({ id: 'b1', unlock_date: '2026-12-01 00:00:00.000Z' });
        const b2a = makeBeer({ id: 'b2a', unlock_date: '2026-12-02 00:00:00.000Z' });
        const b2b = makeBeer({ id: 'b2b', unlock_date: '2026-12-02 00:00:00.000Z' });
        const user: User = { id: 'u1', email: 'u1@test.nl', name: 'Tom', role: 'user' };

        const r1 = makeReview({
          id: 'r1',
          beer: 'b1',
          user: 'u1',
          score: 8.0,
          created: '2026-12-01T19:00:00.000Z',
        });
        const r2a = makeReview({
          id: 'r2a',
          beer: 'b2a',
          user: 'u1',
          score: 8.5,
          created: '2026-12-02T19:00:00.000Z',
        });
        const r2b = makeReview({
          id: 'r2b',
          beer: 'b2b',
          user: 'u1',
          score: 7.5,
          created: '2026-12-04T19:00:00.000Z', // late
        });

        const stats = calculateWrappedStats(
          user,
          [b1, b2a, b2b],
          { b1: r1, b2a: r2a, b2b: r2b },
          { b1: [r1], b2a: [r2a], b2b: [r2b] },
        );

        // 3 beers across 2 calendar days -> 2 tiles, day 2 has beerCount 2 and partial status
        expect(stats.totalBeers).toBe(3);
        expect(stats.sameDayCount).toBe(2);
        expect(stats.longestSameDayStreak).toBe(2);
        expect(stats.adventDays).toEqual([
          { day: 1, beerCount: 1, onTimeCount: 1, status: 'on-time', inLongestStreak: true },
          { day: 2, beerCount: 2, onTimeCount: 1, status: 'partial', inLongestStreak: true },
        ]);
      });
    });
  });
});
