import type { WrappedStats } from '@/types';
import { formatScore } from './wrapped';
import { brandConfig } from './brand';
import { t } from '@/i18n';

export interface WrappedStoryCopy {
  intro: {
    greeting: string;
    body: string;
  };
  tasteChapter: {
    kicker: string;
    headline: string;
    teaser: string;
  };
  tasteOpener: {
    badge: string;
    headline: string;
    body: string;
    bridge: string;
  };
  topFive: {
    headline: string;
    subtitle: string;
    bridge: string;
  };
  lowestRated: {
    headline: string;
    subtitle: string;
    reaction: string;
  };
  tastingProfile: {
    headline: string;
    subtitle: string;
    bridge: string;
  };
  soulColour: {
    kicker: string;
    leadIn: string;
  };
  beerAge: {
    leadIn: string;
  };
  journeyOpener: {
    kicker: string;
    headline: string;
    teaser: string;
  };
  streak: {
    headline: string;
    reaction: string;
  };
  dailyPace: {
    headline: string;
    body: string;
  };
  earliestBeer: {
    leadIn: string;
  };
  punctuality: {
    leadIn: string;
    headline: string;
  };
  groupOpener: {
    kicker: string;
    headline: string;
    body: string;
  };
  generosity: {
    leadIn: string;
    headline: string;
    body: string;
  };
  beerBuddy: {
    leadIn: string;
  };
  mostDivisive: {
    leadIn: string;
    userPositionText: string | null;
  };
  communityLeast: {
    leadIn: string;
    reaction: string;
  };
  communityFavorite: {
    leadIn: string;
    personalBadge: string | null;
  };
}

