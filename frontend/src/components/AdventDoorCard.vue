<template>
  <div
    class="card bg-base-100 shadow-xl border border-amber-500/25 hover:border-primary transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer select-none overflow-hidden group door-locked opacity-95 hover:opacity-100"
    :class="[
      isToday ? 'ring-2 ring-primary ring-offset-2 ring-offset-base-300 shadow-primary/30' : '',
    ]"
    @click="handleClick"
  >
    <div class="absolute top-3 left-3 z-20 flex items-center gap-1.5">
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
        Vandaag!
      </span>
    </div>

    <div class="absolute top-3 right-3 z-20 flex flex-col items-end gap-1">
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
          Proef nu
        </span>
      </template>
    </div>

    <template v-if="isUnlocked && beer">
      <figure class="relative h-32 w-full bg-base-300 overflow-hidden">
        <img
          :src="getBeerImageUrl(beer, '600x0')"
          :alt="beer.name"
          class="w-full h-full object-cover object-center filter brightness-95 group-hover:brightness-100 group-hover:scale-105 transition-all duration-300"
          loading="lazy"
        />
        <div
          class="absolute inset-0 bg-gradient-to-t from-base-100 via-transparent to-transparent opacity-90"
        ></div>
        <span
          class="absolute bottom-2 left-3 badge badge-neutral badge-sm bg-neutral/90 text-amber-300 font-bold text-[10px] border border-amber-500/30"
        >
          {{ beer.abv }}% ABV
        </span>
      </figure>

      <div class="card-body p-4 pt-2 flex flex-col justify-between">
        <div>
          <p class="text-[11px] text-amber-400 font-extrabold uppercase tracking-wider truncate">
            {{ beer.brewery }}
          </p>
          <h3
            class="card-title text-sm font-black text-white group-hover:text-amber-300 transition-colors line-clamp-1 mt-0.5"
          >
            {{ beer.name }}
          </h3>
        </div>

        <div
          class="card-actions justify-between items-center mt-1 pt-3 border-t border-amber-500/15 text-xs"
        >
          <span
            class="badge badge-neutral badge-md bg-neutral/60 text-stone-200 border border-amber-500/20 text-xs font-semibold truncate"
          >
            {{ beer.style }}
          </span>
          <span
            class="text-xs font-bold text-amber-400 flex items-center gap-0.5 group-hover:translate-x-1 transition-transform"
          >
            Openen <ChevronRightIcon class="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="card-body flex flex-col items-center justify-center text-center">
        <div class="p-6 flex flex-col items-center justify-center text-center">
          <div
            class="w-14 h-14 rounded-2xl bg-neutral border border-amber-500/30 flex items-center justify-center mb-2 transition-transform shadow-md"
          >
            <LockClosedIcon
              class="w-7 h-7 text-amber-400 group-hover:text-amber-300 transition-colors"
            />
          </div>
          <span
            v-if="authStore.isAdmin"
            class="badge badge-warning badge-xs font-bold opacity-80 mt-1"
            title="Klik om dit bier voor te vertonen als admin"
          >
            Admin Preview
          </span>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { useAuthStore } from '@/stores/auth';
import { getBeerImageUrl } from '@/services/pocketbase';
import type { Beer } from '@/types';
import { LockClosedIcon, ChevronRightIcon } from '@heroicons/vue/24/outline';
import { StarIcon } from '@heroicons/vue/24/solid';

import { parseToPlainDate } from '@/services/dates';

const props = defineProps<{
  day: number;
  beer?: Beer | undefined;
}>();

const router = useRouter();
const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();
const authStore = useAuthStore();

const isUnlocked = computed(() => (props.beer ? beersStore.isBeerUnlocked(props.beer) : false));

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

function handleClick() {
  router.push(`/bier/${props.beer?.id || props.day}`);
}
</script>
