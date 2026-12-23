<template>
  <div
    role="button"
    tabindex="0"
    :aria-label="
      isUnlocked && beer
        ? t('calendar.doorUnlockedAria', { day, name: beer.name, brewery: beer.brewery })
        : t('calendar.doorLockedAria', { day })
    "
    class="card bg-base-100 shadow-xl border border-amber-500/25 hover:border-primary transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer select-none overflow-hidden group door-locked opacity-95 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
    :class="[
      isToday ? 'ring-2 ring-primary ring-offset-2 ring-offset-base-300 shadow-primary/30' : '',
      isUnlocked && beer ? 'flex-row sm:flex-col' : '',
    ]"
    @click="handleClick"
    @keydown.enter.prevent="handleClick"
    @keydown.space.prevent="handleClick"
  >
    <div
      class="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-20 flex flex-wrap items-center gap-1.5"
      :class="isUnlocked && beer ? 'max-w-[7rem] sm:max-w-none' : ''"
    >
      <div
        class="badge badge-lg font-black text-sm shadow-md transition-transform"
        :class="
          isUnlocked
            ? isToday
              ? 'badge-primary text-neutral-950 font-extrabold shadow-primary/30'
              : 'badge-neutral bg-neutral text-primary border border-amber-500/40'
            : 'badge-neutral bg-neutral/90 text-stone-200 border border-stone-600'
        "
      >
        {{ day }}
      </div>
      <span
        v-if="isToday"
        class="badge badge-primary badge-sm font-black text-[10px] text-neutral-950 animate-pulse uppercase tracking-wider shadow"
      >
        {{ t('calendar.todayBadge') }}
      </span>
      <span
        v-else-if="isFreshUnopened"
        class="badge badge-warning badge-xs font-black text-[9px] text-neutral-950 uppercase tracking-wider shadow"
      >
        {{ t('calendar.newBadge') }}
      </span>
    </div>

    <div class="hidden sm:flex absolute top-3 right-3 z-20 flex-col items-end gap-1">
      <template v-if="isUnlocked">
        <span
          v-if="userReview"
          class="badge badge-primary badge-md gap-1 font-bold text-neutral-950 shadow"
        >
          <StarIcon class="w-3 h-3" /> {{ Number(userReview.score).toFixed(1) }}
        </span>
        <span
          v-else
          class="badge badge-neutral badge-md bg-neutral border border-amber-500/40 text-amber-300 font-bold shadow"
        >
          {{ t('calendar.tasteNow') }}
        </span>
      </template>
    </div>

    <template v-if="isUnlocked && beer">
      <figure
        class="relative w-28 min-[390px]:w-32 min-h-[8.5rem] shrink-0 sm:w-full sm:min-h-0 sm:h-72 bg-base-300 overflow-hidden"
      >
        <div class="absolute inset-0 group-hover:scale-105 transition-transform duration-300">
          <img
            :src="getBeerImageUrl(beer, '600x0')"
            :alt="beer.name"
            class="w-full h-full object-cover object-[50%_65%] filter brightness-95 group-hover:brightness-100 transition-[filter] duration-300"
            :style="getBeerImageStyle(beer.image_focus)"
            loading="lazy"
          />
        </div>
        <div
          class="absolute inset-0 bg-gradient-to-t from-base-100/80 sm:from-base-100 via-transparent to-transparent opacity-90"
        ></div>
        <span
          class="absolute bottom-2.5 left-2.5 sm:bottom-2 sm:left-3 badge badge-neutral badge-sm bg-neutral/90 text-amber-300 font-bold text-[10px] border border-amber-500/30"
        >
          {{ beer.abv }}% ABV
        </span>
      </figure>

      <div class="card-body min-w-0 flex-1 p-3 sm:p-4 sm:pt-2 gap-2 flex flex-col justify-between">
        <div class="sm:hidden flex items-center">
          <span
            v-if="userReview"
            class="badge badge-primary badge-sm gap-1 font-bold text-neutral-950 shadow"
          >
            <StarIcon class="w-3 h-3" /> {{ Number(userReview.score).toFixed(1) }}
          </span>
          <span
            v-else
            class="badge badge-neutral badge-sm bg-neutral border border-amber-500/40 text-amber-300 font-bold shadow"
          >
            {{ t('calendar.tasteNow') }}
          </span>
        </div>

        <div class="min-w-0 my-auto sm:my-0 space-y-0.5">
          <p
            class="text-[11px] leading-snug text-amber-400 font-extrabold uppercase tracking-wider line-clamp-2 sm:truncate"
          >
            {{ beer.brewery }}
          </p>
          <h3
            class="card-title text-sm leading-snug font-black text-white group-hover:text-amber-300 transition-colors line-clamp-2 sm:line-clamp-1"
          >
            {{ beer.name }}
          </h3>
        </div>

        <div
          class="card-actions min-w-0 w-full justify-between items-center gap-2 pt-2 sm:pt-3 border-t border-amber-500/15 text-xs flex-nowrap"
        >
          <span
            class="badge badge-neutral badge-sm sm:badge-md bg-neutral/60 text-stone-200 border border-amber-500/20 text-[11px] sm:text-xs font-semibold shrink min-w-0 overflow-hidden justify-start"
          >
            <span class="truncate">{{ beer.style }}</span>
          </span>
          <span
            class="text-xs font-bold text-amber-400 flex items-center gap-0.5 shrink-0 group-hover:translate-x-1 transition-transform"
          >
            <span class="sr-only sm:not-sr-only">{{ t('calendar.open') }}</span>
            <ChevronRightIcon class="w-4 h-4 sm:w-3.5 sm:h-3.5" />
          </span>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="card-body flex flex-col items-center justify-center text-center">
        <div class="p-4 sm:p-6 flex flex-col items-center justify-center text-center">
          <div
            class="w-14 h-14 rounded-2xl bg-neutral border border-amber-500/30 flex items-center justify-center mb-2 transition-transform shadow-md"
          >
            <LockClosedIcon
              class="w-7 h-7 text-amber-400 group-hover:text-amber-300 transition-colors"
            />
          </div>
          <span
            v-if="authStore.isAdmin"
            class="badge badge-warning badge-xs font-bold opacity-50 mt-1"
          >
            {{ t('calendar.previewAsAdmin') }}
          </span>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { useAuthStore } from '@/stores/auth';
