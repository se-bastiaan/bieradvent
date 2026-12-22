<template>
  <section class="my-8 sm:my-10">
    <!-- Progress & Filter Header -->
    <div class="glass-panel p-5 sm:p-6 rounded-3xl mb-8 border border-amber-500/25 shadow-xl">
      <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <!-- Progress Info -->
        <div>
          <div class="flex items-center gap-2 mb-1">
            <SparklesIcon class="w-5 h-5 text-warning" />
            <h2 class="text-lg sm:text-xl font-black text-white">
              {{ t('calendar.journeyTitle') }}
            </h2>
          </div>
          <p class="text-xs sm:text-sm text-stone-300 font-medium">
            <span class="text-warning font-bold">{{ unlockedBeersCount }}</span>
            {{ ' ' + t('calendar.unlockedPart', { total: totalBeersCount }) }} •
            <span class="text-warning font-bold">{{ reviewedCount }}</span>
            {{ ' ' + t('calendar.reviewedPart') }}
          </p>
        </div>
      </div>
    </div>
    <!-- Doors Grid -->
    <template v-if="isMobile">
      <div v-if="unlockedDoorsReversed.length > 0" class="grid grid-cols-1 gap-5">
        <AdventDoorCard
          v-for="item in unlockedDoorsReversed"
          :key="item.key"
          :day="item.day"
          :beer="item.beer"
        />
      </div>

      <details
        v-if="lockedDoors.length > 0"
        class="collapse collapse-arrow glass-panel rounded-2xl border border-amber-500/25 shadow-lg mt-6"
      >
        <summary
          class="collapse-title flex items-center gap-2.5 text-sm font-bold text-stone-200 min-h-0 py-4"
        >
          <LockClosedIcon class="w-4 h-4 text-amber-400 shrink-0" />
          <span>{{ lockedDoorsLabel }}</span>
        </summary>
        <div class="collapse-content pt-1 pb-4 px-3">
          <div class="grid grid-cols-2 gap-3">
            <AdventDoorCard
              v-for="item in lockedDoors"
              :key="item.key"
              :day="item.day"
              :beer="item.beer"
            />
          </div>
        </div>
      </details>
    </template>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
      <AdventDoorCard v-for="item in allDoors" :key="item.key" :day="item.day" :beer="item.beer" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { useIsMobile } from '@/composables/useIsMobile';
import AdventDoorCard from './AdventDoorCard.vue';
import { LockClosedIcon, SparklesIcon } from '@heroicons/vue/24/outline';
import type { Beer } from '@/types';
import { getBeerDayNumber } from '@/services/dates';

interface DoorItem {
  key: string;
  day: number;
  beer?: Beer;
  unlocked: boolean;
}

const { t } = useI18n();
const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();
const { isMobile } = useIsMobile();

const totalBeersCount = computed(() => Math.max(24, beersStore.beers.length));

const unlockedBeersCount = computed(() => {
  return beersStore.beers.filter((b) => beersStore.isBeerRevealed(b)).length;
});

const reviewedCount = computed(() => {
  return beersStore.beers.filter((b) => reviewsStore.hasUserReviewed(b.id)).length;
});

const allDoors = computed<DoorItem[]>(() => {
  if (beersStore.beers.length === 0) {
    return Array.from({ length: 24 }, (_, index) => ({
      key: `placeholder-${index + 1}`,
      day: index + 1,
      unlocked: false,
    }));
  }

  return beersStore.beers.map((beer, index) => ({
    key: beer.id,
    day: getBeerDay(beer, index),
    beer,
    unlocked: beersStore.isBeerRevealed(beer),
  }));
});

const unlockedDoorsReversed = computed(() =>
  allDoors.value.filter((item) => item.unlocked).reverse(),
);

const lockedDoors = computed(() => allDoors.value.filter((item) => !item.unlocked));

const lockedDoorsLabel = computed(() =>
  lockedDoors.value.length === 1
    ? t('calendar.lockedDoorsOne')
    : t('calendar.lockedDoorsMany', { count: lockedDoors.value.length }),
);

function getBeerDay(beer: Beer, index: number): number {
  if (beer?.unlock_date) {
    return getBeerDayNumber(beer.unlock_date, index + 1);
  }
  return index + 1;
}
</script>
