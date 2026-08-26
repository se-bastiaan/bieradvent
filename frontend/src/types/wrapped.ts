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
}

export interface DivisiveBeer {
  beer: Beer;
  standardDeviation: number;
  minScore: number;
  maxScore: number;
  scoreRangeFormatted: string; // e.g. "4,0 → 9,5"
  totalRatings: number;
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

export interface WrappedStats {
  year: number;
  reviewedBeers: number;
  totalBeers: number;
  averageScore: number;
  topFive: TopBeerItem[];
  lowestRated: LowestBeerItem | null;
  tastingProfile: TastingProfile;
  communityFavorite: CommunityHighlightBeer | null;
  communityLeastFavorite: CommunityHighlightBeer | null;
  mostDivisive: DivisiveBeer | null;
  punctuality: PunctualityStats;
  sameDayCount: number;
  longestSameDayStreak: number;
  isWareAdventist: boolean;
  generosity: GenerosityStats;
  hasReviews: boolean;
}
