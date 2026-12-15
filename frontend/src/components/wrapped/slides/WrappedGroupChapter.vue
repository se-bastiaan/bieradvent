<template>
  <!-- HOOFDSTUK 3 OPENER: JIJ & DE GROEP -->
  <div v-if="slide === 'chapter-group'" class="text-center space-y-6 max-w-md mx-auto py-6">
    <div class="relative inline-block mx-auto story-step-1">
      <div
        class="absolute inset-0 -m-4 rounded-full bg-indigo-400/20 blur-2xl pointer-events-none"
      ></div>
      <BeerCheersIcon class="relative" />
    </div>

    <div class="space-y-3 story-step-2">
      <span class="text-xs font-black uppercase tracking-[0.2em] text-indigo-300 block">
        {{ storyCopy.groupOpener.kicker }}
      </span>
      <h3 class="text-3xl sm:text-4xl font-black text-white leading-tight">
        {{ storyCopy.groupOpener.headline }}
      </h3>
    </div>

    <p class="text-sm sm:text-base text-base-content/80 leading-relaxed story-step-3">
      {{ storyCopy.groupOpener.body }}
    </p>
  </div>

  <!-- HOOFDSTUK 3: GENEROSITY -->
  <div v-else-if="slide === 'generosity'" class="space-y-5 max-w-md mx-auto">
    <div class="text-center space-y-1.5 story-step-1">
      <p class="text-xs sm:text-sm font-semibold text-base-content/70">
        {{ storyCopy.generosity.leadIn }}
      </p>
      <AnimatedScaleIcon :mode="stats.generosity.classification" />
      <h3 class="text-2xl sm:text-3xl font-black text-white">
        {{ storyCopy.generosity.headline }}
      </h3>
      <p class="text-xs sm:text-sm text-base-content/75">
        {{ storyCopy.generosity.body }}
      </p>
    </div>

    <!-- 0-10 Dual Bars -->
    <div
      class="bg-base-200/80 rounded-2xl p-5 border border-base-content/10 space-y-4 story-step-2"
    >
      <div class="space-y-1.5">
        <div class="flex items-center justify-between text-xs font-bold">
          <span class="text-warning">Jouw gemiddelde</span>
          <span class="text-base font-black text-warning flex items-center gap-1">
            <StarIcon class="w-4 h-4" />
            {{ formatScore(stats.generosity.userAverage) }}
          </span>
        </div>
        <div class="h-3 rounded-full bg-base-300 overflow-hidden">
          <div
            class="story-bar-fill h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300"
            :style="{
              width: `${Math.max(4, Math.min(100, stats.generosity.userAverage * 10))}%`,
            }"
          ></div>
        </div>
      </div>

      <div class="space-y-1.5">
        <div class="flex items-center justify-between text-xs font-bold">
          <span class="text-stone-300">De rest van de groep</span>
          <span class="text-base font-black text-white flex items-center gap-1">
            <StarIcon class="w-4 h-4 text-stone-400" />
            {{ formatScore(stats.generosity.communityAverage) }}
          </span>
        </div>
        <div class="h-3 rounded-full bg-base-300 overflow-hidden">
          <div
            class="story-bar-fill h-full rounded-full bg-stone-400/80"
            :style="{
              width: `${Math.max(4, Math.min(100, stats.generosity.communityAverage * 10))}%`,
            }"
          ></div>
        </div>
      </div>
    </div>
  </div>

  <!-- HOOFDSTUK 3: BEER BUDDY -->
  <div
    v-else-if="slide === 'beer-buddy' && stats.beerBuddy"
    class="text-center space-y-5 max-w-md mx-auto"
  >
    <div class="space-y-1 story-step-1">
      <BeerCheersIcon class="mx-auto" />
      <p class="text-xs sm:text-sm font-semibold text-base-content/75">
        {{ storyCopy.beerBuddy.leadIn }}
      </p>
      <h3 class="text-2xl sm:text-3xl font-black text-white">Jouw Bierbuddy</h3>
    </div>

    <div class="flex flex-col items-center gap-3 py-1 story-step-2">
      <div class="flex items-center justify-center">
        <div
          class="w-16 h-16 rounded-full bg-base-300 border-2 border-amber-400/60 text-amber-300 font-black text-xl flex items-center justify-center shadow-lg"
        >
          {{ firstName.charAt(0).toUpperCase() }}
        </div>
        <span
          class="-mx-2 z-10 inline-flex items-center justify-center rounded-full bg-neutral-950 text-amber-300 border-2 border-amber-400 ring-4 ring-base-100/90 font-black text-sm tabular-nums px-3.5 py-1.5 shadow-xl"
        >
          <AnimatedNumber :value="stats.beerBuddy.matchPercentage" suffix="%" />
        </span>
        <div
          class="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-amber-700 border-2 border-amber-200/80 text-neutral-950 font-black text-xl flex items-center justify-center shadow-lg"
        >
          {{ stats.beerBuddy.userName.charAt(0).toUpperCase() }}
        </div>
      </div>

      <div>
        <h4 class="text-2xl font-black text-white">
          {{ stats.beerBuddy.userName }}
        </h4>
        <p class="text-xs text-base-content/70 mt-0.5">
          {{ stats.beerBuddy.sharedBeersCount }} bieren samen · gem. verschil
          <strong class="text-warning"
            >{{ formatScore(stats.beerBuddy.averageScoreDiff) }} pt</strong
          >
        </p>
      </div>
    </div>

    <router-link
      v-if="stats.beerBuddy.sharedFavoriteBeer"
      :to="`/bier/${stats.beerBuddy.sharedFavoriteBeer.beer.id}`"
      class="bg-base-200/80 hover:bg-base-200 rounded-2xl p-3.5 border border-amber-500/25 hover:border-amber-500/50 flex items-center gap-3 text-left transition-colors story-step-3"
    >
      <WrappedBeerThumb :beer="stats.beerBuddy.sharedFavoriteBeer.beer" size="sm" />
      <div class="min-w-0 flex-1 space-y-0.5">
        <span class="text-[10px] font-black uppercase tracking-wider text-warning block">
          🍻 Jullie gezamenlijke favoriet
        </span>
        <p class="text-sm font-extrabold text-white truncate">
          {{ stats.beerBuddy.sharedFavoriteBeer.beer.name }}
        </p>
        <p class="text-[11px] text-base-content/70">
          Jij:
          <strong class="text-warning">{{
            formatScore(stats.beerBuddy.sharedFavoriteBeer.userScore)
          }}</strong>
          · {{ stats.beerBuddy.userName.split(' ')[0] }}:
          <strong class="text-white">{{
            formatScore(stats.beerBuddy.sharedFavoriteBeer.buddyScore)
          }}</strong>
        </p>
      </div>
    </router-link>
  </div>

  <!-- HOOFDSTUK 3: MOST DIVISIVE -->
  <div
    v-else-if="slide === 'most-divisive' && stats.mostDivisive"
    class="text-center space-y-5 max-w-md mx-auto"
  >
    <div class="space-y-1 story-step-1">
      <AnimatedLightningIcon />
      <p class="text-xs sm:text-sm font-semibold text-base-content/75">
        {{ storyCopy.mostDivisive.leadIn }}
      </p>
      <h3 class="text-2xl sm:text-3xl font-black text-white">Meest verdeelde bier</h3>
    </div>

    <router-link
      :to="`/bier/${stats.mostDivisive.beer.id}`"
      class="block group space-y-3 story-step-2"
    >
      <WrappedBeerThumb
        :beer="stats.mostDivisive.beer"
        size="hero"
        class="mx-auto ring-2 ring-indigo-400/45 shadow-2xl group-hover:scale-105 transition-transform"
      />
      <div class="space-y-0.5">
        <h4
          class="text-xl sm:text-2xl font-black text-white group-hover:text-amber-300 transition-colors"
        >
          {{ stats.mostDivisive.beer.name }}
        </h4>
        <p class="text-xs text-base-content/60 font-semibold">
          {{ stats.mostDivisive.beer.brewery }}
        </p>
      </div>
    </router-link>

    <div
      class="bg-base-200/80 rounded-2xl p-4 border border-base-content/10 space-y-4 story-step-3"
    >
      <div class="grid grid-cols-3 items-center gap-2 text-center">
        <div class="bg-base-300/80 rounded-xl p-2.5 border border-error/25">
          <span class="text-[10px] font-bold uppercase text-error/90 block">Laagste</span>
          <span class="text-xl font-black text-white">
            {{ formatScore(stats.mostDivisive.minScore) }}
          </span>
        </div>

        <div class="flex flex-col items-center justify-center">
          <span class="badge badge-warning badge-sm font-black text-neutral-950">
            {{ formatScore(divisiveSpread) }} pt
          </span>
          <span class="text-[10px] font-bold text-base-content/60 mt-1"> verschil </span>
        </div>

        <div class="bg-base-300/80 rounded-xl p-2.5 border border-emerald-500/25">
          <span class="text-[10px] font-bold uppercase text-emerald-400 block">Hoogste</span>
          <span class="text-xl font-black text-white">
            {{ formatScore(stats.mostDivisive.maxScore) }}
          </span>
        </div>
      </div>

      <div class="space-y-1.5 px-1">
        <div class="relative h-2 rounded-full bg-base-300">
          <div
            class="absolute top-0 bottom-0 rounded-full bg-amber-400/35"
            :style="divisiveRangeStyle"
          ></div>
          <div
            class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-error border-2 border-neutral-950"
            :style="{
              left: `${Math.max(3, Math.min(97, stats.mostDivisive.minScore * 10))}%`,
            }"
          ></div>
          <div
            class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-emerald-400 border-2 border-neutral-950"
            :style="{
              left: `${Math.max(3, Math.min(97, stats.mostDivisive.maxScore * 10))}%`,
            }"
          ></div>
          <div
            v-if="stats.mostDivisive.userScore !== undefined"
            class="story-pin-pop absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-amber-300 border-2 border-neutral-950 shadow-md shadow-amber-400/50 z-10"
            :style="{
              left: `${Math.max(4, Math.min(96, stats.mostDivisive.userScore * 10))}%`,
            }"
          ></div>
        </div>

        <div class="flex items-center justify-between text-[10px] text-base-content/50 font-mono">
          <span>0</span>
          <span
            v-if="storyCopy.mostDivisive.userPositionText"
            class="text-amber-300 font-sans font-bold text-xs"
          >
            ● {{ storyCopy.mostDivisive.userPositionText }}
          </span>
          <span>10</span>
        </div>
      </div>
    </div>
  </div>

  <!-- HOOFDSTUK 3: COMMUNITY LEAST FAVORITE -->
  <div
    v-else-if="slide === 'community-least' && stats.communityLeastFavorite"
    class="text-center space-y-5 max-w-md mx-auto py-2"
  >
    <div class="space-y-1 story-step-1">
      <AnimatedSkullIcon />
      <p class="text-xs sm:text-sm font-semibold text-base-content/75">
        {{ storyCopy.communityLeast.leadIn }}
      </p>
      <h3 class="text-2xl sm:text-3xl font-black text-white">Minst populaire bier</h3>
    </div>

    <router-link
      :to="`/bier/${stats.communityLeastFavorite.beer.id}`"
      class="block group space-y-4 py-1 story-step-2"
    >
      <WrappedBeerThumb
        :beer="stats.communityLeastFavorite.beer"
        size="hero"
        class="mx-auto shadow-2xl group-hover:scale-105 transition-transform"
      />

      <div class="space-y-1">
        <h4
          class="text-xl sm:text-2xl font-black text-white group-hover:text-amber-300 transition-colors"
        >
          {{ stats.communityLeastFavorite.beer.name }}
        </h4>
        <p class="text-xs sm:text-sm text-base-content/60 font-semibold">
          {{ stats.communityLeastFavorite.beer.brewery }}
        </p>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-2">
        <span
          class="inline-flex items-center gap-1.5 bg-base-200 px-4 py-2 rounded-2xl border border-base-content/15 text-lg font-black text-stone-200"
        >
          <StarIcon class="w-5 h-5 text-stone-400" />
          {{ formatScore(stats.communityLeastFavorite.averageScore) }}
          <span class="text-xs font-semibold text-base-content/50">
            ({{ stats.communityLeastFavorite.totalRatings }})
          </span>
        </span>
        <span
          v-if="stats.communityLeastFavorite.userScore !== undefined"
          class="badge badge-neutral badge-lg border border-base-content/15 text-stone-300 font-bold"
        >
          Jij: {{ formatScore(stats.communityLeastFavorite.userScore) }}
        </span>
      </div>
    </router-link>

    <p class="text-xs sm:text-sm text-base-content/75 italic story-step-3">
      {{ storyCopy.communityLeast.reaction }}
    </p>
  </div>

  <!-- HOOFDSTUK 3 CLIMAX: #1 PUBLIEKSFAVORIET -->
  <div
    v-else-if="slide === 'community-favorite' && stats.communityFavorite"
    class="text-center space-y-5 max-w-md mx-auto py-1"
  >
    <div class="space-y-1.5 story-step-1">
      <AnimatedTrophyIcon />
      <p class="text-xs sm:text-sm font-semibold text-amber-200/90">
        {{ storyCopy.communityFavorite.leadIn }}
      </p>
      <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
        De #1 Publieksfavoriet
      </span>
    </div>

    <router-link
      :to="`/bier/${stats.communityFavorite.beer.id}`"
      class="block group space-y-4 py-2 story-step-2"
    >
      <div class="relative inline-block mx-auto">
        <div
          class="absolute inset-0 -m-5 rounded-full bg-amber-400/25 blur-2xl pointer-events-none"
        ></div>
        <WrappedBeerThumb
          :beer="stats.communityFavorite.beer"
          size="hero"
          class="relative mx-auto ring-4 ring-warning/70 shadow-2xl shadow-amber-500/35 group-hover:scale-105 transition-transform"
        />
        <div
          class="absolute -bottom-2 -right-3 w-11 h-11 rounded-full bg-neutral-950 border-2 border-warning flex items-center justify-center shadow-lg"
        >
          <HedgehogIcon pose="thumbs-up" class="w-8 h-8" />
        </div>
      </div>

      <div class="space-y-1 pt-1">
        <h3
          class="text-2xl sm:text-3xl font-black text-white group-hover:text-amber-300 transition-colors"
        >
          {{ stats.communityFavorite.beer.name }}
        </h3>
        <p class="text-xs sm:text-sm text-base-content/70 font-semibold">
          {{ stats.communityFavorite.beer.brewery }} ·
          {{ stats.communityFavorite.beer.style }}
        </p>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
        <span
          class="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-500/25 to-yellow-400/20 px-4 py-2 rounded-2xl border border-warning/50 text-2xl font-black text-warning shadow-lg"
        >
          <StarIcon class="w-5 h-5" />
          <AnimatedNumber :value="stats.communityFavorite.averageScore" :decimals="1" />
          <span class="text-xs font-semibold text-base-content/70">
            ({{ stats.communityFavorite.totalRatings }} reviews)
          </span>
        </span>
      </div>

      <div v-if="storyCopy.communityFavorite.personalBadge" class="pt-1 story-step-3">
        <span
          class="badge badge-md font-black shadow-md"
          :class="
            isCommunityFavoriteAlsoUserTop
              ? 'badge-warning badge-lg text-neutral-950'
              : 'badge-neutral border border-amber-500/35 text-amber-300'
          "
        >
          {{ storyCopy.communityFavorite.personalBadge }}
        </span>
      </div>
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { WrappedStats } from '@/types';
import type { WrappedStoryCopy } from '@/services/wrappedStory';
import { formatScore } from '@/services/wrapped';
import { StarIcon } from '@heroicons/vue/24/solid';
import HedgehogIcon from '@/components/HedgehogIcon.vue';
import WrappedBeerThumb from '../WrappedBeerThumb.vue';
import AnimatedNumber from '../animations/AnimatedNumber.vue';
import BeerCheersIcon from '../animations/BeerCheersIcon.vue';
import AnimatedScaleIcon from '../animations/AnimatedScaleIcon.vue';
import AnimatedLightningIcon from '../animations/AnimatedLightningIcon.vue';
import AnimatedSkullIcon from '../animations/AnimatedSkullIcon.vue';
import AnimatedTrophyIcon from '../animations/AnimatedTrophyIcon.vue';

const props = defineProps<{
  slide: string;
  stats: WrappedStats;
  storyCopy: WrappedStoryCopy;
  firstName: string;
}>();

const isCommunityFavoriteAlsoUserTop = computed(
  () =>
    Boolean(props.stats.communityFavorite) &&
    props.stats.topFive[0]?.beer.id === props.stats.communityFavorite?.beer.id,
);

const divisiveSpread = computed(() => {
  const d = props.stats.mostDivisive;
  if (!d) return 0;
  return Math.max(0, d.maxScore - d.minScore);
});

const divisiveRangeStyle = computed(() => {
  const d = props.stats.mostDivisive;
  if (!d) return { left: '0%', width: '0%' };
  const left = Math.max(0, Math.min(100, d.minScore * 10));
  const right = Math.max(left, Math.min(100, d.maxScore * 10));
  return {
    left: `${left}%`,
    width: `${Math.max(4, right - left)}%`,
  };
});
</script>
