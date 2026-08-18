<template>
  <div class="max-w-5xl mx-auto space-y-8 pb-12">
    <!-- Top Navigation Bar -->
    <div class="flex items-center justify-between">
      <router-link
        to="/"
        class="btn btn-sm btn-ghost gap-1.5 border border-amber-500/30 text-stone-200 hover:text-warning hover:bg-neutral font-bold rounded-xl"
      >
        <ArrowLeftIcon class="w-4 h-4" />
        Terug naar Kalender
      </router-link>

      <!-- Day Switcher (1 to 24) -->
      <div class="flex items-center gap-2">
        <router-link
          v-if="currentDayNumber > 1"
          :to="`/bier/${currentDayNumber - 1}`"
          class="btn btn-sm btn-circle btn-ghost border border-amber-500/30 text-stone-200 hover:text-warning"
          title="Vorige dag"
        >
          <ChevronLeftIcon class="w-4 h-4" />
        </router-link>

        <span class="badge badge-warning badge-lg font-black text-neutral-950 px-4 py-3 shadow">
          Dag {{ currentDayNumber }} van 24
        </span>

        <router-link
          v-if="currentDayNumber < 24"
          :to="`/bier/${currentDayNumber + 1}`"
          class="btn btn-sm btn-circle btn-ghost border border-amber-500/30 text-stone-200 hover:text-warning"
          title="Volgende dag"
        >
          <ChevronRightIcon class="w-4 h-4" />
        </router-link>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-24">
      <span class="loading loading-spinner loading-lg text-warning"></span>
      <p class="text-xs sm:text-sm text-stone-300 mt-3 font-bold">Biergegevens ophalen...</p>
    </div>

    <!-- 404 / Beer Not Found -->
    <div
      v-else-if="!beer"
      class="card bg-base-200 p-12 text-center rounded-3xl border border-amber-500/20 shadow-xl"
    >
      <div class="text-4xl mb-3">🍺</div>
      <h2 class="text-xl font-black text-white mb-2">Bier niet gevonden</h2>
      <p class="text-xs sm:text-sm text-stone-300 mb-6 font-medium">
        Er is geen bier geregistreerd voor dag {{ currentDayNumber }}.
      </p>
      <router-link to="/" class="btn btn-primary btn-sm text-neutral-950 font-black rounded-xl"
        >Naar de Kalender</router-link
      >
    </div>

    <!-- Locked State Screen -->
    <div
      v-else-if="!isUnlocked"
      class="card bg-base-200 p-8 sm:p-16 rounded-3xl border border-amber-500/40 text-center relative overflow-hidden shadow-2xl"
    >
      <div
        class="absolute -top-16 -right-16 w-64 h-64 bg-amber-600/15 rounded-full blur-3xl pointer-events-none"
      ></div>

      <div class="max-w-md mx-auto relative z-10 space-y-6">
        <div
          class="w-20 h-20 rounded-3xl bg-neutral border border-amber-500/40 flex items-center justify-center mx-auto text-amber-400 shadow-xl shadow-amber-500/20"
        >
          <LockClosedIcon class="w-10 h-10" />
        </div>

        <div>
          <span
            class="badge badge-warning badge-outline text-xs font-black uppercase tracking-wider mb-2"
          >
            Nog Even Geduld
          </span>
          <h2 class="text-2xl sm:text-3xl font-black text-white">
            Dag {{ beer.day }} is Vergrendeld
          </h2>
        </div>

        <p class="text-xs sm:text-sm text-stone-200 leading-relaxed font-medium">
          Dit bier wordt officieel ontgrendeld op
          <strong class="text-warning">{{ formattedUnlockDate }}</strong
          >. We houden de verrassing nog even geheim zodat iedereen tegelijkertijd kan genieten!
        </p>

        <div
          class="p-4 rounded-2xl bg-neutral border border-amber-500/25 flex items-center justify-center gap-2 text-xs sm:text-sm text-amber-300 font-bold shadow-inner"
        >
          <ClockIcon class="w-4 h-4 text-warning flex-shrink-0" />
          <span>{{ countdownMessage }}</span>
        </div>

        <div class="pt-4 flex items-center justify-center">
          <router-link
            to="/"
            class="btn btn-outline border-amber-500/40 text-stone-200 hover:text-warning btn-sm w-full sm:w-auto font-bold rounded-xl"
          >
            Terug naar Kalender
          </router-link>
        </div>
      </div>
    </div>

    <!-- Unlocked State: Full Beer Details & Review Experience -->
    <template v-else>
      <!-- Hero Detail Card -->
      <section
        class="card bg-base-200 rounded-3xl border border-amber-500/25 overflow-hidden shadow-2xl"
      >
        <div class="grid grid-cols-1 md:grid-cols-12 gap-0">
          <!-- Image Col -->
          <div
            class="md:col-span-5 relative min-h-[300px] md:min-h-[420px] bg-base-300 overflow-hidden"
          >
            <img
              :src="getBeerImageUrl(beer)"
              :alt="beer.name"
              class="w-full h-full object-cover object-center filter brightness-95"
            />
            <div
              class="absolute inset-0 bg-gradient-to-t from-base-200/95 via-transparent to-transparent md:hidden"
            ></div>

            <!-- Day badge overlay -->
            <div
              class="absolute top-4 left-4 badge badge-warning badge-lg font-black text-neutral-950 text-sm shadow-lg"
            >
              Dag {{ beer.day }}
            </div>
            <div
              class="absolute bottom-4 left-4 badge badge-neutral bg-neutral/90 text-amber-300 border border-amber-500/30 text-xs font-black"
            >
              {{ beer.style }}
            </div>
          </div>

          <!-- Info Col -->
          <div class="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div>
              <!-- Brewery & Title -->
              <div class="flex items-center justify-between gap-2 mb-2">
                <span class="text-xs font-black text-amber-400 tracking-wider uppercase">
                  {{ beer.brewery }}
                </span>
                <span class="text-xs font-semibold text-stone-400">
                  Ontgrendeld op {{ formattedUnlockDate }}
                </span>
              </div>

              <h1 class="text-2xl sm:text-4xl font-black text-white tracking-tight mb-4">
                {{ beer.name }}
              </h1>

              <!-- Curator quote -->
              <div
                v-if="beer.curator_quote"
                class="bg-neutral p-4 rounded-2xl border-l-4 border-warning mb-6 shadow-md"
              >
                <p class="text-xs sm:text-sm text-stone-100 italic leading-relaxed font-medium">
                  "{{ beer.curator_quote }}"
                </p>
                <span class="block text-xs font-black text-amber-400 mt-1.5">
                  — Chris Jager (Bierista)
                </span>
              </div>

              <!-- Tasting notes snippet -->
              <div
                v-if="beer.tasting_notes"
                class="mb-4 bg-base-100 p-3.5 rounded-2xl border border-amber-500/15"
              >
                <h4 class="text-xs font-black text-amber-300 uppercase tracking-wider mb-1">
                  Smaaknotities
                </h4>
                <p class="text-xs sm:text-sm text-stone-200 font-semibold leading-relaxed">
                  {{ beer.tasting_notes }}
                </p>
              </div>
            </div>

            <!-- Specs Grid Component -->
            <div class="pt-4 border-t border-amber-500/15">
              <BeerSpecsBadge
                :abv="beer.abv"
                :ibu="beer.ibu"
                :ebc="beer.ebc"
                :serving-temp="beer.serving_temp"
                :glass-type="beer.glass_type"
                :food-pairing="beer.food_pairing"
              />
            </div>
          </div>
        </div>
      </section>

      <!-- Chris Jager's Detailed Beer Story (Rich Text) -->
      <section
        v-if="beer.description"
        class="card bg-base-200 p-6 sm:p-8 rounded-3xl border border-amber-500/25 shadow-xl"
      >
        <div class="flex items-center gap-2 mb-4 pb-3 border-b border-amber-500/15">
          <BookOpenIcon class="w-5 h-5 text-warning" />
          <h2 class="card-title text-lg font-black text-white">
            Het Bierverhaal door Bierista Chris Jager
          </h2>
        </div>
        <div
          class="prose prose-invert prose-amber max-w-none text-xs sm:text-sm text-stone-200 leading-relaxed font-medium"
          v-html="beer.description"
        ></div>
      </section>

      <!-- Review & Community Section -->
      <section class="space-y-8">
        <div class="flex items-center justify-between pb-2 border-b border-amber-500/15">
          <div class="flex items-center gap-2">
            <StarIconSolid class="w-6 h-6 text-warning" />
            <h2 class="text-xl font-black text-white">Proeven & Community Beoordelingen</h2>
          </div>
        </div>

        <!-- 1. If user HAS NOT reviewed yet and is NOT admin: Show Blind Review Lock Prompt -->
        <template v-if="!isScoreUnlocked">
          <BlindReviewPrompt />
        </template>

        <!-- 2. If user HAS reviewed (or is Admin): Show Community Score Card and Reviews List -->
        <template v-else>
          <CommunityScoreCard :stats="beerStats" />
          <ReviewList :reviews="beerReviews" :current-user-id="authStore.user?.id" />
        </template>

        <!-- 3. Review Submission Form (Always accessible to submit or update rating) -->
        <ReviewForm :beer-id="beer.id" :beer-day="beer.day" @submitted="handleReviewSubmitted" />
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { useAuthStore } from '@/stores/auth';
import { getBeerImageUrl } from '@/services/pocketbase';
import BeerSpecsBadge from '@/components/BeerSpecsBadge.vue';
import BlindReviewPrompt from '@/components/BlindReviewPrompt.vue';
import ReviewForm from '@/components/ReviewForm.vue';
import CommunityScoreCard from '@/components/CommunityScoreCard.vue';
import ReviewList from '@/components/ReviewList.vue';
import type { Beer } from '@/services/types';
import {
  ArrowLeftIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LockClosedIcon,
  ClockIcon,
  BookOpenIcon,
} from '@heroicons/vue/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/vue/24/solid';

