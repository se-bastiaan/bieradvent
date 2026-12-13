<template>
  <div
    v-if="isLoading"
    class="card glass-panel border border-amber-500/25 shadow-2xl p-8 sm:p-12 text-center space-y-5 min-h-[420px] flex flex-col items-center justify-center"
    aria-busy="true"
  >
    <div
      class="w-20 h-20 rounded-3xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center animate-pulse"
    >
      <HedgehogIcon pose="toast" class="w-14 h-14" />
    </div>
    <div class="space-y-1.5">
      <span class="loading loading-dots loading-md text-warning"></span>
      <p class="text-sm font-bold text-base-content/80">Jouw Wrapped wordt samengesteld…</p>
    </div>
  </div>

  <!-- Error State -->
  <div
    v-else-if="loadError"
    class="card glass-panel border border-error/30 shadow-2xl p-8 text-center space-y-4"
  >
    <p class="text-base font-black text-white">Kon Wrapped niet laden</p>
    <p class="text-sm text-base-content/70">{{ loadError }}</p>
    <div>
      <button
        type="button"
        class="btn btn-primary btn-sm rounded-xl font-black text-neutral-950 px-5"
        @click="loadWrappedData"
      >
        Opnieuw proberen
      </button>
    </div>
  </div>

  <!-- Locked State -->
  <WrappedLockedState
    v-else-if="isLocked"
    :year="wrappedStats.year"
    :unlocked-count="unlockedCount"
    :reviewed-count="reviewedCount"
    :total-beers="beersStore.beers.length"
  />

  <!-- Unlocked Wrapped Experience -->
  <div v-else class="space-y-4 sm:space-y-6">
    <!-- Top Controls Bar -->
    <div class="flex items-center justify-between gap-2 px-1">
      <router-link
        to="/"
        class="btn btn-ghost btn-xs sm:btn-sm gap-1.5 text-base-content/70 hover:text-white rounded-xl"
      >
        <ArrowLeftIcon class="w-4 h-4" />
        <span class="hidden min-[380px]:inline">Kalender</span>
      </router-link>

      <div class="flex items-center gap-1.5">
        <button
          type="button"
          class="btn btn-ghost btn-xs sm:btn-sm btn-circle text-warning hover:bg-warning/10"
          title="Confetti!"
          aria-label="Vuur confetti af"
          @click="triggerConfetti"
        >
          🎉
        </button>
        <div
          class="join bg-base-200/80 border border-base-content/15 rounded-xl p-0.5"
          role="tablist"
          aria-label="Weergave"
        >
          <button
            type="button"
            role="tab"
            :aria-selected="!isOverviewMode"
            class="btn btn-xs sm:btn-sm join-item rounded-lg font-bold border-none gap-1"
            :class="!isOverviewMode ? 'btn-warning text-neutral-950' : 'btn-ghost'"
            @click="setOverviewMode(false)"
          >
            <SparklesIcon class="w-3.5 h-3.5" />
            <span class="text-xs">Verhaal</span>
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="isOverviewMode"
            class="btn btn-xs sm:btn-sm join-item rounded-lg font-bold border-none gap-1"
            :class="isOverviewMode ? 'btn-warning text-neutral-950' : 'btn-ghost'"
            @click="setOverviewMode(true)"
          >
            <Squares2X2Icon class="w-3.5 h-3.5" />
            <span class="text-xs">Overzicht</span>
          </button>
        </div>
      </div>
    </div>

    <WrappedStoryViewer
      v-if="!isOverviewMode"
      :stats="wrappedStats"
      :user-name="authStore.user?.name"
      :verdict-text="verdictText"
      :share-feedback="shareFeedback"
      :is-sharing="isSharingImage"
      :initial-slide="activeSlideQuery"
      @share="shareImage"
      @copy-text="copyTextSummary"
      @open-overview="setOverviewMode(true)"
      @confetti="triggerConfetti"
      @slide-change="handleSlideChange"
    />

    <WrappedOverview
      v-else
      :stats="wrappedStats"
      :verdict-text="verdictText"
      :share-feedback="shareFeedback"
      :is-sharing="isSharingImage"
      @share="shareImage"
      @copy-text="copyTextSummary"
      @replay-story="replayStory"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { calculateWrappedStats, buildWrappedShareText } from '@/services/wrapped';
import { generateWrappedShareImage, downloadBlob } from '@/services/wrappedShareImage';
import confetti from 'canvas-confetti';
import { ArrowLeftIcon, SparklesIcon, Squares2X2Icon } from '@heroicons/vue/24/outline';
import HedgehogIcon from '@/components/HedgehogIcon.vue';
import WrappedLockedState from '@/components/wrapped/WrappedLockedState.vue';
import WrappedStoryViewer from '@/components/wrapped/WrappedStoryViewer.vue';
import WrappedOverview from '@/components/wrapped/WrappedOverview.vue';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();

const isLoading = ref(true);
const loadError = ref<string | null>(null);
const isOverviewMode = ref(route.query.view === 'overview');
const lastSlideId = ref<string>(
  typeof route.query.slide === 'string' ? route.query.slide : 'intro',
);
const shareFeedback = ref('');
const isSharingImage = ref(false);
let shareFeedbackTimer: ReturnType<typeof setTimeout> | null = null;

