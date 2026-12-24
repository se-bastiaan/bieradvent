<template>
  <div class="mx-auto space-y-8 pb-12">
    <!-- Top Navigation Bar -->
    <div class="flex items-center justify-between">
      <router-link
        to="/"
        class="btn btn-sm btn-ghost gap-1.5 border border-amber-500/30 text-stone-200 hover:text-warning hover:bg-neutral font-bold rounded-xl"
      >
        <ArrowLeftIcon class="w-4 h-4" />
        {{ t('beer.backToCalendar') }}
      </router-link>

      <!-- Day Switcher -->
      <div class="flex items-center gap-2">
        <router-link
          v-if="prevBeerId !== null"
          :to="`/beer/${prevBeerId}`"
          class="btn btn-sm btn-circle btn-ghost border border-amber-500/30 text-stone-200 hover:text-warning"
          :title="t('beer.prevDay')"
          :aria-label="t('beer.prevDay')"
        >
          <ChevronLeftIcon class="w-4 h-4" />
        </router-link>

        <span
          class="badge badge-warning badge-lg font-black text-neutral-950 px-4 py-3 shadow tabular-nums"
        >
          {{ daySwitcherLabel }}
        </span>

        <router-link
          v-if="nextBeerId !== null"
          :to="`/beer/${nextBeerId}`"
          class="btn btn-sm btn-circle btn-ghost border border-amber-500/30 text-stone-200 hover:text-warning"
          :title="t('beer.nextDay')"
          :aria-label="t('beer.nextDay')"
        >
          <ChevronRightIcon class="w-4 h-4" />
        </router-link>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div
      v-if="loading"
      class="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse"
      aria-busy="true"
      :aria-label="t('beer.loadingAria')"
    >
      <div
        class="lg:col-span-4 h-80 lg:h-[480px] rounded-3xl bg-base-200 border border-amber-500/15"
      ></div>
      <div class="lg:col-span-8 space-y-5">
        <div class="h-48 rounded-3xl bg-base-200 border border-amber-500/15"></div>
        <div class="h-64 rounded-3xl bg-base-200 border border-amber-500/15"></div>
      </div>
    </div>

    <!-- Error State with Retry -->
    <div
      v-else-if="!beer && beersStore.error"
      class="glass-panel rounded-3xl p-8 sm:p-10 text-center max-w-lg mx-auto space-y-4"
      role="alert"
    >
      <h2 class="text-lg font-black text-white">{{ t('beer.loadErrorTitle') }}</h2>
      <p class="text-sm text-base-content/75">{{ beersStore.error }}</p>
      <button
        type="button"
        class="btn btn-primary rounded-xl font-black text-neutral-950"
        @click="loadBeerData"
      >
        {{ t('common.retry') }}
      </button>
    </div>

    <!-- Locked State Screen -->
    <div
      v-else-if="!beer"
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
            {{ t('beer.lockedBadge') }}
          </span>
          <h2 class="text-2xl sm:text-3xl font-black text-white">
            {{ t('beer.lockedTitle', { day: currentDayNumber }) }}
          </h2>
        </div>

        <p class="text-xs sm:text-sm text-stone-200 leading-relaxed font-medium">
          {{ t('beer.lockedBody') }}
        </p>

        <div class="pt-4 flex items-center justify-center">
          <router-link
            to="/"
            class="btn btn-outline border-amber-500/40 text-stone-200 hover:text-warning btn-sm w-full sm:w-auto font-bold rounded-xl"
          >
            {{ t('beer.backToCalendar') }}
          </router-link>
        </div>
      </div>
    </div>

    <template v-else>
      <!-- Admin Preview Banner -->
      <div
        v-if="beer && !beersStore.isBeerUnlocked(beer) && authStore.isAdmin"
        class="alert bg-warning/15 border border-warning/40 text-warning text-xs sm:text-sm font-semibold rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg"
      >
        <div class="flex items-center gap-2">
          <EyeIcon class="w-5 h-5 flex-shrink-0" />
          <span>
            <strong>{{ t('beer.adminPreviewLabel') }}</strong>
            {{ ' ' + t('beer.adminPreviewBody', { date: formattedUnlockDate }) }}
          </span>
        </div>
        <router-link
          :to="`/admin/beer/${beer.id}`"
          class="btn btn-xs btn-warning text-neutral-950 font-bold rounded-lg flex-shrink-0"
        >
          {{ t('beer.editInAdmin') }}
        </router-link>
      </div>

      <div v-if="dayBeers.length > 1" class="flex justify-center">
        <div
          class="flex flex-wrap items-center gap-2 p-1.5 bg-base-200 rounded-2xl border border-amber-500/20 w-fit"
        >
          <router-link
            v-for="b in dayBeers"
            :key="b.id"
            :to="`/beer/${b.id}`"
            class="btn btn-sm rounded-xl font-bold transition-all"
            :class="
              b.id === beer?.id
                ? 'btn-warning text-neutral-950 shadow'
                : 'btn-ghost text-stone-300 hover:text-white'
            "
          >
            {{ b.name }}
          </router-link>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-8 items-start">
        <div
          class="lg:col-span-4 lg:sticky lg:top-24 relative bg-base-300 overflow-hidden rounded-t-3xl lg:rounded-3xl border border-b-0 lg:border-b border-amber-500/25 shadow-2xl"
        >
          <img
            :src="getBeerImageUrl(beer, '0x600')"
            :alt="beer.name"
            fetchpriority="high"
            decoding="async"
            class="block w-full min-h-[300px] lg:max-h-[560px] object-cover object-center filter brightness-95"
            :style="{
              ...getBeerImageStyle(beer.image_focus, { allowZoom: false }),
              viewTransitionName: `beer-hero-${beer.id}`,
            }"
          />
          <div
            class="absolute inset-0 bg-gradient-to-t from-base-200/95 via-transparent to-transparent lg:hidden"
          ></div>

          <!-- Day badge overlay -->
          <div
            class="absolute top-4 left-4 badge badge-warning badge-lg font-black text-neutral-950 text-sm shadow-lg"
          >
            {{ t('beer.dayBadge', { day: currentDayNumber }) }}
          </div>
          <div
            class="absolute bottom-4 left-4 badge badge-neutral bg-neutral/90 text-amber-300 border border-amber-500/30 text-xs font-black"
          >
            {{ beer.style }}
          </div>
        </div>

        <!-- Right Col: Beer Info/Specs + Bierverhaal -->
        <div class="lg:col-span-8 space-y-8">
          <!-- Beer Info & Specs Card -->
          <section
            class="card bg-base-200 p-6 sm:p-8 rounded-t-none rounded-b-3xl lg:rounded-3xl border border-t-0 lg:border-t border-amber-500/25 shadow-2xl flex flex-col justify-between space-y-6"
          >
            <div>
              <!-- Brewery & Title -->
              <div class="flex items-center justify-between gap-2 mb-2">
                <span class="text-xs font-black text-amber-400 tracking-wider uppercase">
                  {{ beer.brewery }}
                </span>
                <span class="text-xs text-right font-semibold text-stone-400">
                  {{ t('beer.unlockedOn', { date: formattedUnlockDate }) }}
                </span>
              </div>

              <h1 class="text-2xl sm:text-4xl sm:mt-4 font-black text-white tracking-tight mb-5">
                {{ beer.name }}
              </h1>

              <!-- Untappd Action Button -->
              <div class="mb-3">
                <a
                  v-if="beer"
                  :href="untappdSearchUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-xs sm:btn-sm bg-base-100 hover:bg-neutral border border-amber-500/15 hover:border-amber-400 text-stone-200 hover:text-amber-300 rounded-2xl gap-2 shadow-sm transition-all inline-flex items-center"
                  :aria-label="t('beer.untappdAria')"
                >
                  <img
                    src="/untappd-app-icon.svg"
                    alt=""
                    width="16"
                    height="16"
                    class="w-4 h-4 rounded-sm"
                    aria-hidden="true"
                  />
                  <span>{{ t('beer.untappdSearch') }}</span>
                  <ArrowTopRightOnSquareIcon class="w-3.5 h-3.5 opacity-60" />
                </a>
              </div>

              <!-- Tasting notes snippet -->
              <div
                v-if="beer.tasting_notes"
                class="bg-base-100 p-3.5 rounded-2xl border border-amber-500/15"
              >
                <h4 class="text-xs font-black text-amber-300 uppercase tracking-wider mb-1">
                  {{ t('beer.tastingNotes') }}
                </h4>
                <p class="text-xs sm:text-sm text-stone-200 font-semibold leading-relaxed">
                  {{ beer.tasting_notes }}
                </p>
              </div>
            </div>

            <div class="border-t border-amber-500/15"></div>

            <!-- Specs Grid Component -->
            <BeerSpecsBadge
              :abv="beer.abv"
              :ibu="beer.ibu"
              :ebc="beer.ebc"
              :serving-temp="beer.serving_temp"
            />
          </section>

          <!-- Bierverhaal Card -->
          <section
            v-if="beer.description"
            class="card bg-base-200 p-6 sm:p-8 rounded-3xl border border-amber-500/25 shadow-xl"
          >
            <div class="flex items-center gap-2 mb-4 pb-3 border-b border-amber-500/15">
              <BookOpenIcon class="w-5 h-5 text-warning" />
              <h2 class="card-title text-lg font-black text-white">{{ t('beer.storyTitle') }}</h2>
            </div>
            <!-- eslint-disable vue/no-v-html -->
            <div class="rich-text-content text-xs sm:text-sm" v-html="sanitizedDescription"></div>
            <!-- eslint-enable vue/no-v-html -->
          </section>
        </div>
      </div>

      <!-- Review & Community Section -->
      <section class="space-y-8">
        <div class="flex items-center justify-between pb-2 border-b border-amber-500/15">
          <div class="flex items-center gap-2">
            <StarIconSolid class="w-6 h-6 text-warning" />
            <h2 class="text-xl font-black text-white">{{ t('beer.tasteAndRateTitle') }}</h2>
          </div>
        </div>

        <!-- Review fetch error alert -->
        <div
          v-if="reviewsStore.beerReviewsError && authStore.isAuthenticated"
          class="alert alert-error rounded-2xl flex flex-wrap items-center justify-between gap-3"
          role="alert"
        >
          <span class="text-sm font-bold">{{ reviewsStore.beerReviewsError }}</span>
          <button type="button" class="btn btn-sm btn-ghost font-bold" @click="retryBeerReviews">
            {{ t('common.retry') }}
          </button>
        </div>

        <!-- 1. Community Score & Reviews (Unlocked) -->
        <div id="community-score-anchor" class="space-y-8 scroll-mt-24">
          <Transition name="unlock-reveal" mode="out-in">
            <div
              v-if="isScoreUnlocked && authStore.isAuthenticated"
              key="unlocked"
              class="space-y-8"
            >
              <WrappedHero v-if="wrappedJustUnlocked" />
              <CommunityScoreCard :stats="beerStats" />
              <ReviewList :reviews="beerReviews" :current-user-id="authStore.user?.id" />
            </div>

            <!-- 2. Blind Review Lock Prompt -->
            <div v-else-if="authStore.isAuthenticated" key="locked">
              <BlindReviewPrompt :reviewers="beerReviewers" />
            </div>
          </Transition>
        </div>

        <!-- 3. Review Submission Form (Always accessible to submit or update rating) -->
        <ReviewForm
          :key="beer.id"
          :beer-id="beer.id"
          :beer-day="currentDayNumber"
          @submitted="handleReviewSubmitted"
        />
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { prefersReducedMotion } from '@/services/motion';
import { useRoute } from 'vue-router';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { useAuthStore } from '@/stores/auth';
import { useWrappedAvailability } from '@/composables/useWrappedAvailability';
import type { Beer } from '@/types';
import { getBeerImageUrl } from '@/services/pocketbase';
import { getBeerImageStyle } from '@/services/imageFocus';
import { markDoorOpened } from '@/services/openedDoors';
import DOMPurify from 'dompurify';
import BeerSpecsBadge from '@/components/BeerSpecsBadge.vue';
import BlindReviewPrompt from '@/components/BlindReviewPrompt.vue';
import ReviewForm from '@/components/ReviewForm.vue';
import CommunityScoreCard from '@/components/CommunityScoreCard.vue';
import ReviewList from '@/components/ReviewList.vue';
import WrappedHero from '@/components/WrappedHero.vue';
import {
  ArrowLeftIcon,
  ArrowTopRightOnSquareIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LockClosedIcon,
  BookOpenIcon,
  EyeIcon,
} from '@heroicons/vue/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/vue/24/solid';
import { formatDate, getBeerDateKey, getBeerDayNumber } from '@/services/dates';
import { brandConfig } from '@/services/brand';

