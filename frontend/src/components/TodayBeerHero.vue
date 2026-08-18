<template>
  <div v-if="todayBeer" class="w-full">
    <!-- Today's Beer Card (Front and Center) -->
    <div
      class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral via-base-100 to-amber-950/80 border-2 border-warning/50 shadow-2xl p-5 sm:p-8 gold-glow"
    >
      <!-- Ambient Glow Behind Card -->
      <div
        class="absolute -top-12 -right-12 w-64 h-64 bg-amber-500/20 rounded-full blur-3xl pointer-events-none"
      ></div>

      <!-- Top Header Badge -->
      <div
        class="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-amber-500/25"
      >
        <div class="flex items-center gap-2">
          <span
            class="text-xs sm:text-sm font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5"
          >
            <SparklesIcon class="w-4 h-4 text-amber-400" />
            Bier van Vandaag • Dag {{ todayBeer.day }}
          </span>
        </div>

        <span
          class="badge badge-warning badge-sm font-black text-neutral-950 px-3 py-1 uppercase text-[10px] tracking-wide shadow"
        >
          {{ formattedTodayDate }}
        </span>
      </div>

      <!-- Main Beer Body (Mobile-first layout) -->
      <div class="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
        <!-- Thumbnail / Bottle Image -->
        <div
          class="sm:col-span-4 relative h-48 sm:h-52 rounded-2xl overflow-hidden bg-base-300 border border-amber-500/30 shadow-md"
        >
          <img
            :src="getBeerImageUrl(todayBeer)"
            :alt="todayBeer.name"
            class="w-full h-full object-cover object-center filter brightness-95 hover:scale-105 transition-transform duration-500"
          />
          <div
            class="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent"
          ></div>
          <div
            class="absolute top-2.5 left-2.5 badge badge-warning badge-md font-black text-neutral-950 text-xs shadow-md"
          >
            Dag {{ todayBeer.day }}
          </div>
          <div
            class="absolute bottom-2.5 left-2.5 badge badge-neutral badge-sm bg-neutral/90 text-amber-300 border border-amber-500/30 text-[10px] font-bold"
          >
            {{ todayBeer.abv }}% ABV
          </div>
        </div>

        <!-- Details & CTA -->
        <div class="sm:col-span-8 flex flex-col justify-between space-y-4">
          <div>
            <span class="text-xs font-black text-amber-400 uppercase tracking-wider block">
              {{ todayBeer.brewery }}
            </span>
            <h2 class="text-2xl sm:text-3xl font-black text-white tracking-tight mt-0.5 mb-2">
              {{ todayBeer.name }}
            </h2>
            <div class="flex flex-wrap items-center gap-2 mb-3">
              <span
                class="badge badge-neutral bg-neutral/80 border border-amber-500/40 text-amber-300 text-xs font-bold py-1"
              >
                {{ todayBeer.style }}
              </span>
              <span
                v-if="todayBeer.serving_temp"
                class="text-xs font-semibold text-stone-200 bg-neutral/60 px-2.5 py-1 rounded-lg border border-amber-500/15"
              >
                🌡️ {{ todayBeer.serving_temp }}
              </span>
              <span
                v-if="todayBeer.glass_type"
                class="text-xs font-semibold text-stone-200 bg-neutral/60 px-2.5 py-1 rounded-lg border border-amber-500/15"
              >
                🍺 {{ todayBeer.glass_type }}
              </span>
            </div>

            <!-- Curator quote snippet -->
            <p
              v-if="todayBeer.curator_quote"
              class="text-xs sm:text-sm text-stone-100 font-medium italic bg-neutral/90 p-3.5 rounded-xl border border-amber-500/20 line-clamp-2"
            >
              "{{ todayBeer.curator_quote }}"
            </p>
          </div>

          <!-- Rating Status & Big Touch-Friendly Button -->
          <div
            class="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
          >
            <!-- Review status badge -->
            <div>
              <span
                v-if="userReview"
                class="badge badge-success badge-sm font-black text-neutral-950 gap-1 text-xs py-2 px-3 shadow"
              >
                <CheckCircleIcon class="w-4 h-4" />
                Al beoordeeld: {{ Number(userReview.score).toFixed(1) }}/10
              </span>
              <span
                v-else
                class="badge badge-warning badge-outline badge-md text-amber-300 border-amber-400 gap-1 text-xs p-4 font-bold bg-neutral/60"
              >
                <SparklesIcon class="w-4 h-4 text-amber-400" />
                Nog niet geproefd!
              </span>
            </div>

            <!-- Big Action Button (Optimized for Mobile Tapping) -->
            <router-link
              :to="`/bier/${todayBeer.day}`"
              class="btn btn-primary btn-md rounded-2xl font-black text-neutral-950 shadow-xl shadow-amber-500/30 flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform text-sm sm:text-base py-3"
            >
              Bekijk bier van vandaag
              <ArrowRightIcon class="w-5 h-5" />
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div v-else-if="!started" class="w-full">
    <!-- Today's Beer Card (Front and Center) -->
    <div
      class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral via-base-100 to-amber-950/80 border-2 border-warning/50 shadow-2xl p-5 sm:p-8 gold-glow"
    >
      <!-- Ambient Glow Behind Card -->
      <div
        class="absolute -top-12 -right-12 w-64 h-64 bg-amber-500/20 rounded-full blur-3xl pointer-events-none"
      ></div>

      <!-- Top Header Badge -->
      <div class="flex flex-wrap items-center justify-center">
        <div class="flex items-center">
          <span
            class="text-xs sm:text-sm font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5"
          >
            Nog even geduld, het is nog geen 1 december.
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { getBeerImageUrl } from '@/services/pocketbase';
import { SparklesIcon, CheckCircleIcon, ArrowRightIcon } from '@heroicons/vue/24/outline';

const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();

const started = computed(() => {
  const unlocked = beersStore.beers.filter((b) => beersStore.isBeerUnlocked(b));
  return unlocked.length > 0;
});

const todayBeer = computed(() => {
  const eff = beersStore.effectiveDate;
  const dayOfMonth = eff.getDate();
  const month = eff.getMonth(); // 11 = December

  if (month === 11 && dayOfMonth >= 1 && dayOfMonth <= 24) {
    return beersStore.beers.find((b) => b.day === dayOfMonth);
  }

  return null;
});

const userReview = computed(() => {
  if (!todayBeer.value) return undefined;
  return reviewsStore.getUserReview(todayBeer.value.id);
});

const formattedTodayDate = computed(() => {
  const d = beersStore.effectiveDate;
  return d.toLocaleDateString('nl-NL', {
    day: 'numeric',
    month: 'long',
  });
});
</script>