const props = defineProps<{
  day: string | number;
}>();

const route = useRoute();
const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();
const authStore = useAuthStore();

const loading = ref<boolean>(true);
const beer = ref<Beer | null>(null);

const currentDayNumber = computed(() => Number(props.day || route.params.day || 1));

const isUnlocked = computed(() => {
  if (!beer.value) return false;
  return beersStore.isBeerUnlocked(beer.value);
});

const isScoreUnlocked = computed(() => {
  if (!beer.value) return false;
  return reviewsStore.isScoreUnlocked(beer.value.id);
});

const beerStats = computed(() => {
  if (!beer.value) return { beerId: '', averageScore: 0, totalReviews: 0, scoreDistribution: {} };
  return reviewsStore.getBeerStats(beer.value.id);
});

const beerReviews = computed(() => {
  if (!beer.value) return [];
  return reviewsStore.reviewsByBeer[beer.value.id] || [];
});

const formattedUnlockDate = computed(() => {
  if (!beer.value) return '';
  const d = new Date(beer.value.unlock_date + 'T00:00:00');
  return d.toLocaleDateString('nl-NL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
});

const countdownMessage = computed(() => {
  if (!beer.value) return '';
  const days = beersStore.daysUntilBeer(beer.value);
  if (days <= 0) return 'Dit bier ontgrendelt vandaag!';
  if (days === 1) return 'Nog 1 dag te gaan tot de onthulling!';
  return `Nog ${days} dagen tot de officiële ontgrendeling.`;
});

async function loadBeerData() {
  loading.value = true;
  try {
    if (beersStore.beers.length === 0) {
      await beersStore.fetchBeers();
    }
    const found = await beersStore.getBeerByDay(currentDayNumber.value);
    beer.value = found;

    if (found) {
      await reviewsStore.fetchReviewsForBeer(found.id);
      await reviewsStore.fetchUserReviews();
    }
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadBeerData();
});

watch(
  () => route.params.day,
  () => {
    loadBeerData();
  },
);

async function handleReviewSubmitted() {
  if (beer.value) {
    await reviewsStore.fetchReviewsForBeer(beer.value.id);
    await reviewsStore.fetchUserReviews();
  }
}
</script>
