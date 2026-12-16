import type { Beer, User, Review, WrappedStats } from '@/types';

export const mockUsers: Record<string, User> = {
  admin: {
    id: 'usr_admin',
    email: 'bierista@example.com',
    name: 'Bierista Admin',
    role: 'admin',
    created: '2026-11-01T10:00:00.000Z',
    updated: '2026-11-01T10:00:00.000Z',
  },
  user1: {
    id: 'usr_tom',
    email: 'tom@example.com',
    name: 'Tom Proever',
    role: 'user',
    created: '2026-11-15T12:00:00.000Z',
    updated: '2026-11-15T12:00:00.000Z',
  },
  user2: {
    id: 'usr_emma',
    email: 'emma@example.com',
    name: 'Emma Smaakmaker',
    role: 'user',
    created: '2026-11-20T14:30:00.000Z',
    updated: '2026-11-20T14:30:00.000Z',
  },
};

export const mockBeers: Beer[] = Array.from({ length: 24 }, (_, i) => {
  const day = i + 1;
  const dayStr = day.toString().padStart(2, '0');
  return {
    id: `beer_${dayStr}`,
    unlock_date: `2026-12-${dayStr} 00:00:00.000Z`,
    name: `Advent Bier #${day}`,
    brewery: day % 2 === 0 ? 'Brouwerij De Egel' : 'Noorderbrouwers',
    style: day % 3 === 0 ? 'Tripel' : day % 2 === 0 ? 'Stout' : 'IPA',
    abv: 5.5 + (day % 5) * 0.8,
    ibu: 20 + day * 2,
    ebc: 10 + day * 3,
    serving_temp: '6-8°C',
    tasting_notes: 'Kruidig, toetsen van karamel en citrus.',
    image: `beer_${dayStr}.png`,
    description: `<p>Het heerlijke bier van dag ${day}.</p>`,
    created: '2026-11-01T10:00:00.000Z',
    updated: '2026-11-01T10:00:00.000Z',
  };
});

export const mockReviews: Review[] = [
  {
    id: 'rev_1',
    beer: 'beer_01',
    user: 'usr_emma',
    userName: 'Emma Smaakmaker',
    score: 8.5,
    comment: 'Fantastische fruitige opening van de kalender!',
    taste_aroma: 'Citrus, mango, fijne hopbitterheid.',
    created: '2026-12-01T19:00:00.000Z',
    updated: '2026-12-01T19:00:00.000Z',
  },
  {
    id: 'rev_2',
    beer: 'beer_01',
    user: 'usr_admin',
    userName: 'Bierista Admin',
    score: 9.0,
    comment: 'Uitstekende balans, mooie schuimkraag.',
    taste_aroma: 'Bloemig en hoppig.',
    created: '2026-12-01T20:00:00.000Z',
    updated: '2026-12-01T20:00:00.000Z',
  },
  {
    id: 'rev_3',
    beer: 'beer_02',
    user: 'usr_emma',
    userName: 'Emma Smaakmaker',
    score: 7.0,
    comment: 'Lekkere moutige smaak, tikje zoet.',
    taste_aroma: 'Koffie en chocolade.',
    created: '2026-12-02T19:30:00.000Z',
    updated: '2026-12-02T19:30:00.000Z',
  },
];

export function makeWrappedStats(overrides: Partial<WrappedStats> = {}): WrappedStats {
  return {
    year: 2026,
    reviewedBeers: 24,
    totalBeers: 24,
    averageScore: 7.5,
    topFive: [
      { rank: 1, beer: mockBeers[0], userScore: 9.2, communityScore: 8.5, scoreDiff: 0.7 },
      { rank: 2, beer: mockBeers[1], userScore: 8.6, communityScore: 8.0, scoreDiff: 0.6 },
      { rank: 3, beer: mockBeers[2], userScore: 8.5, communityScore: 7.9, scoreDiff: 0.6 },
    ],
    lowestRated: { beer: mockBeers[2], userScore: 5.0, communityScore: 7.2 },
    tastingProfile: {
      mostUsedTag: { tag: 'Citrus', count: 10, percentage: 50 },
      topTags: [{ tag: 'Citrus', count: 10, percentage: 50 }],
      topCombination: { tags: ['Citrus', 'Hoppig'], count: 5 },
    },
    soulColour: {
      ebc: 28,
      hex: '#c35900',
      colourName: 'Koperen Amber',
      vibeLabel: 'Amber & Kruidig',
      description: 'Karamel, warmte en karakter.',
      spectrumPercent: 39,
    },
    beerAge: {
      age: 42,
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
      totalRatings: 10,
      userScore: 8.5,
    },
    punctuality: {
      formattedDuration: '1 uur',
      classification: 'early',
      fastest: null,
      slowest: null,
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
