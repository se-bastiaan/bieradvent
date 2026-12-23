<template>
  <div class="text-center space-y-5">
    <div class="space-y-1 story-step-1">
      <h3 class="font-display text-2xl sm:text-3xl font-black text-white">
        {{ brandConfig.shortName }} Wrapped {{ stats.year }}
      </h3>
      <p class="text-xs sm:text-sm text-base-content/70">
        {{ t('wrapped.summary.subtitle') }}
      </p>
    </div>

    <div
      id="wrapped-summary-card"
      class="foil-shimmer bg-gradient-to-br from-neutral via-base-100 to-amber-950/80 rounded-3xl p-5 sm:p-6 max-w-md mx-auto border-2 border-amber-500/40 shadow-2xl space-y-4 text-left relative overflow-hidden story-step-2"
    >
      <div class="flex items-center justify-between border-b border-amber-500/20 pb-3.5">
        <div>
          <span class="text-[10px] font-black uppercase tracking-wider text-warning">
            {{ t('wrapped.summary.officialRecap') }}
          </span>
          <h4 class="font-display text-lg sm:text-xl font-black text-white">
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
        <BrandMascot v-else pose="toast" class="w-12 h-12" />
      </div>

      <!-- 4 Balanced Mini KPI Tiles -->
      <div class="grid grid-cols-4 gap-2 text-center">
        <div class="bg-base-200/80 rounded-xl py-2 px-1 border border-base-content/10">
          <span
            class="text-sm sm:text-base font-black tabular-nums text-warning block leading-tight"
          >
            {{ stats.reviewedBeers }}/{{ stats.totalBeers }}
          </span>
          <span class="text-[9px] uppercase font-bold text-base-content/60">{{
            t('wrapped.summary.kpiBeers')
          }}</span>
        </div>
        <div class="bg-base-200/80 rounded-xl py-2 px-1 border border-base-content/10">
          <span
            class="text-sm sm:text-base font-black tabular-nums text-amber-400 block leading-tight"
          >
            {{ stats.hasReviews ? formatScore(stats.averageScore) : '—' }}
          </span>
          <span class="text-[9px] uppercase font-bold text-base-content/60">{{
            t('wrapped.summary.kpiAvg')
          }}</span>
        </div>
        <div class="bg-base-200/80 rounded-xl py-2 px-1 border border-base-content/10">
          <span
            class="text-sm sm:text-base font-black tabular-nums text-emerald-400 block leading-tight"
          >
            {{ stats.sameDayCount }}
          </span>
          <span class="text-[9px] uppercase font-bold text-base-content/60">{{
            t('wrapped.summary.kpiOnTime')
          }}</span>
        </div>
        <div class="bg-base-200/80 rounded-xl py-2 px-1 border border-base-content/10">
          <span
            class="text-sm sm:text-base font-black tabular-nums text-orange-400 block leading-tight"
          >
            {{ t('wrapped.summary.streakValue', { count: stats.longestSameDayStreak }) }}
          </span>
          <span class="text-[9px] uppercase font-bold text-base-content/60">{{
            t('wrapped.summary.kpiStreak')
          }}</span>
        </div>
      </div>

      <div class="space-y-3 text-xs sm:text-sm font-bold text-base-content/90">
        <router-link
          v-if="stats.topFive[0]"
          :to="`/beer/${stats.topFive[0].beer.id}`"
          class="bg-base-200/85 hover:bg-base-200 rounded-2xl p-3 border border-amber-500/30 flex items-center gap-3 transition-colors"
        >
          <WrappedBeerThumb :beer="stats.topFive[0].beer" size="sm" />
          <div class="min-w-0 flex-1">
            <span
              class="inline-flex items-center gap-1 text-[10px] uppercase text-warning font-black"
            >
              <AnimatedCrownIcon />
              {{ t('wrapped.summary.yourNumber1') }}
            </span>
            <span class="text-sm font-black text-white truncate block">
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
            <span class="text-[10px] uppercase text-base-content/60 block">{{
              t('wrapped.summary.soulColour')
            }}</span>
            <span class="font-black text-white inline-flex items-center gap-1.5 max-w-full">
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
            <span class="text-[10px] uppercase text-base-content/60 block">{{
              t('wrapped.summary.beerAge')
            }}</span>
            <span class="font-black text-white">
              {{ t('wrapped.summary.beerAgeValue', { age: stats.beerAge.age }) }}
            </span>
          </div>

          <div
            v-if="stats.beerBuddy"
            class="bg-base-200/70 rounded-xl px-3 py-2 border border-base-content/10"
            :class="stats.soulColour && stats.beerAge ? 'col-span-2' : ''"
          >
            <span class="text-[10px] uppercase text-base-content/60 block">{{
              t('wrapped.summary.beerBuddy')
            }}</span>
            <span class="font-black text-warning truncate block">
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
        {{
          isSharing
            ? t('wrapped.summary.generatingImage')
            : shareFeedback || t('wrapped.summary.shareCta')
        }}
      </button>

      <button
        type="button"
        class="btn btn-ghost btn-sm rounded-xl font-bold border border-base-content/15"
        @click="emit('copy-text')"
      >
        <ClipboardDocumentIcon class="w-4 h-4 mr-1" />
        {{ t('wrapped.summary.copyText') }}
      </button>

      <button
        type="button"
        class="btn btn-ghost btn-sm rounded-xl font-bold border border-base-content/15"
        @click="emit('restart')"
      >
        <ArrowPathIcon class="w-4 h-4 mr-1" />
        {{ t('wrapped.summary.watchAgain') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { WrappedStats } from '@/types';
import { formatScore } from '@/services/wrapped';
import { brandConfig } from '@/services/brand';
import { ShareIcon, ClipboardDocumentIcon, ArrowPathIcon } from '@heroicons/vue/24/outline';
import BrandMascot from '@/components/BrandMascot.vue';
import WrappedBeerThumb from '../WrappedBeerThumb.vue';
import AnimatedCrownIcon from '../animations/AnimatedCrownIcon.vue';

const { t } = useI18n();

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