const props = defineProps<{
  day: string | number;
}>();

const { t } = useI18n();
const route = useRoute();
const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();
const authStore = useAuthStore();
const { hasCompletedAllReviews } = useWrappedAvailability();

const loading = ref<boolean>(true);
const beer = ref<Beer | null>(null);
const wrappedJustUnlocked = ref<boolean>(false);

const currentDayNumber = computed(() => {
  if (beer.value?.unlock_date) {
    return getBeerDayNumber(beer.value.unlock_date, 1);
  }
  const raw = String(props.day || route.params.day || '1');
  const lockedStub = beersStore.beers.find((b) => b.id === raw);
  if (lockedStub?.unlock_date) {
    return getBeerDayNumber(lockedStub.unlock_date, 1);
  }
  if (/^\d+$/.test(raw)) {
    return parseInt(raw, 10);
  }
  return 1;
});

const availableDates = computed(() => {
  const seen = new Set<string>();
  const dates: Array<{ dateKey: string; firstBeerId: string; day: number }> = [];
  for (const b of beersStore.beers) {
    if (!b.unlock_date) continue;
    const dateKey = getBeerDateKey(b.unlock_date);
    if (dateKey && !seen.has(dateKey)) {
      seen.add(dateKey);
      dates.push({
        dateKey,
        firstBeerId: b.id,
        day: getBeerDayNumber(b.unlock_date),
      });
    }
  }
  return dates;
});

