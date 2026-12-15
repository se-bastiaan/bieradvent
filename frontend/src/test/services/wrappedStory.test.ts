import { describe, it, expect } from 'vitest';
import { buildWrappedStoryCopy } from '@/services/wrappedStory';
import { mockBeers } from '../mocks/testData';
import type { WrappedStats } from '@/types';

function makeBaseStats(overrides: Partial<WrappedStats> = {}): WrappedStats {
  return {
    year: 2026,
    reviewedBeers: 24,
    totalBeers: 24,
    averageScore: 7.5,
    topFive: [
      { rank: 1, beer: mockBeers[0], userScore: 9.2, communityScore: 8.5, scoreDiff: 0.7 },
      { rank: 2, beer: mockBeers[1], userScore: 8.6, communityScore: 8.0, scoreDiff: 0.6 },
    ],
    lowestRated: { beer: mockBeers[2], userScore: 5.0, communityScore: 7.2 },
    tastingProfile: {
      mostUsedTag: { tag: 'Citrus', count: 10, percentage: 50 },
      topTags: [{ tag: 'Citrus', count: 10, percentage: 50 }],
      topCombination: { tags: ['Citrus', 'Hoppig'], count: 5 },
      totalTagsCount: 15,
      uniqueTagsCount: 4,
    },
    soulColour: {
      ebc: 28,
      hex: '#c35900',
      tier: 'amber',
      colourName: 'Warm Koperamber',
      vibeLabel: 'Amber & Kruidig',
      description: 'Karamel, gloed en karakter.',
      spectrumPercent: 32,
    },
    beerAge: {
      age: 34,
      personaTitle: 'Evenwichtige Bierliefhebber',
      personaDescription: 'Je schakelt moeiteloos.',
      dominantVibe: 'balanced',
      weightedAbv: 7.2,
      traits: ['Stijl-alleseter'],
    },
    communityFavorite: { beer: mockBeers[0], averageScore: 8.8, totalRatings: 10, userScore: 9.2 },
    communityLeastFavorite: {
      beer: mockBeers[3],
      averageScore: 5.2,
      totalRatings: 10,
      userScore: 7.0,
    },
    mostDivisive: {
      beer: mockBeers[4],
      standardDeviation: 2.1,
      minScore: 3.0,
      maxScore: 9.0,
      scoreRangeFormatted: '3,0 → 9,0',
      totalRatings: 10,
      userScore: 8.5,
    },
    punctuality: {
      medianDiffMs: -3600000,
      medianDiffHours: -1,
      formattedDuration: '1 uur',
      classification: 'early',
      fastest: null,
      slowest: null,
      comparableBeersCount: 10,
    },
    earliestBeer: {
      beer: mockBeers[5],
      formattedTime: '11:30',
      formattedDate: '6 december 2026',
      hour: 11,
      minute: 30,
      label: 'Ochtendbiertje ☀️',
      subtitle: 'Het is ergens ter wereld al vijf uur!',
    },
    dailyPace: {
      activeDays: 20,
      averagePerActiveDay: 1.2,
      maxBeersInOneDay: 3,
      peakDays: [
        {
          dateKey: '2026-12-14',
          formattedDate: '14 december 2026',
          count: 3,
          beers: [mockBeers[0], mockBeers[1], mockBeers[2]],
        },
      ],
      multiBeerDays: [],
      multiBeerDaysCount: 1,
    },
    sameDayCount: 18,
    longestSameDayStreak: 8,
    adventDays: [],
    isWareAdventist: false,
    generosity: {
      userAverage: 7.8,
      communityAverage: 7.2,
      diff: 0.6,
      classification: 'generous',
    },
    beerBuddy: {
      userId: 'u2',
      userName: 'Emma',
      matchPercentage: 92,
      averageScoreDiff: 0.4,
      sharedBeersCount: 20,
      sharedFavoriteBeer: { beer: mockBeers[0], userScore: 9.2, buddyScore: 9.0 },
    },
    hasReviews: true,
    ...overrides,
  };
}

describe('buildWrappedStoryCopy', () => {
  it('adapts the Act 1 taste opener verdict to the user average score', () => {
    const critic = buildWrappedStoryCopy(makeBaseStats({ averageScore: 5.6 }), 'Tom');
    expect(critic.tasteOpener.badge).toBe('Strengste jury');
    expect(critic.tasteOpener.body).toContain('5,6');

    const selective = buildWrappedStoryCopy(makeBaseStats({ averageScore: 6.4 }), 'Tom');
    expect(selective.tasteOpener.badge).toBe('Kritische proever');

    const balanced = buildWrappedStoryCopy(makeBaseStats({ averageScore: 7.5 }), 'Tom');
    expect(balanced.tasteOpener.badge).toBe('Fijnproever');

    const enthusiast = buildWrappedStoryCopy(makeBaseStats({ averageScore: 8.4 }), 'Tom');
    expect(enthusiast.tasteOpener.badge).toBe('Liefhebber pur sang');
  });

  it('reacts to contrarian vs crowd-aligned scores on lowestRated, mostDivisive, and communityLeast', () => {
    const copy = buildWrappedStoryCopy(makeBaseStats(), 'Tom');

    // lowestRated: user 5.0 vs community 7.2 -> calls out group score
    expect(copy.lowestRated.reaction).toContain('7,2');
    // mostDivisive: range 3..9 (mid 6), user 8.5 -> high side
    expect(copy.mostDivisive.userPositionText).toContain('hoge kant');
    // communityLeast: group 5.2, user 7.0 -> secretly liked it
    expect(copy.communityLeast.reaction).toContain('stiekem');
    // communityFavorite matches topFive[0] -> personal #1 match badge
    expect(copy.communityFavorite.personalBadge).toContain('ook jouw eigen #1');
  });

  it('tailors the Act 2 journey opener and dailyPace copy for Ware Adventist vs binge days vs steady pace', () => {
    const ware = buildWrappedStoryCopy(makeBaseStats({ isWareAdventist: true }), 'Tom');
    expect(ware.journeyOpener.teaser).toContain('discipline');
    expect(ware.streak.headline).toContain('Geen één gemist');

    const binge = buildWrappedStoryCopy(makeBaseStats(), 'Tom');
    expect(binge.journeyOpener.teaser).toContain('uit de hand');
    expect(binge.dailyPace.headline).toContain('14 december 2026');

    const steady = buildWrappedStoryCopy(
      makeBaseStats({
        longestSameDayStreak: 3,
        dailyPace: {
          activeDays: 24,
          averagePerActiveDay: 1,
          maxBeersInOneDay: 1,
          peakDays: [],
          multiBeerDays: [],
          multiBeerDaysCount: 0,
        },
      }),
      'Tom',
    );
    expect(steady.dailyPace.headline).toContain('maximaal 1 biertje per dag');
  });
});
