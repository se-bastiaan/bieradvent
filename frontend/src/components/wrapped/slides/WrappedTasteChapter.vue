<template>
  <!-- HOOFDSTUK 1: CRITICAL TASTE VERDICT -->
  <div v-if="slide === 'act-taste'" class="text-center space-y-6 max-w-md mx-auto py-4">
    <div class="space-y-2 story-step-1">
      <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
        {{ storyCopy.tasteOpener.badge }}
      </span>
      <p class="text-xs sm:text-sm text-base-content/70 font-semibold">
        {{ t('wrapped.taste.averageOver', { count: stats.reviewedBeers }) }}
      </p>
    </div>

    <div class="story-step-2 py-1">
      <span
        class="text-7xl sm:text-8xl font-display font-black tabular-nums text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-amber-400 to-amber-600 leading-none tracking-tight block"
      >
        <AnimatedNumber :value="stats.averageScore" :decimals="1" />
      </span>
      <span class="text-xs font-bold uppercase tracking-[0.2em] text-base-content/50">
        {{ t('wrapped.taste.outOf10') }}
      </span>
    </div>

    <div class="space-y-2.5 story-step-3">
      <h3 class="font-display text-2xl sm:text-3xl font-black text-white leading-tight">
        {{ storyCopy.tasteOpener.headline }}
      </h3>
      <p class="text-xs sm:text-sm text-base-content/80 leading-relaxed">
        {{ storyCopy.tasteOpener.body }}
      </p>
      <p class="text-xs sm:text-sm font-bold text-amber-300 pt-2">
        {{ storyCopy.tasteOpener.bridge }}
      </p>
    </div>
  </div>

  <!-- HOOFDSTUK 1: TOP FIVE (#1 Spotlight + #2-#5 Podium) -->
  <div v-else-if="slide === 'top-five'" class="space-y-4">
    <div class="text-center space-y-1 story-step-1">
      <h3 class="font-display text-2xl sm:text-3xl font-black text-white leading-tight">
        {{ storyCopy.topFive.headline }}
      </h3>
      <p class="text-xs sm:text-sm text-base-content/70">
        {{ storyCopy.topFive.subtitle }}
      </p>
    </div>

    <div class="space-y-2.5 max-w-lg mx-auto story-step-2">
      <!-- #1 Spotlight Hero -->
      <router-link
        v-if="stats.topFive[0]"
        :to="`/beer/${stats.topFive[0].beer.id}`"
        class="foil-shimmer relative overflow-hidden block bg-gradient-to-br from-amber-500/25 via-base-200/90 to-base-200/90 hover:from-amber-500/30 rounded-2xl p-3.5 sm:p-4 border border-amber-400/50 hover:border-amber-400 shadow-xl transition-all"
      >
        <div class="flex items-center gap-3.5">
          <div class="relative shrink-0">
            <WrappedBeerThumb
              :beer="stats.topFive[0].beer"
              size="md"
              class="ring-2 ring-amber-400/70"
            />
            <span
              class="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-amber-400 text-neutral-950 font-black text-xs flex items-center justify-center shadow"
            >
              1
            </span>
          </div>

          <div class="min-w-0 flex-1">
            <span
              class="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-amber-300"
            >
              <AnimatedCrownIcon />
              {{ t('wrapped.taste.absoluteNumber1') }}
            </span>
            <h4 class="font-black text-base sm:text-lg text-white truncate">
              {{ stats.topFive[0].beer.name }}
            </h4>
            <p class="text-xs text-base-content/70 truncate">
              {{ stats.topFive[0].beer.brewery }} · {{ stats.topFive[0].beer.style }}
            </p>
            <p class="text-[11px] text-amber-300/85 mt-0.5 truncate">
              {{ formatScoreComparison(stats.topFive[0].scoreDiff) }} ({{
                formatScore(stats.topFive[0].communityScore)
              }})
            </p>
          </div>

          <span
            class="badge badge-warning badge-lg font-black text-neutral-950 text-sm px-3 py-2 flex items-center gap-1 shrink-0 shadow"
          >
            <StarIcon class="w-4 h-4" /> {{ formatScore(stats.topFive[0].userScore) }}
          </span>
        </div>
      </router-link>

      <!-- #2 - #5 Compact Podium Rows -->
      <router-link
        v-for="item in stats.topFive.slice(1)"
        :key="item.beer.id"
        :to="`/beer/${item.beer.id}`"
        class="bg-base-200/75 hover:bg-base-200 rounded-2xl p-2.5 sm:p-3 border border-base-content/10 hover:border-amber-500/40 flex items-center justify-between gap-3 transition-colors"
      >
        <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <span
            class="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center font-black text-xs shrink-0"
            :class="
              item.rank === 2
                ? 'bg-slate-300 text-neutral-950'
                : item.rank === 3
                  ? 'bg-amber-700 text-white'
                  : 'bg-base-300 text-base-content/80'
            "
          >
            {{ item.rank }}
          </span>
          <WrappedBeerThumb :beer="item.beer" size="sm" />
          <div class="min-w-0">
            <h4 class="font-extrabold text-sm text-white truncate">
              {{ item.beer.name }}
            </h4>
            <p class="text-[11px] text-base-content/60 truncate">
              {{ item.beer.brewery }}
            </p>
          </div>
        </div>

        <span
          class="badge badge-neutral border border-amber-500/30 text-amber-300 font-black text-xs px-2.5 py-1 flex items-center gap-1 shrink-0"
        >
          <StarIcon class="w-3.5 h-3.5 text-warning" /> {{ formatScore(item.userScore) }}
        </span>
      </router-link>
    </div>

    <p class="text-center text-xs font-bold text-base-content/60 story-step-3">
      {{ storyCopy.topFive.bridge }}
    </p>
  </div>

  <!-- HOOFDSTUK 1: LOWEST RATED (Open Spotlight) -->
  <div
    v-else-if="slide === 'lowest-rated' && stats.lowestRated"
    class="text-center space-y-5 max-w-md mx-auto py-2"
  >
    <div class="space-y-1 story-step-1">
      <h3 class="font-display text-2xl sm:text-3xl font-black text-white">
        {{ storyCopy.lowestRated.headline }}
      </h3>
      <p class="text-xs sm:text-sm text-base-content/70">
        {{ storyCopy.lowestRated.subtitle }}
      </p>
    </div>

    <router-link
      :to="`/beer/${stats.lowestRated.beer.id}`"
      class="block group space-y-4 py-2 story-step-2"
    >
      <div class="relative inline-block mx-auto">
        <div
          class="absolute inset-0 -m-4 rounded-full bg-error/25 blur-2xl pointer-events-none"
        ></div>
        <WrappedBeerThumb
          :beer="stats.lowestRated.beer"
          size="hero"
          class="relative mx-auto ring-2 ring-error/50 shadow-2xl group-hover:scale-105 transition-transform"
        />
      </div>

      <div class="space-y-1">
        <h4
          class="font-display text-2xl sm:text-3xl font-black text-white group-hover:text-amber-300 transition-colors"
        >
          {{ stats.lowestRated.beer.name }}
        </h4>
        <p class="text-xs sm:text-sm text-base-content/60 font-semibold">
          {{ stats.lowestRated.beer.brewery }} · {{ stats.lowestRated.beer.style }}
        </p>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
        <span
          class="badge badge-error badge-lg font-black text-white text-base px-4 py-2 shadow-lg"
        >
          {{ t('wrapped.taste.yourScore', { score: formatScore(stats.lowestRated.userScore) }) }}
        </span>
        <span
          v-if="stats.lowestRated.communityScore > 0"
          class="badge badge-neutral badge-lg border border-base-content/15 text-stone-200 font-bold"
        >
          {{
            t('wrapped.taste.groupScore', { score: formatScore(stats.lowestRated.communityScore) })
          }}
        </span>
      </div>
    </router-link>

    <p class="text-xs sm:text-sm text-base-content/75 story-step-3">
      {{ storyCopy.lowestRated.reaction }}
    </p>
  </div>

  <!-- HOOFDSTUK 1: TASTING PROFILE (Gradient Bars + Signature Aroma) -->
  <div v-else-if="slide === 'tasting-profile'" class="space-y-5 max-w-md mx-auto">
    <div class="text-center space-y-1 story-step-1">
      <h3 class="font-display text-2xl sm:text-3xl font-black text-white leading-tight">
        {{ storyCopy.tastingProfile.headline }}
      </h3>
      <p class="text-xs sm:text-sm text-base-content/70">
        {{ storyCopy.tastingProfile.subtitle }}
      </p>
    </div>

    <!-- Visual Flavor Bubble Cloud -->
    <div class="flex flex-wrap items-center justify-center gap-2.5 py-1 story-step-2">
      <div
        v-for="(item, idx) in stats.tastingProfile.topTags"
        :key="item.tag"
        class="story-pin-pop inline-flex items-center gap-1.5 rounded-full border font-black shadow-lg"
        :class="
          idx === 0
            ? 'px-5 py-2.5 text-base sm:text-lg bg-gradient-to-r from-amber-500/30 to-yellow-400/20 border-amber-400/70 text-white shadow-amber-500/20'
            : idx === 1
              ? 'px-4 py-2 text-sm sm:text-base bg-base-200/90 border-amber-500/40 text-amber-200'
              : 'px-3.5 py-1.5 text-xs sm:text-sm bg-base-200/80 border-base-content/15 text-stone-200'
        "
        :style="{ animationDelay: `${idx * 75}ms` }"
      >
        <span>{{ item.tag }}</span>
        <span
          class="tabular-nums text-[11px] font-bold px-1.5 py-0.5 rounded-full"
          :class="idx === 0 ? 'bg-warning text-neutral-950' : 'bg-base-300/90 text-amber-300'"
        >
          {{ item.percentage }}%
        </span>
      </div>
    </div>

    <div class="space-y-2.5 px-1 story-step-2">
      <div
        v-for="item in stats.tastingProfile.topTags.slice(0, 4)"
        :key="`bar-${item.tag}`"
        class="space-y-1"
      >
        <div class="flex justify-between items-baseline text-[11px] font-bold">
          <span class="text-base-content/80">{{ item.tag }}</span>
          <span class="text-amber-300 tabular-nums">
            {{ t('wrapped.taste.beersCount', { count: item.count }) }}
          </span>
        </div>
        <div class="h-2 w-full rounded-full bg-base-300 overflow-hidden">
          <div
            class="story-bar-fill h-full rounded-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300"
            :style="{ width: `${Math.max(6, Math.min(100, item.percentage))}%` }"
          ></div>
        </div>
      </div>
    </div>

    <div class="space-y-2.5 story-step-3">
      <div
        v-if="stats.tastingProfile.topCombination"
        class="bg-base-200/70 rounded-2xl px-4 py-3 border border-amber-500/20 flex items-center justify-between gap-2"
      >
        <span class="text-[10px] uppercase font-black tracking-wider text-base-content/60">
          {{ t('wrapped.taste.goldenCombo') }}
        </span>
        <span class="text-xs sm:text-sm font-black text-amber-300">
          {{ stats.tastingProfile.topCombination.tags[0] }} +
          {{ stats.tastingProfile.topCombination.tags[1] }}
        </span>
      </div>
      <p class="text-center text-xs font-bold text-base-content/60">
        {{ storyCopy.tastingProfile.bridge }}
      </p>
    </div>
  </div>

  <!-- HOOFDSTUK 1: SOUL COLOUR (EBC Beer Glass + Colour Spectrum) -->
  <div
    v-else-if="slide === 'soul-colour' && stats.soulColour"
    class="text-center space-y-5 max-w-md mx-auto py-1"
  >
    <div class="space-y-1.5 story-step-1">
      <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
        {{ storyCopy.soulColour.kicker }}
      </span>
      <p class="text-xs sm:text-sm text-base-content/75 font-semibold max-w-sm mx-auto">
        {{ storyCopy.soulColour.leadIn }}
      </p>
    </div>

    <div class="flex flex-col items-center gap-3 py-1 story-step-2">
      <div class="relative inline-flex items-center justify-center">
        <div
          class="absolute inset-0 -m-5 rounded-full blur-2xl opacity-45 pointer-events-none"
          :style="{ backgroundColor: stats.soulColour.hex }"
        ></div>
        <BeerColorGlass :ebc="stats.soulColour.ebc" class="relative" />
      </div>

      <div class="space-y-2 px-2">
        <h3
          class="font-display text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight"
        >
          {{ stats.soulColour.colourName }}
        </h3>
        <div class="flex items-center justify-center">
          <span
            class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-base-200/85 border border-amber-500/30 text-xs font-black tracking-wide text-amber-300 tabular-nums leading-none"
          >
            <span
              class="w-2.5 h-2.5 rounded-full border border-white/40 shrink-0"
              :style="{ backgroundColor: stats.soulColour.hex }"
            ></span>
            <span><AnimatedNumber :value="stats.soulColour.ebc" /> EBC</span>
          </span>
        </div>
        <p class="text-xs sm:text-sm text-base-content/80 leading-relaxed max-w-sm mx-auto pt-0.5">
          {{ stats.soulColour.description }}
        </p>
      </div>
    </div>

    <!-- EBC Colour Spectrum Bar -->
    <div
      class="bg-base-200/75 rounded-2xl p-4 border border-base-content/10 space-y-3 text-left story-step-3"
    >
      <div class="flex items-center justify-between text-xs">
        <span class="text-base-content/60 font-semibold">{{
          t('wrapped.taste.soulColourScale')
        }}</span>
        <span class="badge badge-warning badge-sm font-black text-neutral-950">
          {{ stats.soulColour.vibeLabel }}
        </span>
      </div>
      <div class="space-y-1.5">
        <div class="relative h-2.5 rounded-full bg-base-300">
          <div
            class="absolute inset-0 rounded-full"
            :style="{ background: ebcSpectrumGradient }"
          ></div>
          <div
            class="story-pin-pop absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-white shadow-lg"
            :style="{
              left: `${stats.soulColour.spectrumPercent}%`,
              backgroundColor: stats.soulColour.hex,
            }"
          ></div>
        </div>
        <div class="grid grid-cols-3 text-[10px] font-bold text-base-content/55">
          <span class="text-left">{{ t('wrapped.taste.scalePale') }}</span>
          <span class="text-center">{{ t('wrapped.taste.scaleCopper') }}</span>
          <span class="text-right">{{ t('wrapped.taste.scaleBlack') }}</span>
        </div>
      </div>
    </div>
  </div>

  <!-- HOOFDSTUK 1: BEER AGE (Magazine Cover + Style Spectrum) -->
  <div
    v-else-if="slide === 'beer-age' && stats.beerAge"
    class="text-center space-y-5 max-w-md mx-auto py-1"
  >
    <p class="text-xs sm:text-sm text-base-content/75 font-semibold story-step-1">
      {{ storyCopy.beerAge.leadIn }}
    </p>

    <div class="py-1 story-step-2">
      <span
        class="text-7xl sm:text-8xl font-display font-black tabular-nums text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-amber-400 to-amber-600 leading-none tracking-tight block"
      >
        <AnimatedNumber :value="stats.beerAge.age" />
      </span>
      <span class="text-xs font-black uppercase tracking-[0.25em] text-warning/90 block mt-1">
        {{ t('wrapped.taste.beerYears') }}
      </span>
    </div>

    <div class="space-y-2 px-2 story-step-2">
      <h3 class="font-display text-xl sm:text-2xl font-black text-white">
        {{ stats.beerAge.personaTitle }}
      </h3>
      <p class="text-xs sm:text-sm text-base-content/80 leading-relaxed">
        {{ stats.beerAge.personaDescription }}
      </p>
      <div
        v-if="stats.beerAge.traits.length > 0"
        class="flex flex-wrap items-center justify-center gap-1.5 pt-1"
      >
        <span
          v-for="trait in stats.beerAge.traits"
          :key="trait"
          class="badge badge-neutral badge-sm border border-amber-500/25 text-amber-200 font-bold px-2.5 py-2.5"
        >
          {{ trait }}
        </span>
      </div>
    </div>

    <!-- Style Spectrum Bar -->
    <div
      class="bg-base-200/75 rounded-2xl p-4 border border-base-content/10 space-y-3 text-left story-step-3"
    >
      <div class="flex items-center justify-between text-xs">
        <span class="text-base-content/60 font-semibold">{{
          t('wrapped.taste.styleProfile')
        }}</span>
        <span class="badge badge-warning badge-sm font-black text-neutral-950">
          {{ formatBeerAgeVibe(stats.beerAge.dominantVibe) }}
        </span>
      </div>
      <div class="space-y-1.5">
        <div class="relative h-2 rounded-full bg-base-300">
          <div
            class="absolute inset-0 rounded-full bg-gradient-to-r from-emerald-400/40 via-amber-400/40 to-amber-600/50"
          ></div>
          <div
            class="story-pin-pop absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-amber-300 border-2 border-neutral-950 shadow-md shadow-amber-400/50"
            :style="{ left: `${beerAgeSpectrumPercent}%` }"
          ></div>
        </div>
        <div class="flex items-center justify-between text-[10px] font-bold">
          <span
            :class="
              stats.beerAge.dominantVibe === 'modern' ? 'text-amber-300' : 'text-base-content/50'
            "
          >
            {{ t('wrapped.taste.modernCraft') }}
          </span>
          <span
            :class="
              stats.beerAge.dominantVibe === 'classic' ? 'text-amber-300' : 'text-base-content/50'
            "
          >
            {{ t('wrapped.taste.classic') }}
          </span>
        </div>
      </div>
      <div class="flex items-center justify-between text-xs pt-1.5 border-t border-white/5">
        <span class="text-base-content/60 font-semibold">{{ t('wrapped.taste.weightedAbv') }}</span>
        <span class="font-black text-white">
          {{ formatScore(stats.beerAge.weightedAbv) }}% ABV
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { WrappedStats, BeerAgeVibe } from '@/types';
import type { WrappedStoryCopy } from '@/services/wrappedStory';
import { formatScore } from '@/services/wrapped';
import { convertEbcToHex } from '@/services/ebcColor';
import { StarIcon } from '@heroicons/vue/24/solid';
import WrappedBeerThumb from '../WrappedBeerThumb.vue';
import AnimatedNumber from '../animations/AnimatedNumber.vue';
import AnimatedCrownIcon from '../animations/AnimatedCrownIcon.vue';
import BeerColorGlass from '../animations/BeerColorGlass.vue';