const currentDateKey = computed(() => {
  if (beer.value?.unlock_date) {
    return getBeerDateKey(beer.value.unlock_date);
  }
  const raw = String(props.day || route.params.day || '1');
  const stub = beersStore.beers.find((b) => b.id === raw);
  if (stub?.unlock_date) {
    return getBeerDateKey(stub.unlock_date);
  }
  if (/^\d+$/.test(raw)) {
    const parsedDay = parseInt(raw, 10);
    return availableDates.value.find((d) => d.day === parsedDay)?.dateKey ?? '';
  }
  return '';
});

const currentDayIndex = computed(() =>
  availableDates.value.findIndex((d) => d.dateKey === currentDateKey.value),
);

const prevBeerId = computed<string | null>(() =>
  currentDayIndex.value > 0 ? availableDates.value[currentDayIndex.value - 1].firstBeerId : null,
);

const nextBeerId = computed<string | null>(() =>
  currentDayIndex.value >= 0 && currentDayIndex.value < availableDates.value.length - 1
    ? availableDates.value[currentDayIndex.value + 1].firstBeerId
    : null,
);

const daySwitcherLabel = computed(() => {
  if (currentDayIndex.value >= 0) {
    return `${currentDayIndex.value + 1} / ${availableDates.value.length}`;
  }
  return t('beer.dayBadge', { day: currentDayNumber.value });
});

