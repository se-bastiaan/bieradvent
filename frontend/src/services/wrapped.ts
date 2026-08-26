import type {
  Beer,
  Review,
  User,
  WrappedStats,
  TopBeerItem,
  LowestBeerItem,
  TastingProfile,
  TastingTagCount,
  TastingTagCombination,
  CommunityHighlightBeer,
  DivisiveBeer,
  PunctualityStats,
  TimingExtremeBeer,
  GenerosityStats,
  PunctualityClassification,
  GenerosityClassification,
} from '@/types';

/**
 * Determines dynamic year of the Wrapped edition from beer unlock dates or current year using Temporal.
 */
export function getWrappedYear(beers: Beer[]): number {
  if (!beers || beers.length === 0) {
    return Temporal.Now.zonedDateTimeISO('Europe/Amsterdam').year;
  }

  const instant = Temporal.Instant.from(beers[0].unlock_date);
  return instant.toZonedDateTimeISO('Europe/Amsterdam').year;
}

/**
 * Format numeric score with Dutch comma separator (e.g. 8.7 -> "8,7").
 */
export function formatScore(score: number, decimals: number = 1): string {
  if (isNaN(score) || !isFinite(score)) return '0,0';
  return Number(score).toLocaleString('nl-NL', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Format score difference with sign and Dutch comma (e.g. +1.2 -> "+1,2", -0.5 -> "-0,5", 0 -> "0,0").
 */
export function formatScoreDiff(diff: number, decimals: number = 1): string {
  if (isNaN(diff) || !isFinite(diff)) return '0,0';
  const prefix = diff > 0.001 ? '+' : '';
  return prefix + formatScore(diff, decimals);
}

/**
 * Format millisecond duration into natural Dutch phrasing:
 * e.g. "1 dag en 3 uur", "8 uur", "45 minuten", "1 minuut".
 */
export function formatDurationDutch(ms: number): string {
  const absMs = Math.abs(ms);
  const totalMinutes = Math.round(absMs / (1000 * 60));
  const totalHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;
  const days = Math.floor(totalHours / 24);
  const remainingHours = totalHours % 24;

  if (days >= 1) {
    if (remainingHours === 0) {
      return days === 1 ? '1 dag' : `${days} dagen`;
    }
    const dayStr = days === 1 ? '1 dag' : `${days} dagen`;
    const hourStr = remainingHours === 1 ? '1 uur' : `${remainingHours} uur`;
    return `${dayStr} en ${hourStr}`;
  }

  if (totalHours >= 1) {
    if (remainingMinutes === 0) {
      return totalHours === 1 ? '1 uur' : `${totalHours} uur`;
    }
    // Only add minutes if under 6 hours for cleaner display
    if (totalHours <= 5) {
      const hourStr = totalHours === 1 ? '1 uur' : `${totalHours} uur`;
      const minStr = remainingMinutes === 1 ? '1 minuut' : `${remainingMinutes} minuten`;
      return `${hourStr} en ${minStr}`;
    }
    return totalHours === 1 ? '1 uur' : `${totalHours} uur`;
  }

  if (totalMinutes <= 1) {
    return '1 minuut';
  }

  return `${totalMinutes} minuten`;
}

/**
 * Calculates sample standard deviation for a set of numeric scores.
 * Formula: s = sqrt( sum((x_i - mean)^2) / (N - 1) )
 */
export function calculateSampleStandardDeviation(scores: number[]): number {
  if (!scores || scores.length < 2) return 0;
  const n = scores.length;
  const mean = scores.reduce((sum, val) => sum + val, 0) / n;
  const sumSquaredDiffs = scores.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0);
  return Math.sqrt(sumSquaredDiffs / (n - 1));
}


function getBeerCommunityStats(allReviewsByBeer: Record<string, Review[]>, beerId: string, excludeUserId?: string) {
  const reviews = (allReviewsByBeer[beerId] ?? []).filter(
    (review) => review.user !== excludeUserId,
  ) || [];
  if (reviews.length === 0) {
    return { count: 0, average: 0, scores: [] as number[], reviews };
  }
  const scores = reviews.map((r) => Number(r.score) || 0);
  const sum = scores.reduce((a, b) => a + b, 0);
  return {
    count: reviews.length,
    average: sum / reviews.length,
    scores,
    reviews,
  };
}

/**
 * Calculates the median value of a numeric array.
 */
export function calculateMedian(numbers: number[]): number {
  if (!numbers || numbers.length === 0) return 0;
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 !== 0) {
    return sorted[mid];
  }
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Calculates the complete WrappedStats for a given user.
 */
export function calculateWrappedStats(
  currentUser: User | null,
  beers: Beer[],
  userReviewsByBeer: Record<string, Review>,
  allReviewsByBeer: Record<string, Review[]>,
): WrappedStats {
  const year = getWrappedYear(beers);
  const totalBeers = beers.length;
  const userId = currentUser?.id;

  // 1. User reviews list mapped to beers
  const userReviewedBeers = beers.reduce<{ beer: Beer; review: Review }[]>((acc, beer) => {
    const rev = userReviewsByBeer[beer.id];
    if (rev && typeof rev.score === 'number' && !isNaN(rev.score)) {
      acc.push({ beer, review: rev });
    }
    return acc;
  }, []);

  const reviewedBeersCount = userReviewedBeers.length;
  const hasReviews = reviewedBeersCount > 0;

  // 2. User Average Score
  const userAverageScore = hasReviews
    ? userReviewedBeers.reduce((sum, item) => sum + Number(item.review.score), 0) /
    reviewedBeersCount
    : 0;

  // 3. User Top 5
  // Deterministic tie-breaking:
  // 1. User score descending
  // 2. Community average descending
  // 3. Beer unlock date / day ascending
  // 4. Beer name ascending
  const topFive: TopBeerItem[] = [...userReviewedBeers]
    .sort((a, b) => {
      const scoreDiff = Number(b.review.score) - Number(a.review.score);
      if (Math.abs(scoreDiff) > 0.001) return scoreDiff;

      const commA = getBeerCommunityStats(allReviewsByBeer, a.beer.id).average;
      const commB = getBeerCommunityStats(allReviewsByBeer, b.beer.id).average;
      if (Math.abs(commB - commA) > 0.001) return commB - commA;

      const dateComp = (a.beer.unlock_date || '').localeCompare(b.beer.unlock_date || '');
      if (dateComp !== 0) return dateComp;

      return a.beer.name.localeCompare(b.beer.name);
    })
    .slice(0, 5)
    .map((item, index) => {
      const commAvg = getBeerCommunityStats(allReviewsByBeer, item.beer.id).average;
      const userScore = Number(item.review.score);
      return {
        rank: index + 1,
        beer: item.beer,
        userScore,
        communityScore: commAvg,
        scoreDiff: userScore - commAvg,
      };
    });

  // 4. User Lowest Rated ("Nope")
  // Deterministic tie-breaking:
  // 1. User score ascending
  // 2. Community average ascending
  // 3. Beer unlock date ascending
  // 4. Beer name ascending
  let lowestRated: LowestBeerItem | null = null;
  if (hasReviews) {
    const sortedLowest = [...userReviewedBeers].sort((a, b) => {
      const scoreDiff = Number(a.review.score) - Number(b.review.score);
      if (Math.abs(scoreDiff) > 0.001) return scoreDiff;

      const commA = getBeerCommunityStats(allReviewsByBeer, a.beer.id).average;
      const commB = getBeerCommunityStats(allReviewsByBeer, b.beer.id).average;
      if (Math.abs(commA - commB) > 0.001) return commA - commB;

      const dateComp = (a.beer.unlock_date || '').localeCompare(b.beer.unlock_date || '');
      if (dateComp !== 0) return dateComp;

      return a.beer.name.localeCompare(b.beer.name);
    });

    const lowestItem = sortedLowest[0];
    const commAvg = getBeerCommunityStats(allReviewsByBeer, lowestItem.beer.id).average;
    lowestRated = {
      beer: lowestItem.beer,
      userScore: Number(lowestItem.review.score),
      communityScore: commAvg,
    };
  }

  // 5. Tasting Profile (from user's taste_aroma field)
  const tagCountsMap: Record<string, number> = {};
  const pairCountsMap: Record<string, { tags: [string, string]; count: number }> = {};
  let totalTagsMentioned = 0;
  let userReviewsWithTagsCount = 0;

  userReviewedBeers.forEach(({ review }) => {
    if (!review.taste_aroma) return;
    const tags = review.taste_aroma
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    if (tags.length > 0) {
      userReviewsWithTagsCount++;
      const uniqueTagsInReview = Array.from(new Set(tags));
      uniqueTagsInReview.forEach((tag) => {
        tagCountsMap[tag] = (tagCountsMap[tag] || 0) + 1;
        totalTagsMentioned++;
      });

      // Track pair combinations
      if (uniqueTagsInReview.length >= 2) {
        for (let i = 0; i < uniqueTagsInReview.length; i++) {
          for (let j = i + 1; j < uniqueTagsInReview.length; j++) {
            const pair = [uniqueTagsInReview[i], uniqueTagsInReview[j]].sort() as [string, string];
            const key = `${pair[0]}|||${pair[1]}`;
            if (!pairCountsMap[key]) {
              pairCountsMap[key] = { tags: pair, count: 0 };
            }
            pairCountsMap[key].count++;
          }
        }
      }
    }
  });

  const sortedTags: TastingTagCount[] = Object.entries(tagCountsMap)
    .map(([tag, count]) => ({
      tag,
      count,
      percentage: userReviewsWithTagsCount > 0 ? Math.round((count / userReviewsWithTagsCount) * 100) : 0,
    }))
    .sort((a, b) => {
      const diff = b.count - a.count;
      if (diff !== 0) return diff;
      return a.tag.localeCompare(b.tag);
    });

  const topTags = sortedTags.slice(0, 5);
  const mostUsedTag = topTags.length > 0 ? topTags[0] : null;

  const sortedPairs = Object.values(pairCountsMap).sort((a, b) => {
    const diff = b.count - a.count;
    if (diff !== 0) return diff;
    return a.tags.join('').localeCompare(b.tags.join(''));
  });
  const topCombination: TastingTagCombination | null = sortedPairs.length > 0 ? sortedPairs[0] : null;

  const tastingProfile: TastingProfile = {
    mostUsedTag,
    topTags,
    topCombination,
    totalTagsCount: totalTagsMentioned,
    uniqueTagsCount: sortedTags.length,
  };

  // 6 & 7. Community Favorite & Least Favorite (require >= 3 ratings)
  const beersWithMin3Ratings: Array<{
    beer: Beer;
    stats: ReturnType<typeof getBeerCommunityStats>;
  }> = [];

  beers.forEach((beer) => {
    const stats = getBeerCommunityStats(allReviewsByBeer, beer.id);
    if (stats.count >= 3) {
      beersWithMin3Ratings.push({ beer, stats });
    }
  });

  let communityFavorite: CommunityHighlightBeer | null = null;
  let communityLeastFavorite: CommunityHighlightBeer | null = null;

  if (beersWithMin3Ratings.length > 0) {
    // Favorite (highest average)
    const sortedFav = [...beersWithMin3Ratings].sort((a, b) => {
      const avgDiff = b.stats.average - a.stats.average;
      if (Math.abs(avgDiff) > 0.001) return avgDiff;
      if (b.stats.count !== a.stats.count) return b.stats.count - a.stats.count;
      return (a.beer.unlock_date || '').localeCompare(b.beer.unlock_date || '');
    });

    communityFavorite = {
      beer: sortedFav[0].beer,
      averageScore: sortedFav[0].stats.average,
      totalRatings: sortedFav[0].stats.count,
    };

    // Least favorite (lowest average)
    const sortedLeast = [...beersWithMin3Ratings].sort((a, b) => {
      const avgDiff = a.stats.average - b.stats.average;
      if (Math.abs(avgDiff) > 0.001) return avgDiff;
      if (b.stats.count !== a.stats.count) return b.stats.count - a.stats.count;
      return (a.beer.unlock_date || '').localeCompare(b.beer.unlock_date || '');
    });

    communityLeastFavorite = {
      beer: sortedLeast[0].beer,
      averageScore: sortedLeast[0].stats.average,
      totalRatings: sortedLeast[0].stats.count,
    };
  }

  // 8. Most Divisive Beer (highest sample standard deviation, >= 3 ratings)
  let mostDivisive: DivisiveBeer | null = null;
  if (beersWithMin3Ratings.length > 0) {
    const divisiveList: DivisiveBeer[] = beersWithMin3Ratings.map((item) => {
      const stdDev = calculateSampleStandardDeviation(item.stats.scores);
      const minScore = Math.min(...item.stats.scores);
      const maxScore = Math.max(...item.stats.scores);
      return {
        beer: item.beer,
        standardDeviation: stdDev,
        minScore,
        maxScore,
        scoreRangeFormatted: `${formatScore(minScore)} → ${formatScore(maxScore)}`,
        totalRatings: item.stats.count,
      };
    });

    divisiveList.sort((a, b) => {
      const devDiff = b.standardDeviation - a.standardDeviation;
      if (Math.abs(devDiff) > 0.001) return devDiff;
      const rangeDiff = b.maxScore - b.minScore - (a.maxScore - a.minScore);
      if (Math.abs(rangeDiff) > 0.001) return rangeDiff;
      if (b.totalRatings !== a.totalRatings) return b.totalRatings - a.totalRatings;
      return (a.beer.unlock_date || '').localeCompare(b.beer.unlock_date || '');
    });

    mostDivisive = divisiveList[0];
  }

  // 9. Advent Punctuality
  // Per-beer: user timestamp - median of OTHER users' timestamps (excluding current user)
  const punctualityDiffs: Array<{ beer: Beer; diffMs: number }> = [];

  userReviewedBeers.forEach(({ beer, review }) => {
    const allBeerReviews = allReviewsByBeer[beer.id] || [];
    // Exclude current user's review
    const otherReviews = allBeerReviews.filter((r) => r.id !== review.id && (!userId || r.user !== userId));
    if (otherReviews.length === 0) return;

    const userTime = Temporal.Instant.from(review.created).epochMilliseconds;
    const otherTimes = otherReviews
      .map((r) => Temporal.Instant.from(r.created).epochMilliseconds)
      .filter((t) => t > 0);

    if (userTime === 0 || otherTimes.length === 0) return;

    const medianOtherTime = calculateMedian(otherTimes);
    const diffMs = userTime - medianOtherTime;
    punctualityDiffs.push({ beer, diffMs });
  });

  let punctuality: PunctualityStats;
  if (punctualityDiffs.length === 0) {
    punctuality = {
      medianDiffMs: 0,
      medianDiffHours: 0,
      formattedDuration: 'Geen vergelijkbare data',
      classification: 'insufficient_data',
      fastest: null,
      slowest: null,
      comparableBeersCount: 0,
    };
  } else {
    const diffValues = punctualityDiffs.map((p) => p.diffMs);
    const medianDiffMs = calculateMedian(diffValues);
    const medianDiffHours = medianDiffMs / (1000 * 60 * 60);

    let classification: PunctualityClassification = 'exact';
    // More than 5 minutes earlier -> early
    if (medianDiffMs <= 60 * 1000) {
      classification = 'early';
    } else if (medianDiffMs > 60 * 1000) {
      classification = 'late';
    }

    const formattedDuration = formatDurationDutch(Math.abs(medianDiffMs));

    // Furthest ahead (most negative diff)
    const fastestTasting = [...punctualityDiffs].sort((a, b) => a.diffMs - b.diffMs);
    const furthestAheadItem = fastestTasting[0];
    const furthestAhead: TimingExtremeBeer | null = {
          beer: furthestAheadItem.beer,
          diffMs: furthestAheadItem.diffMs,
          formattedDuration: formatDurationDutch(Math.abs(furthestAheadItem.diffMs)),
        };

    // Furthest behind (most positive diff)
    const sortedBehind = [...punctualityDiffs].sort((a, b) => b.diffMs - a.diffMs);
    const furthestBehindItem = sortedBehind[0];
    const furthestBehind: TimingExtremeBeer | null = {
          beer: furthestBehindItem.beer,
          diffMs: furthestBehindItem.diffMs,
          formattedDuration: formatDurationDutch(Math.abs(furthestBehindItem.diffMs)),
        };

    punctuality = {
      medianDiffMs,
      medianDiffHours,
      formattedDuration,
      classification,
      fastest: furthestAhead,
      slowest: furthestBehind,
      comparableBeersCount: punctualityDiffs.length,
    };
  }

  // 10. Same-Day Advent Streak
  // Compare review date with beer's unlock_date in Europe/Amsterdam timezone
  const sortedBeersByDate = [...beers].sort((a, b) =>
    (a.unlock_date || '').localeCompare(b.unlock_date || ''),
  );

  let sameDayCount = 0;
  let currentStreak = 0;
  let longestSameDayStreak = 0;

  sortedBeersByDate.forEach((beer) => {
    const userRev = userReviewsByBeer[beer.id];
    let isOnTime = false;

    if (userRev && userRev.created && beer.unlock_date) {
      const reviewDate = Temporal.Instant.from(userRev.created).toZonedDateTimeISO(
        'Europe/Amsterdam'
      ).toPlainDate();
      const unlockDate = Temporal.Instant.from(beer.unlock_date)
        .toZonedDateTimeISO('Europe/Amsterdam')
        .toPlainDate();
      if (reviewDate.equals(unlockDate)) {
        isOnTime = true;
      }
    }

    if (isOnTime) {
      sameDayCount++;
      currentStreak++;
      if (currentStreak > longestSameDayStreak) {
        longestSameDayStreak = currentStreak;
      }
    } else {
      currentStreak = 0;
    }
  });

  const isWareAdventist = totalBeers === 24 && sameDayCount === 24 && longestSameDayStreak === 24;

  // 11. You vs the crowd (Generosity)
  // Compare user's average score with community average
  let generosity: GenerosityStats;
  if (!hasReviews) {
    generosity = {
      userAverage: 0,
      communityAverage: 0,
      diff: 0,
      classification: 'no_data',
    };
  } else {
    let communitySum = 0;
    userReviewedBeers.forEach(({ beer }) => {
      const comm = getBeerCommunityStats(allReviewsByBeer, beer.id, userId).average;
      communitySum += comm;
    });
    const communityAverage = communitySum / reviewedBeersCount;
    const diff = userAverageScore - communityAverage;

    let classification: GenerosityClassification = 'balanced';
    if (diff > 0.2) {
      classification = 'generous';
    } else if (diff < -0.2) {
      classification = 'critical';
    }

    generosity = {
      userAverage: userAverageScore,
      communityAverage: communityAverage,
      diff,
      classification,
    };
  }

  return {
    year,
    reviewedBeers: reviewedBeersCount,
    totalBeers,
    averageScore: userAverageScore,
    topFive,
    lowestRated,
    tastingProfile,
    communityFavorite,
    communityLeastFavorite,
    mostDivisive,
    punctuality,
    sameDayCount,
    longestSameDayStreak,
    isWareAdventist,
    generosity,
    hasReviews,
  };
}
