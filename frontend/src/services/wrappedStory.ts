import type { WrappedStats } from '@/types';
import { formatScore } from './wrapped';
import { brandConfig } from './brand';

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
  const safeName = firstName || 'Proever';
  const avgFormatted = formatScore(stats.averageScore);

  // Intro (spoiler-free!)
  const calendarDaysCount = stats.adventDays.length;
  const introBody =
    calendarDaysCount > 0 && stats.totalBeers > calendarDaysCount
      ? `${calendarDaysCount} dagen, ${stats.totalBeers} bieren — en elke slok vertelde iets over jou. Klaar om terug te kijken?`
      : `${stats.totalBeers} bieren, stuk voor stuk geproefd — en elke slok vertelde iets over jou. Klaar om terug te kijken?`;
  const intro = {
    greeting: `De advent zit erop, ${safeName}.`,
    body: introBody,
  };

  // Act 1 Chapter Opener: Jouw Smaak
  const tasteChapter = {
    kicker: 'Hoofdstuk 1 · Jouw Smaak',
    headline: 'Laten we beginnen bij waar het allemaal om draait: jouw smaak.',
    teaser: 'Wat liet je hart sneller kloppen — en wat liet je liever staan?',
  };

  // Act 1 Opener: Critical vs. Enthusiastic Taste Verdict (replaces redundant overview slide)
  let tasteOpener: WrappedStoryCopy['tasteOpener'];
  if (stats.averageScore >= 8.0) {
    tasteOpener = {
      badge: 'Liefhebber pur sang',
      headline: 'Deze doos was een schot in de roos.',
      body: `Met een gemiddelde van ${avgFormatted} over ${stats.reviewedBeers} bieren genoot je volop van de selectie.`,
      bridge: 'Toch staken er een paar écht met kop en schouders bovenuit…',
    };
  } else if (stats.averageScore >= 7.0) {
    tasteOpener = {
      badge: 'Fijnproever',
      headline: 'Je genoot zichtbaar — met oog voor kwaliteit.',
      body: `Met een gemiddelde van ${avgFormatted} over ${stats.reviewedBeers} bieren moest een bier wel echt iets meebrengen voor een topscore.`,
      bridge: 'Tijd om te zien welke bieren jouw hart veroverden…',
    };
  } else if (stats.averageScore >= 6.0) {
    tasteOpener = {
      badge: 'Kritische proever',
      headline: 'Jij geeft geen hoge cijfers cadeau.',
      body: `Een gemiddelde van ${avgFormatted} over ${stats.reviewedBeers} bieren laat zien dat jij streng keurt. Alleen echte uitblinkers kregen jouw goedkeuring.`,
      bridge: 'Des te mooier om te zien wie jouw top 5 haalde…',
    };
  } else {
    tasteOpener = {
      badge: 'Strengste jury',
      headline: 'Jij liet je niet zomaar omverblazen.',
      body: `Met een gemiddelde van ${avgFormatted} over ${stats.reviewedBeers} bieren lag de lat dit jaar torenhoog.`,
      bridge: 'Laten we kijken welke bieren wél indruk maakten…',
    };
  }

  // Top 5
  const top1 = stats.topFive[0];
  const top2 = stats.topFive[1];
  let topFiveHeadline = 'Jouw top 5 bieren';
  if (top1 && top2 && top1.userScore - top2.userScore >= 0.8) {
    topFiveHeadline = `Met een ${formatScore(top1.userScore)} liet één bier de rest achter zich.`;
  } else if (top1) {
    topFiveHeadline = 'Eén bier stal jouw hart.';
  }
  const topFive = {
    headline: topFiveHeadline,
    subtitle: 'Dit waren jouw absolute hoogtepunten uit de adventbox.',
    bridge: stats.lowestRated
      ? 'Maar niet elk deurtje was een voltreffer…'
      : 'En wat zeiden die keuzes over jouw smaak?',
  };

  // Lowest Rated
  let lowestReaction = 'Soms moet je een mindere proeven om de toppers extra te waarderen.';
  if (stats.lowestRated) {
    const { userScore, communityScore } = stats.lowestRated;
    if (communityScore > 0 && communityScore - userScore >= 1.0) {
      lowestReaction = `De groep gaf dit nog een ${formatScore(communityScore)}, maar jij was er snel klaar mee.`;
    } else if (communityScore > 0 && communityScore < 6.0) {
      lowestReaction = 'Geen zorgen: de rest van de groep liep er ook niet warm voor.';
    }
  }
  const lowestRated = {
    headline: 'Elke proever heeft een grens.',
    subtitle: 'Dit was jouw minst gewaardeerde bier van de advent.',
    reaction: lowestReaction,
  };

  // Tasting Profile
  const mostTag = stats.tastingProfile.mostUsedTag;
  const tastingProfile = {
    headline: mostTag
      ? `Eén smaak dook steeds weer op: ${mostTag.tag}.`
      : 'Jouw smaakprofiel in beeld.',
    subtitle: mostTag
      ? `In ${mostTag.percentage}% van jouw proefnotities kwam deze smaak terug.`
      : 'De aroma-tags die jij het vaakst aanklikte.',
    bridge: stats.soulColour
      ? 'Maar welke kleur heeft jouw bierziel eigenlijk…'
      : stats.beerAge
        ? 'Al die smaken en voorkeuren samen verraden iets bijzonders…'
        : 'Genoeg over smaak — hoe beleefde jij de reis?',
  };

  // Soul Colour
  const soulColour = {
    kicker: 'Jouw Zielkleur',
    leadIn:
      'Elke proever heeft een eigen bierziel. Op basis van jouw favorieten kleurt die van jou…',
  };

  // Beer Age
  const beerAge = {
    leadIn: stats.soulColour
      ? 'En hoe oud is die bierziel eigenlijk? Op basis van jouw favoriete stijlen en proefnotities…'
      : 'Op basis van jouw favoriete stijlen en proefnotities is jouw bierleeftijd…',
  };

  // Act 2 Opener: Jouw Reis
  let journeyTeaser = 'Op jouw eigen tempo, slok voor slok.';
  if (stats.isWareAdventist) {
    journeyTeaser = 'Spoiler: met ijzeren discipline.';
  } else if (stats.dailyPace && stats.dailyPace.maxBeersInOneDay >= 3) {
    journeyTeaser = 'Laten we zeggen: sommige dagen liepen iets uit de hand…';
  } else if (stats.longestSameDayStreak >= 7) {
    journeyTeaser = 'Je had de smaak — en het ritme — goed te pakken.';
  }
  const journeyOpener = {
    kicker: 'Hoofdstuk 2 · Jouw Reis',
    headline: 'Genoeg over smaak. Hóé dronk jij deze box eigenlijk leeg?',
    teaser: journeyTeaser,
  };

  // Advent Streak
  let streakHeadline = 'Jouw eigen ritme';
  let streakReaction = `Je opende ${stats.sameDayCount} keer op de adventdag zelf — de rest precies wanneer het jou uitkwam.`;
  if (stats.isWareAdventist) {
    const daysLabel = stats.adventDays.length || stats.totalBeers;
    streakHeadline = `${daysLabel} dagen. ${stats.totalBeers} bieren. Geen één gemist.`;
    streakReaction = 'Een legendarische prestatie!';
  } else if (stats.longestSameDayStreak >= 7) {
    streakHeadline = `${stats.longestSameDayStreak} dagen op rij op tijd!`;
    streakReaction = 'Een ijzersterke reeks van opeenvolgende proefdagen.';
  }
  const streak = {
    headline: streakHeadline,
    reaction: streakReaction,
  };

  // Daily Pace
  let dailyPaceHeadline = 'Jouw proeftempo';
  let dailyPaceBody = 'Zo verdeelde jij de bieren over december.';
  if (stats.dailyPace) {
    const max = stats.dailyPace.maxBeersInOneDay;
    const peakDate = stats.dailyPace.peakDays[0]?.formattedDate;
    if (max === 1) {
      dailyPaceHeadline = 'Keurig maximaal 1 biertje per dag.';
      dailyPaceBody = 'Geen enkele inhaalslag nodig gehad — puur gedoseerd genieten.';
    } else if (max >= 4 && peakDate) {
      dailyPaceHeadline = `Op ${peakDate} ging het gas erop!`;
      dailyPaceBody = `Maar liefst ${max} bieren op één dag — gemiddeld ${formatScore(stats.dailyPace.averagePerActiveDay)} per proefdag.`;
    } else if (peakDate) {
      dailyPaceHeadline = `Op ${peakDate} smaakte het naar meer.`;
      dailyPaceBody = `${max} bieren op één dag, en gemiddeld ${formatScore(stats.dailyPace.averagePerActiveDay)} per proefdag.`;
    }
  }
  const dailyPace = {
    headline: dailyPaceHeadline,
    body: dailyPaceBody,
  };

  // Earliest Beer
  const earliestBeer = {
    leadIn: 'En hoe vroeg ging de eerste kroonkurk eraf?',
  };

  // Punctuality
  const punctuality = {
    leadIn: 'Vergeleken met de rest van de groep was jij…',
    headline:
      stats.punctuality.classification === 'early'
        ? 'Een echte vroege vogel'
        : 'Een rustige genieter',
  };

  // Act 3 Opener: Jij & De Groep
  const groupOpener = {
    kicker: 'Hoofdstuk 3 · Jij & De Groep',
    headline: 'Je proefde niet alleen.',
    body: `Tijd om te zien hoe jouw smaak zich verhoudt tot de rest van de ${brandConfig.shortName}-groep.`,
  };

  // Generosity
  let generosityHeadline = 'Precies op één lijn met de groep';
  let generosityBody = 'Jouw gemiddelde komt vrijwel overeen met de rest van de proevers.';
  if (stats.generosity.classification === 'generous') {
    generosityHeadline = 'De optimist aan tafel';
    generosityBody = `Je gaf gemiddeld ${formatScore(Math.abs(stats.generosity.diff))} punten méér dan je mede-proevers.`;
  } else if (stats.generosity.classification === 'critical') {
    generosityHeadline = 'De kritische kenner';
    generosityBody = `Je gaf gemiddeld ${formatScore(Math.abs(stats.generosity.diff))} punten minder dan je mede-proevers.`;
  }
  const generosity = {
    leadIn: 'Was jij de optimist aan tafel, of de strenge criticus?',
    headline: generosityHeadline,
    body: generosityBody,
  };

  // Beer Buddy
  const beerBuddy = {
    leadIn: 'Ergens in de groep zat iemand met bijna precies dezelfde smaakpapillen als jij…',
  };

  // Most Divisive
  let userPositionText: string | null = null;
  if (stats.mostDivisive && stats.mostDivisive.userScore !== undefined) {
    const { minScore, maxScore, userScore } = stats.mostDivisive;
    const mid = (minScore + maxScore) / 2;
    const formatted = formatScore(userScore);
    if (userScore >= mid + 0.75) {
      userPositionText = `Jij zat aan de hoge kant (${formatted})`;
    } else if (userScore <= mid - 0.75) {
      userPositionText = `Jij zat aan de kritische kant (${formatted})`;
    } else {
      userPositionText = `Jij zat precies in het midden (${formatted})`;
    }
  }
  const mostDivisive = {
    leadIn: 'Over één bier werd de groep het totaal niet eens.',
    userPositionText,
  };

  // Community Least Favorite
  let communityLeastReaction = 'Over smaak valt niet te twisten — smaken verschillen gelukkig!';
  if (stats.communityLeastFavorite && stats.communityLeastFavorite.userScore !== undefined) {
    const { userScore, averageScore } = stats.communityLeastFavorite;
    if (userScore >= averageScore + 1.2) {
      communityLeastReaction = `En stiekem vond jij 'm met een ${formatScore(userScore)} best lekker!`;
    } else if (userScore <= averageScore + 0.3) {
      communityLeastReaction = `Met een ${formatScore(userScore)} was jij het helemaal met de groep eens.`;
    }
  }
  const communityLeast = {
    leadIn: 'En dan het bier dat de groep het minst kon bekoren…',
    reaction: communityLeastReaction,
  };

  // Community Favorite (#1 Climax)
  let personalBadge: string | null = null;
  if (stats.communityFavorite) {
    if (stats.topFive[0]?.beer.id === stats.communityFavorite.beer.id) {
      personalBadge = 'En jawel — ook jouw eigen #1! 🏆';
    } else if (stats.communityFavorite.userScore !== undefined) {
      personalBadge = `Jij gaf 'm zelf een ${formatScore(stats.communityFavorite.userScore)}`;
    }
  }
  const communityFavorite = {
    leadIn: 'Er kan er maar één de kroon dragen. Het favoriete bier van de hele groep…',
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