export function buildWrappedStoryCopy(stats: WrappedStats, firstName: string): WrappedStoryCopy {
  const safeName = firstName || t('wrapped.defaultTasterName');
  const avgFormatted = formatScore(stats.averageScore);

  // Intro (spoiler-free!)
  const calendarDaysCount = stats.adventDays.length;
  const introBody =
    calendarDaysCount > 0 && stats.totalBeers > calendarDaysCount
      ? t('wrapped.story.introBodyMulti', { days: calendarDaysCount, beers: stats.totalBeers })
      : t('wrapped.story.introBodySingle', { beers: stats.totalBeers });
  const intro = {
    greeting: t('wrapped.story.introGreeting', { name: safeName }),
    body: introBody,
  };

  // Act 1 Chapter Opener: Jouw Smaak
  const tasteChapter = {
    kicker: t('wrapped.viewer.chapters.taste'),
    headline: t('wrapped.story.tasteChapterHeadline'),
    teaser: t('wrapped.story.tasteChapterTeaser'),
  };

  // Act 1 Opener: Critical vs. Enthusiastic Taste Verdict
  const openerTier =
    stats.averageScore >= 8.0
      ? 'high'
      : stats.averageScore >= 7.0
        ? 'good'
        : stats.averageScore >= 6.0
          ? 'mid'
          : 'low';
  const tasteOpener = {
    badge: t(`wrapped.story.tasteOpener.${openerTier}.badge`),
    headline: t(`wrapped.story.tasteOpener.${openerTier}.headline`),
    body: t(`wrapped.story.tasteOpener.${openerTier}.body`, {
      avg: avgFormatted,
      count: stats.reviewedBeers,
    }),
    bridge: t(`wrapped.story.tasteOpener.${openerTier}.bridge`),
  };

  // Top 5
  const top1 = stats.topFive[0];
  const top2 = stats.topFive[1];
  let topFiveHeadline = t('wrapped.story.topFive.defaultHeadline');
  if (top1 && top2 && top1.userScore - top2.userScore >= 0.8) {
    topFiveHeadline = t('wrapped.story.topFive.clearWinnerHeadline', {
      score: formatScore(top1.userScore),
    });
  } else if (top1) {
    topFiveHeadline = t('wrapped.story.topFive.singleWinnerHeadline');
  }
  const topFive = {
    headline: topFiveHeadline,
    subtitle: t('wrapped.story.topFive.subtitle'),
    bridge: stats.lowestRated
      ? t('wrapped.story.topFive.bridgeWithLowest')
      : t('wrapped.story.topFive.bridgeDefault'),
  };

  // Lowest Rated
  let lowestReaction = t('wrapped.story.lowestRated.reactionDefault');
  if (stats.lowestRated) {
    const { userScore, communityScore } = stats.lowestRated;
    if (communityScore > 0 && communityScore - userScore >= 1.0) {
      lowestReaction = t('wrapped.story.lowestRated.reactionGroupHigher', {
        score: formatScore(communityScore),
      });
    } else if (communityScore > 0 && communityScore < 6.0) {
      lowestReaction = t('wrapped.story.lowestRated.reactionGroupAgreed');
    }
  }
  const lowestRated = {
    headline: t('wrapped.story.lowestRated.headline'),
    subtitle: t('wrapped.story.lowestRated.subtitle'),
    reaction: lowestReaction,
  };

  // Tasting Profile
  const mostTag = stats.tastingProfile.mostUsedTag;
  const tastingProfile = {
    headline: mostTag
      ? t('wrapped.story.tastingProfile.headlineWithTag', { tag: mostTag.tag })
      : t('wrapped.story.tastingProfile.headlineDefault'),
    subtitle: mostTag
      ? t('wrapped.story.tastingProfile.subtitleWithTag', { percent: mostTag.percentage })
      : t('wrapped.story.tastingProfile.subtitleDefault'),
    bridge: stats.soulColour
      ? t('wrapped.story.tastingProfile.bridgeSoul')
      : stats.beerAge
        ? t('wrapped.story.tastingProfile.bridgeAge')
        : t('wrapped.story.tastingProfile.bridgeJourney'),
  };

  // Soul Colour
  const soulColour = {
    kicker: t('wrapped.story.soulColour.kicker'),
    leadIn: t('wrapped.story.soulColour.leadIn'),
  };

  // Beer Age
  const beerAge = {
    leadIn: stats.soulColour
      ? t('wrapped.story.beerAge.leadInWithSoul')
      : t('wrapped.story.beerAge.leadInDefault'),
  };

  // Act 2 Opener: Jouw Reis
  let journeyTeaser = t('wrapped.story.journeyOpener.teaserDefault');
  if (stats.isWareAdventist) {
    journeyTeaser = t('wrapped.story.journeyOpener.teaserWare');
  } else if (stats.dailyPace && stats.dailyPace.maxBeersInOneDay >= 3) {
    journeyTeaser = t('wrapped.story.journeyOpener.teaserPace');
  } else if (stats.longestSameDayStreak >= 7) {
    journeyTeaser = t('wrapped.story.journeyOpener.teaserStreak');
  }
  const journeyOpener = {
    kicker: t('wrapped.viewer.chapters.journey'),
    headline: t('wrapped.story.journeyOpener.headline'),
    teaser: journeyTeaser,
  };

  // Advent Streak
  let streakHeadline = t('wrapped.story.streak.defaultHeadline');
  let streakReaction = t('wrapped.story.streak.defaultReaction', { count: stats.sameDayCount });
  if (stats.isWareAdventist) {
    const daysLabel = stats.adventDays.length || stats.totalBeers;
    streakHeadline = t('wrapped.story.streak.wareHeadline', {
      days: daysLabel,
      beers: stats.totalBeers,
    });
    streakReaction = t('wrapped.story.streak.wareReaction');
  } else if (stats.longestSameDayStreak >= 7) {
    streakHeadline = t('wrapped.story.streak.longHeadline', { streak: stats.longestSameDayStreak });
    streakReaction = t('wrapped.story.streak.longReaction');
  }
  const streak = {
    headline: streakHeadline,
    reaction: streakReaction,
  };

  // Daily Pace
  let dailyPaceHeadline = t('wrapped.story.dailyPace.defaultHeadline');
  let dailyPaceBody = t('wrapped.story.dailyPace.defaultBody');
  if (stats.dailyPace) {
    const max = stats.dailyPace.maxBeersInOneDay;
    const peakDate = stats.dailyPace.peakDays[0]?.formattedDate;
    if (max === 1) {
      dailyPaceHeadline = t('wrapped.story.dailyPace.oneHeadline');
      dailyPaceBody = t('wrapped.story.dailyPace.oneBody');
    } else if (max >= 4 && peakDate) {
      dailyPaceHeadline = t('wrapped.story.dailyPace.highHeadline', { date: peakDate });
      dailyPaceBody = t('wrapped.story.dailyPace.highBody', {
        max,
        avg: formatScore(stats.dailyPace.averagePerActiveDay),
      });
    } else if (peakDate) {
      dailyPaceHeadline = t('wrapped.story.dailyPace.multiHeadline', { date: peakDate });
      dailyPaceBody = t('wrapped.story.dailyPace.multiBody', {
        max,
        avg: formatScore(stats.dailyPace.averagePerActiveDay),
      });
    }
  }
  const dailyPace = {
    headline: dailyPaceHeadline,
    body: dailyPaceBody,
  };

  // Earliest Beer
  const earliestBeer = {
    leadIn: t('wrapped.story.earliestBeerLeadIn'),
  };

  // Punctuality
  const punctuality = {
    leadIn: t('wrapped.story.punctuality.leadIn'),
    headline:
      stats.punctuality.classification === 'early'
        ? t('wrapped.story.punctuality.early')
        : t('wrapped.story.punctuality.late'),
  };

  // Act 3 Opener: Jij & De Groep
  const groupOpener = {
    kicker: t('wrapped.viewer.chapters.group'),
    headline: t('wrapped.story.groupOpener.headline'),
    body: t('wrapped.story.groupOpener.body', { brand: brandConfig.shortName }),
  };

  // Generosity
  let generosityHeadline = t('wrapped.story.generosity.balancedHeadline');
  let generosityBody = t('wrapped.story.generosity.balancedBody');
  if (stats.generosity.classification === 'generous') {
    generosityHeadline = t('wrapped.story.generosity.generousHeadline');
    generosityBody = t('wrapped.story.generosity.generousBody', {
      diff: formatScore(Math.abs(stats.generosity.diff)),
    });
  } else if (stats.generosity.classification === 'critical') {
    generosityHeadline = t('wrapped.story.generosity.criticalHeadline');
    generosityBody = t('wrapped.story.generosity.criticalBody', {
      diff: formatScore(Math.abs(stats.generosity.diff)),
    });
  }
  const generosity = {
    leadIn: t('wrapped.story.generosity.leadIn'),
    headline: generosityHeadline,
    body: generosityBody,
  };

  // Beer Buddy
  const beerBuddy = {
    leadIn: t('wrapped.story.beerBuddyLeadIn'),
  };

  // Most Divisive
  let userPositionText: string | null = null;
  if (stats.mostDivisive && stats.mostDivisive.userScore !== undefined) {
    const { minScore, maxScore, userScore } = stats.mostDivisive;
    const mid = (minScore + maxScore) / 2;
    const formatted = formatScore(userScore);
    if (userScore >= mid + 0.75) {
      userPositionText = t('wrapped.story.mostDivisive.high', { score: formatted });
    } else if (userScore <= mid - 0.75) {
      userPositionText = t('wrapped.story.mostDivisive.low', { score: formatted });
    } else {
      userPositionText = t('wrapped.story.mostDivisive.mid', { score: formatted });
    }
  }
  const mostDivisive = {
    leadIn: t('wrapped.story.mostDivisive.leadIn'),
    userPositionText,
  };

  // Community Least Favorite
  let communityLeastReaction = t('wrapped.story.communityLeast.reactionDefault');
  if (stats.communityLeastFavorite && stats.communityLeastFavorite.userScore !== undefined) {
    const { userScore, averageScore } = stats.communityLeastFavorite;
    if (userScore >= averageScore + 1.2) {
      communityLeastReaction = t('wrapped.story.communityLeast.reactionLiked', {
        score: formatScore(userScore),
      });
    } else if (userScore <= averageScore + 0.3) {
      communityLeastReaction = t('wrapped.story.communityLeast.reactionAgreed', {
        score: formatScore(userScore),
      });
    }
  }
  const communityLeast = {
    leadIn: t('wrapped.story.communityLeast.leadIn'),
    reaction: communityLeastReaction,
  };

  // Community Favorite (#1 Climax)
  let personalBadge: string | null = null;
  if (stats.communityFavorite) {
    if (stats.topFive[0]?.beer.id === stats.communityFavorite.beer.id) {
      personalBadge = t('wrapped.story.communityFavorite.alsoTop');
    } else if (stats.communityFavorite.userScore !== undefined) {
      personalBadge = t('wrapped.story.communityFavorite.yourScore', {
        score: formatScore(stats.communityFavorite.userScore),
      });
    }
  }
  const communityFavorite = {
    leadIn: t('wrapped.story.communityFavorite.leadIn'),
    personalBadge,
  };

  return {
    intro,
    tasteChapter,
    tasteOpener,
    topFive,
    lowestRated,
    tastingProfile,
    soulColour,
    beerAge,
    journeyOpener,
    streak,
    dailyPace,
    earliestBeer,
    punctuality,
    groupOpener,
    generosity,
    beerBuddy,
    mostDivisive,
    communityLeast,
    communityFavorite,
  };
}