const dayBeers = computed(() => {
  if (!beer.value || !currentDateKey.value) return [];
  return beersStore
    .getBeersByDateKey(currentDateKey.value)
    .filter((b) => beersStore.isBeerRevealed(b) || authStore.isAdmin);
});

const EMPTY_EDGE_PARAGRAPH_START = /^(?:\s*<p>(?:\s|&nbsp;|\u00a0|<br\s*\/?>)*<\/p>\s*)+/i;
const EMPTY_EDGE_PARAGRAPH_END = /(?:\s*<p>(?:\s|&nbsp;|\u00a0|<br\s*\/?>)*<\/p>\s*)+$/i;

const sanitizedDescription = computed(() => {
  if (!beer.value?.description) return '';
  return DOMPurify.sanitize(beer.value.description)
    .replace(EMPTY_EDGE_PARAGRAPH_START, '')
    .replace(EMPTY_EDGE_PARAGRAPH_END, '');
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

const beerReviewers = computed(() => {
  if (!beer.value) return [];
  return reviewsStore.reviewersByBeer[beer.value.id] || [];
});

const formattedUnlockDate = computed(() => {
  if (!beer.value) return '';
  return formatDate(beer.value.unlock_date);
});

const untappdSearchUrl = computed(() => {
  if (!beer.value) return '';
  const query = `${beer.value.brewery} ${beer.value.name}`.trim();
  return `https://untappd.com/search?q=${encodeURIComponent(query)}`;
});

let loadRequestToken = 0;

async function loadBeerData() {
  const token = ++loadRequestToken;
  loading.value = true;
  wrappedJustUnlocked.value = false;
  try {
    if (beersStore.beers.length === 0) {
      await beersStore.fetchBeers();
    }
    if (token !== loadRequestToken) return;

    const param = String(props.day || route.params.day || '1');
    let found: Beer | null = null;

    // Check if param matches an ID first
    found = beersStore.beers.find((b) => b.id === param) || null;
    if (!found) {
      // Maybe it's a pure numeric day number (avoid parsing alphanumeric PocketBase IDs starting with digits)
      if (/^\d+$/.test(param)) {
        found = await beersStore.getBeerByDay(parseInt(param, 10));
      } else {
        found = await beersStore.getBeerById(param);
      }
    }
    if (token !== loadRequestToken) return;

    if (found && (beersStore.isBeerUnlocked(found) || authStore.isAdmin)) {
      // If cached record is a locked stub (no name yet, e.g. device clock slightly ahead of server),
      // attempt to fetch the full record from the server before revealing details.
      if (!found.name) {
        found = await beersStore.getBeerById(found.id);
        if (token !== loadRequestToken) return;
      }
      if (!found || !found.name) {
        beer.value = null;
        return;
      }
      beer.value = found;
      markDoorOpened(found.id);
      if (typeof document !== 'undefined') {
        document.title = `${t('beer.pageTitle', { day: currentDayNumber.value, name: found.name })} | ${brandConfig.name}`;
      }

      if (authStore.isAuthenticated) {
        if (Object.keys(reviewsStore.userReviewsByBeer).length === 0) {
          await reviewsStore.fetchUserReviews();
        }
        if (token !== loadRequestToken) return;

        if (reviewsStore.isScoreUnlocked(found.id)) {
          await reviewsStore.fetchReviewsForBeer(found.id);
        } else {
          await reviewsStore.fetchReviewersForBeer(found.id);
        }
      }
    } else {
      beer.value = null;
    }
  } finally {
    if (token === loadRequestToken) {
      loading.value = false;
    }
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

watch([() => beersStore.effectiveDate.toPlainDate().toString(), () => beersStore.beers], () => {
  if (!beer.value && !loading.value) {
    void loadBeerData();
  }
});

async function retryBeerReviews() {
  if (!beer.value || !authStore.isAuthenticated) return;
  if (reviewsStore.isScoreUnlocked(beer.value.id)) {
    await reviewsStore.fetchReviewsForBeer(beer.value.id);
  } else {
    await reviewsStore.fetchReviewersForBeer(beer.value.id);
  }
}

async function handleReviewSubmitted(payload?: { isFirstReview?: boolean }) {
  if (beer.value && payload?.isFirstReview) {
    if (brandConfig.wrapped && hasCompletedAllReviews.value) {
      wrappedJustUnlocked.value = true;
    }
    await reviewsStore.fetchReviewsForBeer(beer.value.id);
    await nextTick();
    const anchor = document.getElementById('community-score-anchor');
    anchor?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  }
}
</script>