const activeSlideQuery = computed(() =>
  typeof route.query.slide === 'string' ? route.query.slide : lastSlideId.value,
);

function syncUrlQuery(next: { view?: 'overview'; slide?: string }) {
  const query: Record<string, string> = {};
  if (next.view === 'overview') {
    query.view = 'overview';
  } else if (next.slide && next.slide !== 'intro') {
    query.slide = next.slide;
  }
  void router.replace({ query });
}

function setOverviewMode(overview: boolean) {
  isOverviewMode.value = overview;
  syncUrlQuery(overview ? { view: 'overview' } : { slide: lastSlideId.value });
}

function handleSlideChange(slideId: string) {
  lastSlideId.value = slideId;
  if (!isOverviewMode.value) {
    syncUrlQuery({ slide: slideId });
  }
}

function replayStory() {
  lastSlideId.value = 'intro';
  isOverviewMode.value = false;
  syncUrlQuery({ slide: 'intro' });
}

watch(
  () => route.query,
  (q) => {
    isOverviewMode.value = q.view === 'overview';
    if (typeof q.slide === 'string' && q.slide) {
      lastSlideId.value = q.slide;
    }
  },
);

const unlockedCount = computed(
  () => beersStore.beers.filter((b) => beersStore.isBeerUnlocked(b)).length,
);

const reviewedCount = computed(
  () => beersStore.beers.filter((b) => reviewsStore.hasUserReviewed(b.id)).length,
);

const isLocked = computed(() => {
  // Unlocked via dev simulator override or admin preview
  if (beersStore.forceWrapped || authStore.isAdmin) return false;
  if (beersStore.beers.length === 0) return true;
  // Fair-play gate: all Advent doors must be unlocked and reviewed by the user
  return (
    unlockedCount.value < beersStore.beers.length || reviewedCount.value < beersStore.beers.length
  );
});

const wrappedStats = computed(() => {
  return calculateWrappedStats(
    authStore.user,
    beersStore.beers,
    reviewsStore.userReviewsByBeer,
    reviewsStore.reviewsByBeer,
  );
});

const verdictText = computed(() => {
  const stats = wrappedStats.value;
  if (stats.isWareAdventist) {
    return `👑 Ware Adventist: ${stats.totalBeers}/${stats.totalBeers} bieren op tijd geproefd!`;
  }
  if (stats.punctuality.classification === 'early') {
    return '🏎️ Jij was officieel een vroege Adventist 🦔🍺';
  }
  if (stats.generosity.classification === 'generous') {
    return '❤️ Een gulle levensgenieter met oog voor smaak!';
  }
  if (stats.generosity.classification === 'critical') {
    return '🧐 Een kritische bierconnaisseur met hoge standaarden!';
  }
  return '⚖️ Een evenwichtige proever in perfecte harmonie met de box!';
});

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function triggerConfetti() {
  if (prefersReducedMotion()) return;
  try {
    confetti({
      particleCount: 75,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#f59e0b', '#fbbf24', '#10b981', '#ffffff'],
    });
  } catch (err) {
    console.error('Confetti error:', err);
  }
}

function setTransientFeedback(message: string) {
  shareFeedback.value = message;
  if (shareFeedbackTimer) clearTimeout(shareFeedbackTimer);
  shareFeedbackTimer = setTimeout(() => {
    shareFeedback.value = '';
  }, 2500);
}

async function copyTextSummary() {
  const stats = wrappedStats.value;
  const text = buildWrappedShareText(stats, authStore.user?.name, verdictText.value);

  try {
    await navigator.clipboard.writeText(text);
    setTransientFeedback('Tekst gekopieerd! 🎉');
  } catch {
    setTransientFeedback('Kopiëren mislukt');
  }
}

async function shareImage() {
  if (isSharingImage.value) return;
  isSharingImage.value = true;

  const stats = wrappedStats.value;
  const text = buildWrappedShareText(stats, authStore.user?.name, verdictText.value);
  const filename = `egel-bier-wrapped-${stats.year}.png`;

  try {
    const blob = await generateWrappedShareImage({
      stats,
      userName: authStore.user?.name,
      verdictText: verdictText.value,
    });

    const file = new File([blob], filename, { type: 'image/png' });

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          files: [file],
          title: `Egel Bier Wrapped ${stats.year}`,
          text,
        });
        setTransientFeedback('Gedeeld! 🎉');
        return;
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    downloadBlob(blob, filename);
    setTransientFeedback('Afbeelding opgeslagen! 🎉');
  } catch {
    // Graceful fallback to plain-text clipboard copy if Canvas generation fails
    await copyTextSummary();
  } finally {
    isSharingImage.value = false;
  }
}

async function loadWrappedData() {
  isLoading.value = true;
  loadError.value = null;
  try {
    if (beersStore.beers.length === 0) {
      await beersStore.fetchBeers();
    }
    await reviewsStore.fetchAllReviews();
    if (beersStore.error) {
      loadError.value = beersStore.error;
    }
  } catch (err: unknown) {
    loadError.value = err instanceof Error ? err.message : 'Kon de Wrapped-gegevens niet ophalen.';
  } finally {
    isLoading.value = false;
  }
}

onMounted(() => {
  void loadWrappedData();
});

onUnmounted(() => {
  if (shareFeedbackTimer) clearTimeout(shareFeedbackTimer);
});
</script>
