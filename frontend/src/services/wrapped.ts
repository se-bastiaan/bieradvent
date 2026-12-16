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
  BeerAgeStats,
  BeerAgeVibe,
  SoulColourStats,
  AdventDayTile,
  EarliestBeerStats,
  DailyBeerCount,
  DailyPaceStats,
  BeerBuddyStats,
  SharedFavoriteBeer,
} from '@/types';
import {
  parseToPlainDate,
  parseToZonedDateTime,
  getBeerDateKey,
  getWrappedYear,
  formatDate,
  compareBeerUnlockDates,
} from '@/services/dates';
import { convertEbcToHex } from '@/services/ebcColor';
import { brandConfig } from '@/services/brand';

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

function getBeerCommunityStats(
  allReviewsByBeer: Record<string, Review[]>,
  beerId: string,
  excludeUserId?: string,
) {
  const reviews =
    (allReviewsByBeer[beerId] ?? []).filter((review) => review.user !== excludeUserId) || [];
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

const MIN_BEER_BUDDY_SHARED_BEERS = 3;

const MODERN_STYLE_PATTERNS: Array<{ keywords: string[]; offset: number }> = [
  {
    keywords: [
      'neipa',
      'hazy',
      'juicy',
      'fruited',
      'tropical',
      'berliner',
      'weisse',
      'sour',
      'gose',
      'radler',
    ],
    offset: -18,
  },
  {
    keywords: [
      'dipa',
      'double ipa',
      'cold ipa',
      'west coast',
      'ipa',
      'pale ale',
      'hoppy',
      'dry hopped',
      'ddh',
      'brut',
    ],
    offset: -14,
  },
  {
    keywords: ['pastry', 'session', 'witbier', 'wheat', 'kriek', 'framboise', 'fruitbier'],
    offset: -10,
  },
];

const CLASSIC_STYLE_PATTERNS: Array<{ keywords: string[]; offset: number }> = [
  {
    keywords: [
      'quadrupel',
      'quadruppel',
      'barleywine',
      'barley wine',
      'barrel',
      ' ba',
      '(ba',
      'whisky',
      'whiskey',
      'bourbon',
      'cognac',
      'rum',
      'foeder',
      'roodbruin',
      'vlaams',
      'old ale',
      'wee heavy',
    ],
    offset: 18,
  },
  {
    keywords: [
      'imperial',
      'doppelbock',
      'rauch',
      'porter',
      'tripel',
      'dubbel',
      'bock',
      'stout',
      'trappist',
      'abdij',
      'winter',
      'kerst',
      'strong golden',
      'strong dark',
      'strong ale',
      'scotch',
    ],
    offset: 13,
  },
  {
    keywords: [
      'weizen',
      'saison',
      'golden ale',
      'zwaar blond',
      'blond',
      'pils',
      'amber',
      'lambic',
      'lambiek',
      'geuze',
      'gueuze',
    ],
    offset: 6,
  },
];

function getStyleAgeOffset(style?: string): number {
  if (!style) return 0;
  const lower = style.toLowerCase();

  let modernOffset = 0;
  for (const group of MODERN_STYLE_PATTERNS) {
    if (group.keywords.some((kw) => lower.includes(kw))) {
      modernOffset = group.offset;
      break;
    }
  }

  let classicOffset = 0;
  for (const group of CLASSIC_STYLE_PATTERNS) {
    if (group.keywords.some((kw) => lower.includes(kw))) {
      classicOffset = group.offset;
      break;
    }
  }

  return modernOffset + classicOffset;
}

/**
 * Calculates a user's personal EBC "Soul Colour" (Jouw Zielkleur) weighted by their relative
 * score preferences so personal favorites drive the colour even from a shared advent box.
 */
export function calculateSoulColour(
  userReviewedBeers: Array<{ beer: Beer; review: Review }>,
): SoulColourStats | null {
  if (!userReviewedBeers || userReviewedBeers.length === 0) return null;

  const beersWithEbc = userReviewedBeers.filter(
    ({ beer }) => typeof beer.ebc === 'number' && !isNaN(beer.ebc) && beer.ebc > 0,
  );
  if (beersWithEbc.length === 0) return null;

  const meanScore =
    beersWithEbc.reduce((sum, item) => sum + (Number(item.review.score) || 0), 0) /
    beersWithEbc.length;

  let totalWeight = 0;
  let weightedEbcSum = 0;

  beersWithEbc.forEach(({ beer, review }) => {
    const score = Number(review.score) || 0;
    const weight = Math.exp((score - meanScore) * 1.1);
    totalWeight += weight;
    weightedEbcSum += Number(beer.ebc) * weight;
  });

  if (totalWeight <= 0) return null;

  const ebc = Math.max(1, Math.round(weightedEbcSum / totalWeight));
  const hex = convertEbcToHex(ebc);
  const clampedForScale = Math.min(120, Math.max(0, ebc));
  const spectrumPercent = Math.round(
    Math.max(5, Math.min(95, Math.pow(clampedForScale / 120, 0.65) * 100)),
  );

  const SOUL_COLOUR_TIERS: Array<[number, string, string, string]> = [
    [
      4,
      'Parelend Bleek',
      'Ultralicht & Fris',
      'Een vederlichte bierziel: kraakhelder, subtiel en zo verfrissend als een eerste zomerse bries.',
    ],
    [
      6,
      'Helder Strogeel',
      'Licht & Knisperend',
      'Jouw bierziel is puur en knisperend — jij straalt het meest bij lichte bieren waar de zon doorheen schijnt.',
    ],
    [
      8,
      'Zomers Lichtblond',
      'Zonnig & Speels',
      'Een zonnige, lichtvoetige bierziel: speels, dorstlessend en altijd in voor een fris glas.',
    ],
    [
      12,
      'Zonnig Goudblond',
      'Blond & Sprankelend',
      'Jouw bierziel heeft een klassieke gouden glans: toegankelijke toppers en levendige hoppen laten je stralen.',
    ],
    [
      20,
      'Stralend Zonnegoud',
      'Fris & Fruitig',
      'Een levendige, aromatische bierziel: precies de sweet spot waar fris fruit en volle smaak samenkomen.',
    ],
    [
      25,
      'Warm Honinggoud',
      'Vol & Fruitig',
      'Jouw bierziel gloeit warm goud — altijd op zoek naar de perfecte balans tussen zacht fruit en rijke smaak.',
    ],
    [
      30,
      'Koperen Amber',
      'Amber & Kruidig',
      'Een warme bierziel vol karakter: karamel en gloed, precies op de grens tussen soepel en stevig.',
    ],
    [
      35,
      'Vurig Koperrood',
      'Warm & Moutig',
      'Jouw bierziel heeft pit en vuur: diepe kopertinten, kruidige warmte en bieren met een eigen wil.',
    ],
    [
      40,
      'Geroosterd Hazelnootbruin',
      'Zacht & Karamel',
      'Een aardse, warme bierziel: geroosterde mout, zachte karamel en een ronde body zijn helemaal jouw thuis.',
    ],
    [
      50,
      'Gloeiend Robijnrood',
      'Rijk & Robijn',
      'Jouw bierziel kleurt diep robijn — vol body, rijp donker fruit en een karakter waar je niet omheen kunt.',
    ],
    [
      60,
      'Diep Kastanjebruin',
      'Vol & Verwarmend',
      'Een rustige, doorgewinterde bierziel: toffee, gedroogd fruit en een lange afdronk waar je echt voor gaat zitten.',
    ],
    [
      119,
      'Gebrand Espresso',
      'Donker & Geroosterd',
      'Jouw bierziel neigt naar het donkere spectrum: cacao, espresso en fluweelzachte diepte maken jou het gelukkigst.',
    ],
    [
      Infinity,
      'Fluwelen Nachtzwart',
      'Pikzwart & Intens',
      'Een mysterieuze, intense bierziel — ondoorgrondelijk donker en helemaal thuis bij zware stouts en grote klassiekers.',
    ],
  ];

  const [, colourName, vibeLabel, description] =
    SOUL_COLOUR_TIERS.find(([maxEbc]) => ebc <= maxEbc) ??
    SOUL_COLOUR_TIERS[SOUL_COLOUR_TIERS.length - 1];

  return {
    ebc,
    hex,
    colourName,
    vibeLabel,
    description,
    spectrumPercent,
  };
}

/**
 * Calculates a playful "Beer Age" (18–85) weighted by each user's relative score preferences
 * across styles, ABV, IBU, and tasting-note verbosity.
 */
export function calculateBeerAge(
  userReviewedBeers: Array<{ beer: Beer; review: Review }>,
): BeerAgeStats | null {
  if (!userReviewedBeers || userReviewedBeers.length === 0) return null;

  const meanScore =
    userReviewedBeers.reduce((sum, item) => sum + (Number(item.review.score) || 0), 0) /
    userReviewedBeers.length;

  let totalWeight = 0;
  let weightedAgeSum = 0;
  let weightedStyleOffsetSum = 0;
  let weightedAbvSum = 0;
  let weightedHighIbuWeight = 0;
  let totalCommentLength = 0;

  userReviewedBeers.forEach(({ beer, review }) => {
    const score = Number(review.score) || 0;
    // Softmax-style preference weighting so a user's personal favorites drive their Beer Age
    // even when everyone tastes the same advent box.
    const weight = Math.exp((score - meanScore) * 1.1);
    const styleOffset = getStyleAgeOffset(beer.style);
    const abv = Number(beer.abv) || 7.5;
    const abvOffset = (abv - 7.5) * 1.8;

    let ibuOffset = 0;
    if (typeof beer.ibu === 'number' && !isNaN(beer.ibu) && beer.ibu > 0 && beer.ibu >= 45) {
      ibuOffset = 3;
      weightedHighIbuWeight += weight;
    }

    const beerAgeScore = 40 + styleOffset + abvOffset + ibuOffset;

    totalWeight += weight;
    weightedAgeSum += beerAgeScore * weight;
    weightedStyleOffsetSum += styleOffset * weight;
    weightedAbvSum += abv * weight;
    totalCommentLength += (review.comment || '').trim().length;
  });

  if (totalWeight <= 0) return null;

  const avgCommentLength = totalCommentLength / userReviewedBeers.length;
  let commentOffset = 0;
  let commentTrait: string | null = null;
  if (avgCommentLength >= 80) {
    commentOffset = 4;
    commentTrait = 'Uitgebreide proefnotities';
  } else if (avgCommentLength >= 40) {
    commentOffset = 2;
    commentTrait = 'Aandachtige proever';
  } else if (avgCommentLength < 10) {
    commentOffset = -2;
    commentTrait = 'Kort maar krachtig';
  }

  const rawAge = weightedAgeSum / totalWeight + commentOffset;
  const age = Math.max(18, Math.min(85, Math.round(rawAge)));
  const avgStyleOffset = weightedStyleOffsetSum / totalWeight;
  const weightedAbv = weightedAbvSum / totalWeight;
  const highIbuRatio = weightedHighIbuWeight / totalWeight;

  const dominantVibe: BeerAgeVibe =
    avgStyleOffset >= 4 ? 'classic' : avgStyleOffset <= -4 ? 'modern' : 'balanced';

  const traits: string[] = [];
  if (dominantVibe === 'classic') {
    traits.push('Houdt van klassiekers');
  } else if (dominantVibe === 'modern') {
    traits.push('Fan van modern craft');
  } else {
    traits.push('Stijl-alleseter');
  }

  if (weightedAbv >= 8.5) {
    traits.push('Liefhebber van zware bieren');
  } else if (weightedAbv <= 6.2) {
    traits.push('Frisse doordrinker');
  } else if (highIbuRatio >= 0.4) {
    traits.push('Houdt van hopbitter');
  }

  if (commentTrait) {
    traits.push(commentTrait);
  }

  const AGE_PERSONAS: Array<[number, string, string]> = [
    [
      29,
      'Moderne Craft-Ontdekker',
      'Fris, hoppig en vooruitstrevend: jouw smaak zit midden in de nieuwe generatie speciaalbier.',
    ],
    [
      44,
      'Evenwichtige Bierliefhebber',
      'Je schakelt moeiteloos tussen moderne hopbommen en rijke, ambachtelijke klassiekers.',
    ],
    [
      60,
      'Doorgewinterde Genieter',
      'Volle smaken, karakter en diepgang: jij waardeert bieren waar je echt even voor gaat zitten.',
    ],
    [
      Infinity,
      'Klassieke Kloosterkenner',
      'De ziel van een echte traditiebewaker: zware, complexe en rijke bieren zijn helemaal jouw ding.',
    ],
  ];
  const [, personaTitle, personaDescription] =
    AGE_PERSONAS.find(([maxAge]) => age <= maxAge) ?? AGE_PERSONAS[AGE_PERSONAS.length - 1];

  return {
    age,
    personaTitle,
    personaDescription,
    dominantVibe,
    weightedAbv,
    traits: traits.slice(0, 3),
  };
}

/**
 * Finds the earliest clock time of day (starting strictly at 00:00 in Europe/Amsterdam)
 * that the user reviewed a beer.
 */
export function calculateEarliestBeer(
  userReviewedBeers: Array<{ beer: Beer; review: Review }>,
): EarliestBeerStats | null {
  const candidates: Array<{
    beer: Beer;
    review: Review;
    zdt: Temporal.ZonedDateTime;
    secondsSinceMidnight: number;
  }> = [];

  userReviewedBeers.forEach(({ beer, review }) => {
    if (!review.created) return;
    const zdt = parseToZonedDateTime(review.created);
    if (!zdt) return;
    const secondsSinceMidnight = zdt.hour * 3600 + zdt.minute * 60 + zdt.second;
    candidates.push({ beer, review, zdt, secondsSinceMidnight });
  });

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => {
    if (a.secondsSinceMidnight !== b.secondsSinceMidnight) {
      return a.secondsSinceMidnight - b.secondsSinceMidnight;
    }
    const epochDiff = a.zdt.epochMilliseconds - b.zdt.epochMilliseconds;
    if (epochDiff !== 0) return epochDiff;
    return a.beer.name.localeCompare(b.beer.name);
  });

  const earliest = candidates[0];
  const { hour, minute } = earliest.zdt;
  const formattedTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const formattedDate = formatDate(earliest.review.created);

  const EARLIEST_SLOTS: Array<[number, string, string]> = [
    [
      6,
      'Nachtbraker 🌙',
      'Direct na middernacht al aan het bier — kon je niet wachten tot morgen?',
    ],
    [12, 'Ochtendbiertje ☀️', 'Het is ergens ter wereld al vijf uur!'],
    [15, 'Lunchbiertje 🥪', 'Waarom wachten tot de borrel als het middag is?'],
    [17, 'Vroege borrel 🕓', 'Heerlijke vrijdagmiddagborrel-vibes!'],
    [20, 'Keurig op borreltijd 🍻', 'Precies op het juiste moment opengetrokken.'],
    [Infinity, 'Avondproever 🕯️', 'Jij bewaart je biertjes rustig voor de avond.'],
  ];
  const [, label, subtitle] =
    EARLIEST_SLOTS.find(([maxHour]) => hour < maxHour) ?? EARLIEST_SLOTS[EARLIEST_SLOTS.length - 1];

  return {
    beer: earliest.beer,
    formattedTime,
    formattedDate,
    hour,
    minute,
    label,
    subtitle,
  };
}

