<template>
  <div class="text-center space-y-5">
    <div class="space-y-1 story-step-1">
      <h3 class="text-2xl sm:text-3xl font-black text-white">
        {{ brandConfig.shortName }} Wrapped {{ stats.year }}
      </h3>
      <p class="text-xs sm:text-sm text-base-content/70">
        Deel jouw officiële terugblik met de rest van de groep!
      </p>
    </div>

    <div
      id="wrapped-summary-card"
      class="foil-shimmer bg-gradient-to-br from-neutral via-base-100 to-amber-950/80 rounded-3xl p-5 sm:p-6 max-w-md mx-auto border-2 border-amber-500/40 shadow-2xl space-y-4 text-left relative overflow-hidden story-step-2"
    >
      <div class="flex items-center justify-between border-b border-amber-500/20 pb-3.5">
        <div>
          <span class="text-[10px] font-heading font-black uppercase tracking-wider text-warning">
            Officiële terugblik
          </span>
          <h4 class="text-lg sm:text-xl font-black text-white">
            {{ firstName }}
          </h4>
        </div>
        <div v-if="stats.topFive.length > 0" class="flex items-center -space-x-2">
          <WrappedBeerThumb
            v-for="(item, idx) in stats.topFive.slice(0, 3)"
            :key="`fan-${item.beer.id}`"
            :beer="item.beer"
            size="sm"
            class="ring-2 ring-amber-400/60 shadow-lg"
            :style="{ transform: `rotate(${(idx - 1) * 8}deg)` }"
          />
        </div>
        <HedgehogIcon v-else pose="toast" class="w-12 h-12" />
      </div>

      <!-- 4 Balanced Mini KPI Tiles -->
      <div class="grid grid-cols-4 gap-2 text-center">
        <div class="bg-base-200/80 rounded-xl py-2 px-1 border border-base-content/10">
          <span
            class="text-sm sm:text-base font-heading font-black text-warning block leading-tight"
          >
            {{ stats.reviewedBeers }}/{{ stats.totalBeers }}
          </span>
          <span class="text-[9px] uppercase font-bold text-base-content/60">Bieren</span>
        </div>
        <div class="bg-base-200/80 rounded-xl py-2 px-1 border border-base-content/10">
          <span
            class="text-sm sm:text-base font-heading font-black text-amber-400 block leading-tight"
          >
            {{ stats.hasReviews ? formatScore(stats.averageScore) : '—' }}
          </span>
          <span class="text-[9px] uppercase font-bold text-base-content/60">Gem.</span>
        </div>
        <div class="bg-base-200/80 rounded-xl py-2 px-1 border border-base-content/10">
          <span
            class="text-sm sm:text-base font-heading font-black text-emerald-400 block leading-tight"
          >
            {{ stats.sameDayCount }}
          </span>
          <span class="text-[9px] uppercase font-bold text-base-content/60">Op tijd</span>
        </div>
        <div class="bg-base-200/80 rounded-xl py-2 px-1 border border-base-content/10">
          <span
            class="text-sm sm:text-base font-heading font-black text-orange-400 block leading-tight"
          >
            {{ stats.longestSameDayStreak }} dg
          </span>
          <span class="text-[9px] uppercase font-bold text-base-content/60">Streak</span>
        </div>
      </div>

      <div class="space-y-3 text-xs sm:text-sm font-bold text-base-content/90">
        <router-link
          v-if="stats.topFive[0]"
          :to="`/bier/${stats.topFive[0].beer.id}`"
          class="bg-base-200/85 hover:bg-base-200 rounded-2xl p-3 border border-amber-500/30 flex items-center gap-3 transition-colors"
        >
          <WrappedBeerThumb :beer="stats.topFive[0].beer" size="sm" />
          <div class="min-w-0 flex-1">
            <span
              class="inline-flex items-center gap-1 text-[10px] uppercase text-warning font-heading font-black"
            >
              <AnimatedCrownIcon />
              Jouw #1 Bier
            </span>
            <span class="text-sm font-heading font-black text-white truncate block">
              {{ stats.topFive[0].beer.name }}
            </span>
          </div>
          <span class="badge badge-warning badge-sm font-black text-neutral-950 shrink-0">
            {{ formatScore(stats.topFive[0].userScore) }}
          </span>
        </router-link>

        <div
          v-if="stats.soulColour || stats.beerAge || stats.beerBuddy"
          class="grid gap-2 text-xs"
          :class="summaryHighlightsGridClass"
        >
          <div
            v-if="stats.soulColour"
            class="bg-base-200/70 rounded-xl px-3 py-2 border border-base-content/10"
          >
            <span class="text-[10px] uppercase text-base-content/60 block">Zielkleur</span>
            <span
              class="font-heading font-black text-white inline-flex items-center gap-1.5 max-w-full"
            >
              <span
                class="w-2.5 h-2.5 rounded-full border border-white/40 shrink-0"
                :style="{ backgroundColor: stats.soulColour.hex }"
              ></span>
              <span class="truncate">{{ stats.soulColour.colourName }}</span>
            </span>
          </div>

          <div
            v-if="stats.beerAge"
            class="bg-base-200/70 rounded-xl px-3 py-2 border border-base-content/10"
          >
            <span class="text-[10px] uppercase text-base-content/60 block">Bierleeftijd</span>
            <span class="font-heading font-black text-white">
              {{ stats.beerAge.age }} bierjaar
            </span>
          </div>

          <div
            v-if="stats.beerBuddy"
            class="bg-base-200/70 rounded-xl px-3 py-2 border border-base-content/10"
            :class="stats.soulColour && stats.beerAge ? 'col-span-2' : ''"
          >
            <span class="text-[10px] uppercase text-base-content/60 block">Bierbuddy</span>
            <span class="font-heading font-black text-warning truncate block">
              {{ stats.beerBuddy.userName.split(' ')[0] }} ({{ stats.beerBuddy.matchPercentage }}%)
            </span>
          </div>
        </div>

        <div class="bg-amber-500/10 rounded-xl p-3 border border-amber-500/30 text-center">
          <p class="text-amber-200 font-extrabold text-xs sm:text-sm">
            {{ verdictText }}
          </p>
        </div>
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-center gap-2 pt-1 story-step-3">
      <button
        type="button"
        :disabled="isSharing"
        class="btn btn-primary btn-sm rounded-xl font-black text-neutral-950 px-5 shadow-lg shadow-warning/20"
        @click="emit('share')"
      >
        <span v-if="isSharing" class="loading loading-spinner loading-xs mr-1"></span>
        <ShareIcon v-else class="w-4 h-4 mr-1.5" />
        {{ isSharing ? 'Afbeelding maken…' : shareFeedback || 'Deel jouw Wrapped' }}
      </button>

      <button
        type="button"
        class="btn btn-ghost btn-sm rounded-xl font-bold border border-base-content/15"
        @click="emit('copy-text')"
      >
        <ClipboardDocumentIcon class="w-4 h-4 mr-1" />
        Kopieer tekst
      </button>

      <button
        type="button"
        class="btn btn-ghost btn-sm rounded-xl font-bold border border-base-content/15"
        @click="emit('restart')"
      >
        <ArrowPathIcon class="w-4 h-4 mr-1" />
        Opnieuw bekijken
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { WrappedStats } from '@/types';
import { formatScore } from '@/services/wrapped';
import { brandConfig } from '@/services/brand';
import { ShareIcon, ClipboardDocumentIcon, ArrowPathIcon } from '@heroicons/vue/24/outline';
import HedgehogIcon from '@/components/HedgehogIcon.vue';
import WrappedBeerThumb from '../WrappedBeerThumb.vue';
import AnimatedCrownIcon from '../animations/AnimatedCrownIcon.vue';

const props = defineProps<{
  stats: WrappedStats;
  firstName: string;
  verdictText: string;
  shareFeedback: string;
  isSharing?: boolean;
}>();

const emit = defineEmits<{
  share: [];
  'copy-text': [];
  restart: [];
}>();

const summaryHighlightsGridClass = computed(() => {
  const count = [props.stats.soulColour, props.stats.beerAge, props.stats.beerBuddy].filter(
    Boolean,
  ).length;
  return count >= 2 ? 'grid-cols-2' : 'grid-cols-1';
});
</script>
