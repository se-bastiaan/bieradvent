<template>
  <section v-if="todayBeer" class="w-full">
    <!-- Today's Beer Card (Front and Center) -->
    <div
      class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral via-base-100 to-amber-950/80 border-2 border-warning/50 shadow-2xl p-5 sm:p-8 gold-glow"
    >
      <!-- Ambient Glow Behind Card -->
      <div
        class="absolute -top-12 -right-12 w-64 h-64 bg-amber-500/20 rounded-full blur-3xl pointer-events-none"
      ></div>

      <!-- Top Header Badge -->
      <div class="mb-4 pb-3 border-b border-amber-500/25 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span
              class="text-xs sm:text-sm font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5"
            >
              <SparklesIcon class="w-4 h-4 text-amber-400" />
              {{
                todayBeers.length > 1
                  ? t('todayHero.beersOfToday', { day })
                  : t('todayHero.beerOfToday', { day })
              }}
            </span>
          </div>

          <span
            class="badge badge-warning badge-sm font-black text-neutral-950 px-3 py-1 uppercase text-[10px] tracking-wide shadow"
          >
            {{ formattedTodayDate }}
          </span>
        </div>

        <div
          v-if="todayBeers.length > 1"
          class="relative z-10 flex flex-wrap items-center gap-2 pt-1"
        >
          <button
            v-for="b in todayBeers"
            :key="b.id"
            type="button"
            class="btn btn-xs rounded-xl font-bold transition-all"
            :class="
              todayBeer.id === b.id
                ? 'btn-primary text-neutral-950 font-black shadow'
                : 'btn-ghost bg-neutral/80 text-stone-200 border border-amber-500/30'
            "
            @click.stop="selectedBeerId = b.id"
          >
            {{ b.name }}
          </button>
        </div>
      </div>

      <!-- Main Beer Body (Mobile-first layout) -->
      <div class="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
        <!-- Thumbnail / Bottle Image -->
        <div
          class="sm:col-span-5 md:col-span-4 relative h-60 sm:h-64 md:h-72 rounded-2xl overflow-hidden bg-base-300 border border-amber-500/30 shadow-md"
        >
          <div class="w-full h-full hover:scale-105 transition-transform duration-500">
            <img
              :src="getBeerImageUrl(todayBeer, '600x0')"
              :alt="todayBeer.name"
              fetchpriority="high"
              decoding="async"
              class="w-full h-full object-cover object-[50%_65%] filter brightness-95"
              :style="{
                ...getBeerImageStyle(todayBeer.image_focus),
                viewTransitionName: `beer-hero-${todayBeer.id}`,
              }"
            />
          </div>
          <div
            class="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent"
          ></div>
          <div
            class="absolute top-2.5 left-2.5 badge badge-warning badge-md font-black text-neutral-950 text-xs shadow-md"
          >
            {{ t('todayHero.dayBadge', { day }) }}
          </div>
        </div>

        <!-- Details & CTA -->
        <div class="sm:col-span-7 md:col-span-8 flex flex-col justify-between space-y-4">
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
            </div>
          </div>

          <BeerSpecsBadge
            :abv="todayBeer.abv"
            :ibu="todayBeer.ibu"
            :ebc="todayBeer.ebc"
            :serving-temp="todayBeer.serving_temp"
          />

          <!-- Rating Status & Big Touch-Friendly Button -->
          <div
            class="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
          >
            <!-- Review status badge -->
            <div>
              <span
                v-if="userReview"
                class="badge badge-success badge-md font-black text-neutral-950 gap-1 text-xs shadow"
              >
                <StarIconSolid class="w-4 h-4" />
                {{ t('todayHero.rated', { score: Number(userReview.score).toFixed(1) }) }}
              </span>
              <span
                v-else-if="authStore.isAuthenticated"
                class="badge badge-warning badge-outline badge-md text-amber-300 border-amber-400 gap-1 text-xs p-4 font-bold bg-neutral/60"
              >
                <SparklesIcon class="w-4 h-4 text-amber-400" />
                {{ t('todayHero.notTastedYet') }}
              </span>
            </div>

            <!-- Big Action Button (Optimized for Mobile Tapping) -->
            <router-link
              :to="`/bier/${todayBeer.id}`"
              class="btn btn-primary btn-md sm:btn-lg rounded-2xl font-black text-neutral-950 shadow-xl shadow-amber-500/30 flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform text-sm sm:text-base py-3 after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              {{ t('todayHero.viewTodayBeer') }}
              <ArrowRightIcon class="w-5 h-5" />
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { useAuthStore } from '@/stores/auth';
import { getBeerImageUrl } from '@/services/pocketbase';
import { getBeerImageStyle } from '@/services/imageFocus';
import { SparklesIcon, ArrowRightIcon } from '@heroicons/vue/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/vue/24/solid';
import BeerSpecsBadge from '@/components/BeerSpecsBadge.vue';
import { formatDate, getBeerDateKey, getBeerDayNumber } from '@/services/dates';

const { t } = useI18n();
const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();
const authStore = useAuthStore();

const selectedBeerId = ref<string | null>(null);

const latestUnlockedBeer = computed(() => {
  return [...beersStore.beers].reverse().find((b) => beersStore.isBeerRevealed(b)) ?? null;
});

const todayBeers = computed(() => {
  if (!latestUnlockedBeer.value?.unlock_date) return [];
  const targetDateKey = getBeerDateKey(latestUnlockedBeer.value.unlock_date);
  if (!targetDateKey) return [];
  return beersStore.beers.filter(
    (b) => beersStore.isBeerRevealed(b) && getBeerDateKey(b.unlock_date) === targetDateKey,
  );
});

const todayBeer = computed(() => {
  if (selectedBeerId.value) {
    const found = todayBeers.value.find((b) => b.id === selectedBeerId.value);
    if (found) return found;
  }
  return todayBeers.value[0] ?? latestUnlockedBeer.value ?? null;
});

const day = computed(() => {
  if (!todayBeer.value?.unlock_date) return 1;
  return getBeerDayNumber(todayBeer.value.unlock_date, 1);
});

const userReview = computed(() => {
  if (!todayBeer.value) return undefined;
  return reviewsStore.getUserReview(todayBeer.value.id);
});

const formattedTodayDate = computed(() => {
  if (!todayBeer.value) return undefined;
  return formatDate(todayBeer.value?.unlock_date);
});
</script>