/**
 * Calculates daily tasting pace with emphasis on peak/multi-beer days in Europe/Amsterdam.
 */
export function calculateDailyPace(
  userReviewedBeers: Array<{ beer: Beer; review: Review }>,
): DailyPaceStats | null {
  const byDate: Record<string, Array<{ beer: Beer; createdMs: number }>> = {};

  userReviewedBeers.forEach(({ beer, review }) => {
    if (!review.created) return;
    const dateKey = getBeerDateKey(review.created);
    if (!dateKey) return;
    const zdt = parseToZonedDateTime(review.created);
    const createdMs = zdt ? zdt.epochMilliseconds : 0;
    if (!byDate[dateKey]) {
      byDate[dateKey] = [];
    }
    byDate[dateKey].push({ beer, createdMs });
  });

  const dateKeys = Object.keys(byDate);
  if (dateKeys.length === 0) return null;

  const dailyCounts: DailyBeerCount[] = dateKeys.map((dateKey) => {
    const items = byDate[dateKey].sort((a, b) => {
      if (a.createdMs !== b.createdMs) return a.createdMs - b.createdMs;
      return a.beer.name.localeCompare(b.beer.name);
    });
    return {
      dateKey,
      formattedDate: formatDate(dateKey),
      count: items.length,
      beers: items.map((i) => i.beer),
    };
  });

  const totalCountedBeers = dailyCounts.reduce((sum, d) => sum + d.count, 0);
  const averagePerActiveDay = totalCountedBeers / dailyCounts.length;
  const maxBeersInOneDay = Math.max(...dailyCounts.map((d) => d.count));

  const peakDays = dailyCounts
    .filter((d) => d.count === maxBeersInOneDay)
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey));

  const multiBeerDays = dailyCounts
    .filter((d) => d.count >= 2)
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.dateKey.localeCompare(b.dateKey);
    });

  return {
    averagePerActiveDay,
    maxBeersInOneDay,
    peakDays,
    multiBeerDays,
  };
}