const { t } = useI18n();

const props = defineProps<{
  slide: string;
  stats: WrappedStats;
  storyCopy: WrappedStoryCopy;
}>();

const ebcSpectrumGradient = `linear-gradient(to right, ${[4, 10, 20, 32, 48, 75, 120]
  .map((ebc) => `${convertEbcToHex(ebc)} ${Math.round(Math.pow(ebc / 120, 0.65) * 100)}%`)
  .join(', ')})`;

const beerAgeSpectrumPercent = computed(() => {
  const vibe = props.stats.beerAge?.dominantVibe;
  if (vibe === 'modern') return 18;
  if (vibe === 'classic') return 82;
  return 50;
});

function formatBeerAgeVibe(vibe: BeerAgeVibe): string {
  if (vibe === 'classic') return t('wrapped.taste.classic');
  if (vibe === 'modern') return t('wrapped.taste.modernCraft');
  return t('wrapped.taste.balanced');
}

function formatScoreComparison(diff: number): string {
  if (Math.abs(diff) < 0.1) {
    return t('wrapped.taste.scoreEqual');
  }
  if (diff > 0) {
    return t('wrapped.taste.scoreAbove', { diff: formatScore(diff) });
  }
  return t('wrapped.taste.scoreBelow', { diff: formatScore(diff) });
}
</script>
