import type { Beer } from './beer';

export interface TopBeerItem {
  rank: number;
  beer: Beer;
  userScore: number;
  communityScore: number;
  scoreDiff: number; // userScore - communityScore
}

export interface LowestBeerItem {
  beer: Beer;
  userScore: number;
  communityScore: number;
}

export interface TastingTagCount {
  tag: string;
  count: number;
  percentage: number;
}

export interface TastingTagCombination {
  tags: [string, string];
  count: number;
}

export interface TastingProfile {
  mostUsedTag: TastingTagCount | null;
  topTags: TastingTagCount[];
  topCombination: TastingTagCombination | null;
  totalTagsCount: number;
  uniqueTagsCount: number;
}

export interface CommunityHighlightBeer {
  beer: Beer;
  averageScore: number;
  totalRatings: number;
  userScore?: number;
}

export interface DivisiveBeer {
  beer: Beer;
  standardDeviation: number;
  minScore: number;
  maxScore: number;
  scoreRangeFormatted: string; // e.g. "4,0 → 9,5"
  totalRatings: number;
  userScore?: number;
}

export type PunctualityClassification = 'early' | 'late' | 'insufficient_data';

export interface TimingExtremeBeer {
  beer: Beer;
  diffMs: number;
  formattedDuration: string;
}

export interface PunctualityStats {
  medianDiffMs: number;
  medianDiffHours: number;
  formattedDuration: string;
  classification: PunctualityClassification;
  fastest: TimingExtremeBeer | null;
  slowest: TimingExtremeBeer | null;
  comparableBeersCount: number;
}

export type GenerosityClassification = 'generous' | 'critical' | 'balanced' | 'no_data';

export interface GenerosityStats {
  userAverage: number;
  communityAverage: number; // excludes the users score
  diff: number; // userAverage - communityAverage
  classification: GenerosityClassification;
}

export type BeerAgeVibe = 'classic' | 'modern' | 'balanced';

export interface BeerAgeStats {
  age: number;
  personaTitle: string;
  personaDescription: string;
  dominantVibe: BeerAgeVibe;
  weightedAbv: number;
  traits: string[];
}

export type SoulColourTier =
  | 'bleek'
  | 'stro'
  | 'lichtblond'
  | 'blond'
  | 'geel'
  | 'goud'
  | 'amber'
  | 'koper'
  | 'bruin'
  | 'roodbruin'
  | 'donkerbruin'
  | 'zeer-donkerbruin'
  | 'zwart';

export interface SoulColourStats {
  ebc: number;
  hex: string;
  tier: SoulColourTier;
  colourName: string;
  vibeLabel: string;
  description: string;
  spectrumPercent: number;
}

export type AdventDayStatus = 'on-time' | 'partial' | 'late' | 'missed';

export interface AdventDayTile {
  day: number;
  beerCount: number;
  onTimeCount: number;
  status: AdventDayStatus;
  inLongestStreak: boolean;
}

export interface EarliestBeerStats {
  beer: Beer;
  formattedTime: string; // e.g. "00:18" or "11:42"
  formattedDate: string; // e.g. "6 december 2026"
  hour: number;
  minute: number;
  label: string;
  subtitle: string;
}

export interface DailyBeerCount {
  dateKey: string; // YYYY-MM-DD
  formattedDate: string;
  count: number;
  beers: Beer[];
}

export interface DailyPaceStats {
  activeDays: number;
  averagePerActiveDay: number;
  maxBeersInOneDay: number;
  peakDays: DailyBeerCount[];
  multiBeerDays: DailyBeerCount[];
  multiBeerDaysCount: number;
}

export interface SharedFavoriteBeer {
  beer: Beer;
  userScore: number;
  buddyScore: number;
}

export interface BeerBuddyStats {
  userId: string;
  userName: string;
  userAvatar?: string;
  matchPercentage: number;
  averageScoreDiff: number;
  sharedBeersCount: number;
  sharedFavoriteBeer: SharedFavoriteBeer | null;
}

export interface WrappedStats {
  year: number;
  reviewedBeers: number;
  totalBeers: number;
  averageScore: number;
  topFive: TopBeerItem[];
  lowestRated: LowestBeerItem | null;
  tastingProfile: TastingProfile;
  soulColour: SoulColourStats | null;
  beerAge: BeerAgeStats | null;
  communityFavorite: CommunityHighlightBeer | null;
  communityLeastFavorite: CommunityHighlightBeer | null;
  mostDivisive: DivisiveBeer | null;
  punctuality: PunctualityStats;
  earliestBeer: EarliestBeerStats | null;
  dailyPace: DailyPaceStats | null;
  sameDayCount: number;
  longestSameDayStreak: number;
  adventDays: AdventDayTile[];
  isWareAdventist: boolean;
  generosity: GenerosityStats;
  beerBuddy: BeerBuddyStats | null;
  hasReviews: boolean;
}