function parseTasteTags(tasteAroma?: string): Set<string> {
  if (!tasteAroma) return new Set();
  return new Set(
    tasteAroma
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0),
  );
}

/**
 * Finds the user's "Beerbuddy" — the community member with the closest rating taste
 * across at least 3 shared beers.
 */
export function calculateBeerBuddy(
  currentUserId: string | undefined,
  userReviewedBeers: Array<{ beer: Beer; review: Review }>,
  allReviewsByBeer: Record<string, Review[]>,
): BeerBuddyStats | null {
  if (!currentUserId || userReviewedBeers.length < MIN_BEER_BUDDY_SHARED_BEERS) {
    return null;
  }

  interface CandidateAccum {
    userId: string;
    userName: string;
    shared: Array<{
      beer: Beer;
      userScore: number;
      buddyScore: number;
      absDiff: number;
      sharedTagCount: number;
    }>;
  }

  const candidatesByUser: Record<string, CandidateAccum> = {};

  userReviewedBeers.forEach(({ beer, review: userReview }) => {
    const userScore = Number(userReview.score);
    const userTags = parseTasteTags(userReview.taste_aroma);
    const beerReviews = allReviewsByBeer[beer.id] || [];

    beerReviews.forEach((otherReview) => {
      if (!otherReview.user || otherReview.user === currentUserId) return;
      if (typeof otherReview.score !== 'number' || isNaN(otherReview.score)) return;

      const buddyScore = Number(otherReview.score);
      const otherTags = parseTasteTags(otherReview.taste_aroma);
      let sharedTagCount = 0;
      userTags.forEach((tag) => {
        if (otherTags.has(tag)) sharedTagCount++;
      });

      if (!candidatesByUser[otherReview.user]) {
        candidatesByUser[otherReview.user] = {
          userId: otherReview.user,
          userName: otherReview.userName || 'Proever',
          shared: [],
        };
      } else if (!candidatesByUser[otherReview.user].userName && otherReview.userName) {
        candidatesByUser[otherReview.user].userName = otherReview.userName;
      }

      candidatesByUser[otherReview.user].shared.push({
        beer,
        userScore,
        buddyScore,
        absDiff: Math.abs(userScore - buddyScore),
        sharedTagCount,
      });
    });
  });

  const qualified = Object.values(candidatesByUser)
    .filter((c) => c.shared.length >= MIN_BEER_BUDDY_SHARED_BEERS)
    .map((c) => {
      const totalDiff = c.shared.reduce((sum, s) => sum + s.absDiff, 0);
      const mae = totalDiff / c.shared.length;
      const matchPercentage = Math.round(Math.max(0, Math.min(100, (1 - mae / 5) * 100)));
      const totalSharedTags = c.shared.reduce((sum, s) => sum + s.sharedTagCount, 0);

      const sortedFavs = [...c.shared].sort((a, b) => {
        const combinedDiff = b.userScore + b.buddyScore - (a.userScore + a.buddyScore);
        if (Math.abs(combinedDiff) > 0.001) return combinedDiff;
        if (Math.abs(a.absDiff - b.absDiff) > 0.001) return a.absDiff - b.absDiff;
        const dateComp = (a.beer.unlock_date || '').localeCompare(b.beer.unlock_date || '');
        if (dateComp !== 0) return dateComp;
        return a.beer.name.localeCompare(b.beer.name);
      });

      const topFav = sortedFavs[0];
      const sharedFavoriteBeer: SharedFavoriteBeer | null = topFav
        ? {
            beer: topFav.beer,
            userScore: topFav.userScore,
            buddyScore: topFav.buddyScore,
          }
        : null;

      return {
        userId: c.userId,
        userName: c.userName,
        mae,
        matchPercentage,
        sharedBeersCount: c.shared.length,
        totalSharedTags,
        sharedFavoriteBeer,
      };
    });

  if (qualified.length === 0) return null;

  qualified.sort((a, b) => {
    if (Math.abs(a.mae - b.mae) > 0.0001) return a.mae - b.mae;
    if (b.sharedBeersCount !== a.sharedBeersCount) {
      return b.sharedBeersCount - a.sharedBeersCount;
    }
    if (b.totalSharedTags !== a.totalSharedTags) {
      return b.totalSharedTags - a.totalSharedTags;
    }
    return a.userName.localeCompare(b.userName);
  });

  const best = qualified[0];
  return {
    userId: best.userId,
    userName: best.userName,
    matchPercentage: best.matchPercentage,
    averageScoreDiff: best.mae,
    sharedBeersCount: best.sharedBeersCount,
    sharedFavoriteBeer: best.sharedFavoriteBeer,
  };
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

  const communityStatsByBeer = new Map<string, ReturnType<typeof getBeerCommunityStats>>();
  const getCachedCommunityStats = (beerId: string) => {
    let cached = communityStatsByBeer.get(beerId);
    if (!cached) {
      cached = getBeerCommunityStats(allReviewsByBeer, beerId);
      communityStatsByBeer.set(beerId, cached);
    }
    return cached;
  };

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

      const commA = getCachedCommunityStats(a.beer.id).average;
      const commB = getCachedCommunityStats(b.beer.id).average;
      if (Math.abs(commB - commA) > 0.001) return commB - commA;

      const dateComp = (a.beer.unlock_date || '').localeCompare(b.beer.unlock_date || '');
      if (dateComp !== 0) return dateComp;

      return a.beer.name.localeCompare(b.beer.name);
    })
    .slice(0, 5)
    .map((item, index) => {
      const commAvg = getCachedCommunityStats(item.beer.id).average;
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

      const commA = getCachedCommunityStats(a.beer.id).average;
      const commB = getCachedCommunityStats(b.beer.id).average;
      if (Math.abs(commA - commB) > 0.001) return commA - commB;

      const dateComp = (a.beer.unlock_date || '').localeCompare(b.beer.unlock_date || '');
      if (dateComp !== 0) return dateComp;

      return a.beer.name.localeCompare(b.beer.name);
    });

    const lowestItem = sortedLowest[0];
    const commAvg = getCachedCommunityStats(lowestItem.beer.id).average;
    lowestRated = {
      beer: lowestItem.beer,
      userScore: Number(lowestItem.review.score),
      communityScore: commAvg,
    };
  }

  // 5. Tasting Profile (from user's taste_aroma field)
  const tagCountsMap: Record<string, number> = {};
  const pairCountsMap: Record<string, { tags: [string, string]; count: number }> = {};
  let userReviewsWithTagsCount = 0;

  userReviewedBeers.forEach(({ review }) => {
    const uniqueTagsInReview = Array.from(parseTasteTags(review.taste_aroma));
    if (uniqueTagsInReview.length === 0) return;

    userReviewsWithTagsCount++;
    uniqueTagsInReview.forEach((tag) => {
      tagCountsMap[tag] = (tagCountsMap[tag] || 0) + 1;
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
  });

  const sortedTags: TastingTagCount[] = Object.entries(tagCountsMap)
    .map(([tag, count]) => ({
      tag,
      count,
      percentage:
        userReviewsWithTagsCount > 0 ? Math.round((count / userReviewsWithTagsCount) * 100) : 0,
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
  const topCombination: TastingTagCombination | null =
    sortedPairs.length > 0 ? sortedPairs[0] : null;

  const tastingProfile: TastingProfile = {
    mostUsedTag,
    topTags,
    topCombination,
  };

  // 6 & 7. Community Favorite & Least Favorite (require >= 3 ratings)
  const beersWithMin3Ratings: Array<{
    beer: Beer;
    stats: ReturnType<typeof getBeerCommunityStats>;
  }> = [];

  beers.forEach((beer) => {
    const stats = getCachedCommunityStats(beer.id);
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

    const favUserRev = userReviewsByBeer[sortedFav[0].beer.id];
    communityFavorite = {
      beer: sortedFav[0].beer,
      averageScore: sortedFav[0].stats.average,
      totalRatings: sortedFav[0].stats.count,
      ...(favUserRev && typeof favUserRev.score === 'number' && !isNaN(favUserRev.score)
        ? { userScore: Number(favUserRev.score) }
        : {}),
    };

    // Least favorite (lowest average)
    const sortedLeast = [...beersWithMin3Ratings].sort((a, b) => {
      const avgDiff = a.stats.average - b.stats.average;
      if (Math.abs(avgDiff) > 0.001) return avgDiff;
      if (b.stats.count !== a.stats.count) return b.stats.count - a.stats.count;
      return (a.beer.unlock_date || '').localeCompare(b.beer.unlock_date || '');
    });

    const leastUserRev = userReviewsByBeer[sortedLeast[0].beer.id];
    communityLeastFavorite = {
      beer: sortedLeast[0].beer,
      averageScore: sortedLeast[0].stats.average,
      totalRatings: sortedLeast[0].stats.count,
      ...(leastUserRev && typeof leastUserRev.score === 'number' && !isNaN(leastUserRev.score)
        ? { userScore: Number(leastUserRev.score) }
        : {}),
    };
  }

  // 8. Most Divisive Beer (highest sample standard deviation, >= 3 ratings)
  let mostDivisive: DivisiveBeer | null = null;
  if (beersWithMin3Ratings.length > 0) {
    const divisiveList: DivisiveBeer[] = beersWithMin3Ratings.map((item) => {
      const stdDev = calculateSampleStandardDeviation(item.stats.scores);
      const minScore = Math.min(...item.stats.scores);
      const maxScore = Math.max(...item.stats.scores);
      const divUserRev = userReviewsByBeer[item.beer.id];
      return {
        beer: item.beer,
        standardDeviation: stdDev,
        minScore,
        maxScore,
        totalRatings: item.stats.count,
        ...(divUserRev && typeof divUserRev.score === 'number' && !isNaN(divUserRev.score)
          ? { userScore: Number(divUserRev.score) }
          : {}),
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
    const otherReviews = allBeerReviews.filter(
      (r) => r.id !== review.id && (!userId || r.user !== userId),
    );
    if (otherReviews.length === 0) return;

    const userTime = parseToZonedDateTime(review.created)?.epochMilliseconds ?? 0;
    const otherTimes = otherReviews
      .map((r) => parseToZonedDateTime(r.created)?.epochMilliseconds ?? 0)
      .filter((t) => t > 0);

    if (userTime === 0 || otherTimes.length === 0) return;

    const medianOtherTime = calculateMedian(otherTimes);
    const diffMs = userTime - medianOtherTime;
    punctualityDiffs.push({ beer, diffMs });
  });

  let punctuality: PunctualityStats;
  if (punctualityDiffs.length === 0) {
    punctuality = {
      formattedDuration: 'Geen vergelijkbare data',
      classification: 'insufficient_data',
      fastest: null,
      slowest: null,
    };
  } else {
    const diffValues = punctualityDiffs.map((p) => p.diffMs);
    const medianDiffMs = calculateMedian(diffValues);

    const classification: PunctualityClassification = medianDiffMs <= 0 ? 'early' : 'late';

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
      formattedDuration,
      classification,
      fastest: furthestAhead,
      slowest: furthestBehind,
    };
  }

  // 10. Same-Day Advent Streak & visual calendar heatmap (grouped by calendar day so multi-beer days stay 1 tile)
  // Compare review date with beer's unlock_date in Europe/Amsterdam timezone
  const sortedBeersByDate = [...beers].sort(compareBeerUnlockDates);

  interface DayBucket {
    key: string;
    day: number;
    beerCount: number;
    onTimeCount: number;
    reviewedCount: number;
  }

  const dayBuckets: DayBucket[] = [];
  const bucketByKey = new Map<string, DayBucket>();
  let sameDayCount = 0;

  sortedBeersByDate.forEach((beer, index) => {
    const userRev = userReviewsByBeer[beer.id];
    const unlockDate = beer.unlock_date ? parseToPlainDate(beer.unlock_date) : null;
    const dateKey = unlockDate ? unlockDate.toString() : `beer-${beer.id}`;
    const day = unlockDate ? unlockDate.day : index + 1;

    let bucket = bucketByKey.get(dateKey);
    if (!bucket) {
      bucket = { key: dateKey, day, beerCount: 0, onTimeCount: 0, reviewedCount: 0 };
      bucketByKey.set(dateKey, bucket);
      dayBuckets.push(bucket);
    }

    bucket.beerCount++;
    if (userRev) {
      bucket.reviewedCount++;
      if (userRev.created && unlockDate) {
        const reviewDate = parseToPlainDate(userRev.created);
        if (reviewDate && reviewDate.equals(unlockDate)) {
          bucket.onTimeCount++;
          sameDayCount++;
        }
      }
    }
  });

  let currentStreak = 0;
  let currentStreakStart = -1;
  let longestSameDayStreak = 0;
  let longestStreakStart = -1;
  let longestStreakEnd = -1;

  const adventDays: AdventDayTile[] = dayBuckets.map((bucket, index) => {
    const hasOnTime = bucket.onTimeCount > 0;
    const status: AdventDayTile['status'] =
      bucket.onTimeCount === bucket.beerCount
        ? 'on-time'
        : hasOnTime
          ? 'partial'
          : bucket.reviewedCount > 0
            ? 'late'
            : 'missed';

    if (hasOnTime) {
      if (currentStreak === 0) currentStreakStart = index;
      currentStreak++;
      if (currentStreak > longestSameDayStreak) {
        longestSameDayStreak = currentStreak;
        longestStreakStart = currentStreakStart;
        longestStreakEnd = index;
      }
    } else {
      currentStreak = 0;
      currentStreakStart = -1;
    }

    return {
      day: bucket.day,
      beerCount: bucket.beerCount,
      onTimeCount: bucket.onTimeCount,
      status,
      inLongestStreak: false,
    };
  });

  if (longestSameDayStreak > 0 && longestStreakStart >= 0 && longestStreakEnd >= 0) {
    for (let i = longestStreakStart; i <= longestStreakEnd; i++) {
      if (adventDays[i]) {
        adventDays[i].inLongestStreak = true;
      }
    }
  }

  const isWareAdventist =
    totalBeers >= 24 &&
    sameDayCount === totalBeers &&
    adventDays.length > 0 &&
    longestSameDayStreak === adventDays.length;

  // 11. You vs the crowd (Generosity)
  // Compare user's average score with community average across beers that also have other reviewers
  let generosity: GenerosityStats;
  if (!hasReviews) {
    generosity = {
      userAverage: 0,
      communityAverage: 0,
      diff: 0,
      classification: 'no_data',
    };
  } else {
    let comparableUserSum = 0;
    let communitySum = 0;
    let comparableCount = 0;

    userReviewedBeers.forEach(({ beer, review }) => {
      const comm = getBeerCommunityStats(allReviewsByBeer, beer.id, userId);
      if (comm.count > 0) {
        comparableUserSum += Number(review.score) || 0;
        communitySum += comm.average;
        comparableCount++;
      }
    });

    if (comparableCount === 0) {
      generosity = {
        userAverage: userAverageScore,
        communityAverage: 0,
        diff: 0,
        classification: 'no_data',
      };
    } else {
      const comparableUserAverage = comparableUserSum / comparableCount;
      const communityAverage = communitySum / comparableCount;
      const diff = comparableUserAverage - communityAverage;

      let classification: GenerosityClassification = 'balanced';
      if (diff > 0.2) {
        classification = 'generous';
      } else if (diff < -0.2) {
        classification = 'critical';
      }

      generosity = {
        userAverage: comparableUserAverage,
        communityAverage,
        diff,
        classification,
      };
    }
  }

  // 12. Soul Colour (score-weighted EBC colour persona)
  const soulColour = calculateSoulColour(userReviewedBeers);

  // 13. Beer Age (playful persona age 18–85)
  const beerAge = calculateBeerAge(userReviewedBeers);

  // 13. Earliest Beer of the Day (strictly from 00:00 in Europe/Amsterdam)
  const earliestBeer = calculateEarliestBeer(userReviewedBeers);

  // 14. Daily Pace & Peak Multi-Beer Days
  const dailyPace = calculateDailyPace(userReviewedBeers);

  // 15. Beerbuddy (closest taste twin in the community)
  const beerBuddy = calculateBeerBuddy(userId, userReviewedBeers, allReviewsByBeer);

  return {
    year,
    reviewedBeers: reviewedBeersCount,
    totalBeers,
    averageScore: userAverageScore,
    topFive,
    lowestRated,
    tastingProfile,
    soulColour,
    beerAge,
    communityFavorite,
    communityLeastFavorite,
    mostDivisive,
    punctuality,
    earliestBeer,
    dailyPace,
    sameDayCount,
    longestSameDayStreak,
    adventDays,
    isWareAdventist,
    generosity,
    beerBuddy,
    hasReviews,
  };
}

/**
 * Builds the shareable plain-text summary for Web Share / clipboard copy.
 */
export function buildWrappedShareText(stats: WrappedStats, verdictText: string): string {
  const lines = [
    `🎄 ${brandConfig.shortName} Wrapped ${stats.year} 🍺`,
    `📊 ${stats.reviewedBeers}/${stats.totalBeers} bieren · Gemiddelde score: ${formatScore(stats.averageScore)}`,
    `🔥 ${stats.sameDayCount} op tijd · ${stats.longestSameDayStreak} dagen streak`,
  ];

  if (stats.topFive[0]) {
    const fav = stats.topFive[0];
    lines.push(`🏆 #1 Bier: ${fav.beer.name} (${formatScore(fav.userScore)})`);
  }
  if (stats.soulColour) {
    lines.push(`🎨 Zielkleur: ${stats.soulColour.colourName} (${stats.soulColour.ebc} EBC)`);
  }
  if (stats.beerAge) {
    lines.push(`🎂 Bierleeftijd: ${stats.beerAge.age} jaar (${stats.beerAge.personaTitle})`);
  }
  if (stats.earliestBeer) {
    lines.push(`⏰ Vroegste biertje: ${stats.earliestBeer.formattedTime}`);
  }
  if (stats.dailyPace && stats.dailyPace.maxBeersInOneDay >= 2) {
    lines.push(`🍻 Recorddag: ${stats.dailyPace.maxBeersInOneDay} bieren op één dag`);
  }
  if (stats.beerBuddy) {
    lines.push(
      `🤝 Bierbuddy: ${stats.beerBuddy.userName} (${stats.beerBuddy.matchPercentage}% match)`,
    );
  }
  lines.push(verdictText);

  return lines.join('\n');
}
