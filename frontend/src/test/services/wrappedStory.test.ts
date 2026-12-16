import { describe, it, expect } from 'vitest';
import { buildWrappedStoryCopy } from '@/services/wrappedStory';
import { makeWrappedStats as makeBaseStats } from '../mocks/testData';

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
          averagePerActiveDay: 1,
          maxBeersInOneDay: 1,
          peakDays: [],
          multiBeerDays: [],
        },
      }),
      'Tom',
    );
    expect(steady.dailyPace.headline).toContain('maximaal 1 biertje per dag');
  });
});