import { getBeerImageUrl } from '@/services/pocketbase';
import { getBeerImageStyle } from '@/services/imageFocus';
import { isDoorOpened, markDoorOpened } from '@/services/openedDoors';
import type { Beer } from '@/types';
import { LockClosedIcon, ChevronRightIcon } from '@heroicons/vue/24/outline';
import { StarIcon } from '@heroicons/vue/24/solid';

import { parseToPlainDate } from '@/services/dates';

const props = defineProps<{
  day: number;
  beer?: Beer | undefined;
}>();

const { t } = useI18n();
const router = useRouter();
const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();
const authStore = useAuthStore();

const isUnlocked = computed(() => (props.beer ? beersStore.isBeerRevealed(props.beer) : false));

const isToday = computed(() => {
  if (!props.beer || !props.beer.unlock_date) {
    return false;
  }
  const target = parseToPlainDate(props.beer.unlock_date);
  if (!target) return false;
  const eff = beersStore.effectiveDate.toPlainDate();
  return eff.equals(target);
});

const userReview = computed(() =>
  props.beer ? reviewsStore.getUserReview(props.beer.id) : undefined,
);

const isFreshUnopened = computed(
  () => isUnlocked.value && !!props.beer?.id && !userReview.value && !isDoorOpened(props.beer.id),
);

function handleClick() {
  if (props.beer?.id && isUnlocked.value) {
    markDoorOpened(props.beer.id);
  }
  router.push(`/beer/${props.beer?.id || props.day}`);
}
</script>
