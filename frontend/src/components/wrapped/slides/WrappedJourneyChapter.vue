<template>
  <!-- HOOFDSTUK 2 OPENER: JOUW REIS -->
  <div v-if="slide === 'chapter-journey'" class="text-center space-y-6 max-w-md mx-auto py-6">
    <div class="relative inline-block mx-auto story-step-1">
      <div
        class="absolute inset-0 -m-4 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none"
      ></div>
      <HedgehogIcon pose="advent-box" class="relative w-24 h-24 sm:w-28 sm:h-28" />
    </div>

    <div class="space-y-3 story-step-2">
      <span class="text-xs font-black uppercase tracking-[0.2em] text-emerald-300 block">
        {{ storyCopy.journeyOpener.kicker }}
      </span>
      <h3 class="text-2xl sm:text-4xl font-black text-white leading-tight">
        {{ storyCopy.journeyOpener.headline }}
      </h3>
    </div>

    <p class="text-sm sm:text-base font-bold text-amber-300 story-step-3">
      {{ storyCopy.journeyOpener.teaser }}
    </p>
  </div>

  <!-- HOOFDSTUK 2: ADVENT STREAK -->
  <div v-else-if="slide === 'advent-streak'" class="text-center space-y-5 max-w-md mx-auto">
    <div class="space-y-1 story-step-1">
      <AnimatedFlameIcon v-if="!stats.isWareAdventist" />
      <h3 class="text-2xl sm:text-3xl font-black text-white leading-tight">
        {{ storyCopy.streak.headline }}
      </h3>
      <p class="text-xs sm:text-sm text-base-content/70">
        Bieren geproefd op de dag dat het deurtje open ging.
      </p>
    </div>

    <div
      v-if="stats.isWareAdventist"
      class="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 text-neutral-950 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-3 story-step-2"
    >
      <HedgehogIcon pose="thumbs-up" class="w-16 h-16 mx-auto" />
      <h4 class="text-2xl font-black tracking-tight uppercase">Ware Adventist</h4>
      <p class="text-sm font-bold leading-relaxed">
        {{ storyCopy.streak.reaction }}
      </p>
    </div>

    <div v-else class="space-y-4">
      <div class="flex items-center justify-center gap-3 story-step-2">
        <span
          class="badge badge-lg bg-base-200 border border-emerald-500/35 text-emerald-300 font-black px-3.5 py-3"
        >
          {{ stats.sameDayCount }}/{{ stats.totalBeers }} op tijd ({{ onTimePercentage }}%)
        </span>
        <span
          class="badge badge-lg bg-base-200 border border-orange-500/35 text-orange-300 font-black px-3.5 py-3"
        >
          🔥 <AnimatedNumber :value="stats.longestSameDayStreak" /> dg streak
        </span>
      </div>

      <AdventStreakHeatmap
        v-if="stats.adventDays.length > 0"
        :days="stats.adventDays"
        class="story-step-2"
      />

      <p class="text-xs sm:text-sm text-base-content/75 italic story-step-3">
        {{ storyCopy.streak.reaction }}
      </p>
    </div>
  </div>

  <!-- HOOFDSTUK 2: DAILY PACE -->
  <div v-else-if="slide === 'daily-pace' && stats.dailyPace" class="space-y-5 max-w-md mx-auto">
    <div class="text-center space-y-2 py-1">
      <BeerCapPopIcon class="story-step-1" />
      <span
        class="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-amber-300 to-amber-500 leading-none block story-step-1"
      >
        <AnimatedNumber :value="stats.dailyPace.maxBeersInOneDay" />
      </span>
      <h3 class="text-xl sm:text-2xl font-black text-white leading-tight story-step-2">
        {{ storyCopy.dailyPace.headline }}
      </h3>
      <p class="text-xs sm:text-sm text-base-content/75 story-step-2">
        {{ storyCopy.dailyPace.body }}
      </p>
    </div>

    <!-- Fanned Bottle Photos from Peak Day -->
    <div
      v-if="peakDayBeers.length > 0"
      class="flex items-center justify-center -space-x-2 py-1 story-step-2"
    >
      <router-link
        v-for="(beer, idx) in peakDayBeers"
        :key="beer.id"
        :to="`/bier/${beer.id}`"
        class="transition-transform hover:scale-110 hover:z-20"
        :style="{
          transform: `rotate(${(idx - (peakDayBeers.length - 1) / 2) * 5}deg)`,
        }"
        :title="beer.name"
      >
        <WrappedBeerThumb :beer="beer" size="md" class="ring-2 ring-amber-400/50 shadow-xl" />
      </router-link>
    </div>

    <div
      v-if="stats.dailyPace.multiBeerDays.length > 0"
      class="space-y-2 border-l-2 border-amber-500/35 pl-3.5 ml-2 story-step-3"
    >
      <div
        v-for="day in stats.dailyPace.multiBeerDays.slice(0, 4)"
        :key="day.dateKey"
        class="bg-base-200/75 rounded-xl p-3 border border-base-content/10 space-y-1"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs sm:text-sm font-black text-white">
            {{ day.formattedDate }}
          </span>
          <span class="badge badge-warning badge-sm font-black text-neutral-950">
            {{ day.count }} bieren
          </span>
        </div>
        <p class="text-[11px] text-base-content/70 leading-snug">
          {{ day.beers.map((b) => b.name).join(' · ') }}
        </p>
      </div>
    </div>
  </div>

  <!-- HOOFDSTUK 2: EARLIEST BEER -->
  <div
    v-else-if="slide === 'earliest-beer' && stats.earliestBeer"
    class="text-center space-y-5 max-w-md mx-auto py-1"
  >
    <p class="text-sm sm:text-base font-bold text-base-content/80 story-step-1">
      {{ storyCopy.earliestBeer.leadIn }}
    </p>

    <div
      class="bg-base-200/75 rounded-3xl p-5 sm:p-6 border border-amber-500/25 flex flex-col min-[380px]:flex-row items-center justify-center gap-5 story-step-2"
    >
      <BeerClockIcon :hour="stats.earliestBeer.hour" :minute="stats.earliestBeer.minute" />

      <div class="text-center min-[380px]:text-left space-y-1.5">
        <span class="badge badge-warning badge-sm font-black text-neutral-950">
          {{ stats.earliestBeer.label }}
        </span>
        <span
          class="text-5xl sm:text-6xl font-black font-mono text-amber-300 tracking-tighter block leading-none drop-shadow-[0_0_18px_rgba(245,158,11,0.35)]"
        >
          {{ stats.earliestBeer.formattedTime }}
        </span>
        <span class="text-xs text-base-content/65 font-semibold block">
          op {{ stats.earliestBeer.formattedDate }}
        </span>
      </div>
    </div>

    <div class="space-y-3 story-step-3">
      <router-link
        :to="`/bier/${stats.earliestBeer.beer.id}`"
        class="bg-base-200/80 hover:bg-base-200 rounded-2xl p-3 border border-amber-500/25 hover:border-amber-500/50 flex items-center gap-3 text-left transition-colors"
      >
        <WrappedBeerThumb :beer="stats.earliestBeer.beer" size="sm" />
        <div class="min-w-0 flex-1">
          <h4 class="font-extrabold text-sm sm:text-base text-white truncate">
            {{ stats.earliestBeer.beer.name }}
          </h4>
          <p class="text-xs text-base-content/60 truncate">
            {{ stats.earliestBeer.beer.brewery }}
          </p>
        </div>
        <ChevronRightIcon class="w-4 h-4 text-amber-400 shrink-0" />
      </router-link>

      <p class="text-xs sm:text-sm text-base-content/75 italic">
        {{ stats.earliestBeer.subtitle }}
      </p>
    </div>
  </div>

  <!-- HOOFDSTUK 2: PUNCTUALITY -->
  <div v-else-if="slide === 'punctuality'" class="space-y-5 max-w-md mx-auto">
    <div class="text-center space-y-1.5 story-step-1">
      <AnimatedSpeedIcon :mode="stats.punctuality.classification" />
      <p class="text-xs sm:text-sm font-semibold text-base-content/70">
        {{ storyCopy.punctuality.leadIn }}
      </p>
      <h3 class="text-2xl sm:text-3xl font-black text-white">
        {{ storyCopy.punctuality.headline }}
      </h3>
      <p class="text-xs sm:text-sm text-base-content/75">
        Gemiddeld
        <strong class="text-warning font-black">{{ stats.punctuality.formattedDuration }}</strong>
        {{ stats.punctuality.classification === 'early' ? 'eerder' : 'later' }}
        dan de andere proevers.
      </p>
    </div>

    <!-- Relative Timing Track -->
    <div
      class="bg-base-200/80 rounded-2xl p-4 border border-base-content/10 space-y-3 story-step-2"
    >
      <div class="flex items-center justify-between text-[11px] font-bold">
        <span class="text-emerald-400">Eerder</span>
        <span class="text-base-content/50">De groep</span>
        <span class="text-sky-400">Later</span>
      </div>
      <div class="relative h-2.5 rounded-full bg-base-300">
        <div
          class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-4 rounded-full bg-base-content/40"
        ></div>
        <div
          class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-black shadow-md"
          :class="
            stats.punctuality.classification === 'early'
              ? 'bg-emerald-400 text-neutral-950 left-[22%]'
              : 'bg-sky-400 text-neutral-950 left-[78%]'
          "
        >
          Jij
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 story-step-3">
      <router-link
        v-if="stats.punctuality.fastest"
        :to="`/bier/${stats.punctuality.fastest.beer.id}`"
        class="bg-base-200/80 hover:bg-base-200 rounded-2xl p-3.5 border border-base-content/10 hover:border-amber-500/40 text-xs block transition-colors"
      >
        <span class="text-[10px] font-black uppercase text-emerald-400 block">
          🚀 Je beste timing
        </span>
        <h5 class="font-bold text-white truncate mt-1">
          {{ stats.punctuality.fastest.beer.name }}
        </h5>
        <p class="text-base-content/60 text-[11px]">
          {{ stats.punctuality.fastest.formattedDuration }}
          {{ stats.punctuality.fastest.diffMs < 0 ? 'eerder' : 'later' }}
        </p>
      </router-link>

      <router-link
        v-if="stats.punctuality.slowest"
        :to="`/bier/${stats.punctuality.slowest.beer.id}`"
        class="bg-base-200/80 hover:bg-base-200 rounded-2xl p-3.5 border border-base-content/10 hover:border-amber-500/40 text-xs block transition-colors"
      >
        <span class="text-[10px] font-black uppercase text-amber-400 block">
          ⏳ Je grootste vertraging
        </span>
        <h5 class="font-bold text-white truncate mt-1">
          {{ stats.punctuality.slowest.beer.name }}
        </h5>
        <p class="text-base-content/60 text-[11px]">
          {{ stats.punctuality.slowest.formattedDuration }}
          {{ stats.punctuality.slowest.diffMs < 0 ? 'eerder' : 'later' }}
        </p>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { WrappedStats } from '@/types';
