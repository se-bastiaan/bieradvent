<template>
  <!-- DaisyUI Card Component with High-Contrast Theming -->
  <div
    class="card bg-base-100 shadow-xl border border-amber-500/25 hover:border-warning transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer select-none overflow-hidden group"
    :class="[
      isUnlocked ? 'hover:shadow-warning/20' : 'door-locked opacity-95 hover:opacity-100',
      isToday ? 'ring-2 ring-warning ring-offset-2 ring-offset-base-300 shadow-warning/30' : ''
    ]"
    @click="handleClick"
  >
    <!-- Top Floating Badges (Day Number & Status) -->
    <div class="absolute top-3 left-3 z-20 flex items-center gap-1.5">
      <!-- DaisyUI Badge for Day -->
      <div
        class="badge badge-lg font-black text-sm shadow-md transition-transform group-hover:scale-110"
        :class="isUnlocked ? (isToday ? 'badge-warning text-neutral-950 font-extrabold shadow-warning/30' : 'badge-neutral bg-neutral text-warning border border-amber-500/40') : 'badge-neutral bg-neutral/90 text-stone-200 border border-stone-600'"
      >
        {{ beer.day }}
      </div>
      <!-- DaisyUI Pulse Badge for Today -->
      <span v-if="isToday" class="badge badge-warning badge-sm font-black text-[10px] text-neutral-950 animate-pulse uppercase tracking-wider shadow">
        Vandaag!
      </span>
    </div>

    <!-- Top Right Rating / Lock Badges -->
    <div class="absolute top-3 right-3 z-20 flex flex-col items-end gap-1">
      <template v-if="isUnlocked">
        <span
          v-if="userReview"
          class="badge badge-warning badge-sm gap-1 font-black text-neutral-950 shadow"
        >
          ⭐ {{ Number(userReview.score).toFixed(1) }}
        </span>
        <span
          v-else
          class="badge badge-neutral badge-sm bg-neutral border border-amber-500/40 text-amber-300 text-[10px] font-bold shadow-sm"
        >
          Proef nu
        </span>
      </template>

      <template v-else>
        <span class="badge badge-neutral badge-sm bg-neutral/90 border border-stone-600 text-stone-200 gap-1 text-[11px] font-bold">
          <LockClosedIcon class="w-3.5 h-3.5 text-warning" />
          {{ formattedUnlockDay }}
        </span>
      </template>
    </div>

    <!-- DaisyUI Figure & Image (when unlocked) -->
    <template v-if="isUnlocked">
      <figure class="relative h-32 w-full bg-base-300 overflow-hidden pt-2">
        <img
          :src="getBeerImageUrl(beer)"
          :alt="beer.name"
          class="w-full h-full object-cover object-center filter brightness-95 group-hover:brightness-100 group-hover:scale-105 transition-all duration-300"
          loading="lazy"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-base-100 via-transparent to-transparent opacity-90"></div>
        <span class="absolute bottom-2 left-3 badge badge-neutral badge-sm bg-neutral/90 text-amber-300 font-bold text-[10px] border border-amber-500/30">
          {{ beer.abv }}% Vol.
        </span>
      </figure>

      <!-- DaisyUI Card Body -->
      <div class="card-body p-4 pt-2 flex flex-col justify-between">
        <div>
          <p class="text-[11px] text-amber-400 font-extrabold uppercase tracking-wider truncate">
            {{ beer.brewery }}
          </p>
          <h3 class="card-title text-sm font-black text-white group-hover:text-amber-300 transition-colors line-clamp-1 mt-0.5">
            {{ beer.name }}
          </h3>
        </div>

        <!-- DaisyUI Card Actions / Footer -->
        <div class="card-actions justify-between items-center mt-2 pt-2 border-t border-amber-500/15 text-xs">
          <span class="badge badge-neutral badge-sm bg-neutral/60 text-stone-200 border border-amber-500/20 text-[10px] font-semibold truncate max-w-[110px]">
            {{ beer.style }}
          </span>
          <span class="text-xs font-bold text-amber-400 flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
            Openen <ChevronRightIcon class="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </template>

    <!-- Locked State View -->
    <template v-else>
      <div class="card-body p-6 pt-12 flex flex-col items-center justify-center text-center">
        <div class="w-14 h-14 rounded-2xl bg-neutral border border-amber-500/30 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform shadow-md">
          <LockClosedIcon class="w-7 h-7 text-amber-400 group-hover:text-amber-300 transition-colors" />
        </div>
        <h4 class="font-extrabold text-xs text-amber-300">
          Verrassing Dag {{ beer.day }}
        </h4>
        <p class="text-[11px] text-stone-300 font-medium mt-0.5">
          {{ countdownText }}
        </p>

        <div class="w-full pt-3 mt-2 border-t border-amber-500/15 flex items-center justify-between text-[11px] text-stone-300">
          <span class="font-semibold text-stone-300">Deur {{ beer.day }}</span>
          <span class="badge badge-neutral badge-xs bg-neutral text-stone-200 border border-stone-600 gap-1 font-bold">
            <ClockIcon class="w-3 h-3 text-amber-400" />
            Vergrendeld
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
import { getBeerImageUrl } from '@/services/pocketbase';
import type { Beer } from '@/services/types';
import {
  LockClosedIcon,
  ClockIcon,
  ChevronRightIcon,
} from '@heroicons/vue/24/outline';

const props = defineProps<{
  beer: Beer;
}>();

const router = useRouter();
const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();

const isUnlocked = computed(() => beersStore.isBeerUnlocked(props.beer));

const isToday = computed(() => {
  const eff = beersStore.effectiveDate;
  const target = new Date(props.beer.unlock_date + 'T00:00:00');
  return (
    eff.getFullYear() === target.getFullYear() &&
    eff.getMonth() === target.getMonth() &&
    eff.getDate() === target.getDate()
  );
});

const userReview = computed(() => reviewsStore.getUserReview(props.beer.id));

const formattedUnlockDay = computed(() => {
  const d = new Date(props.beer.unlock_date + 'T00:00:00');
  return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
});

const countdownText = computed(() => {
  const days = beersStore.daysUntilBeer(props.beer);
  if (days <= 0) return 'Binnenkort ontgrendeld';
  if (days === 1) return 'Morgen beschikbaar!';
  return `Ontgrendelt over ${days} dagen`;
});

function handleClick() {
  router.push(`/bier/${props.beer.day}`);
}
</script>