import type { WrappedStoryCopy } from '@/services/wrappedStory';
import { ChevronRightIcon } from '@heroicons/vue/24/outline';
import HedgehogIcon from '@/components/HedgehogIcon.vue';
import WrappedBeerThumb from '../WrappedBeerThumb.vue';
import AnimatedNumber from '../animations/AnimatedNumber.vue';
import AnimatedFlameIcon from '../animations/AnimatedFlameIcon.vue';
import AdventStreakHeatmap from '../animations/AdventStreakHeatmap.vue';
import BeerCapPopIcon from '../animations/BeerCapPopIcon.vue';
import BeerClockIcon from '../animations/BeerClockIcon.vue';
import AnimatedSpeedIcon from '../animations/AnimatedSpeedIcon.vue';

const props = defineProps<{
  slide: string;
  stats: WrappedStats;
  storyCopy: WrappedStoryCopy;
}>();

const onTimePercentage = computed(() => {
  if (props.stats.totalBeers <= 0) return 0;
  return Math.round((props.stats.sameDayCount / props.stats.totalBeers) * 100);
});

const peakDayBeers = computed(() => {
  const peak = props.stats.dailyPace?.peakDays[0];
  if (!peak || peak.beers.length < 2) return [];
  return peak.beers.slice(0, 5);
});
</script>
