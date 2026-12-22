<template>
  <div>
    <!-- Loading State -->
    <div
      v-if="isLoading"
      class="card glass-panel border border-amber-500/25 shadow-2xl p-8 sm:p-12 text-center space-y-5 min-h-[420px] flex flex-col items-center justify-center"
      aria-busy="true"
    >
      <div
        class="w-20 h-20 rounded-3xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center animate-pulse"
      >
        <BrandMascot pose="toast" class="w-14 h-14" />
      </div>
      <div class="space-y-1.5">
        <span class="loading loading-dots loading-md text-warning"></span>
        <p class="text-sm font-bold text-base-content/80">{{ t('wrapped.loading') }}</p>
      </div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="loadError"
      class="card glass-panel border border-error/30 shadow-2xl p-8 text-center space-y-4"
    >
      <h2 class="text-base font-black text-white">{{ t('wrapped.loadErrorTitle') }}</h2>
      <p class="text-sm text-base-content/70">{{ loadError }}</p>
      <div>
        <button
          type="button"
          class="btn btn-primary btn-sm rounded-xl font-black text-neutral-950 px-5"
          @click="loadWrappedData"
        >
          {{ t('common.retry') }}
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
      @secret-unlock="secretUnlocked = true"
    />

    <!-- Unlocked Wrapped Story Experience -->
    <div v-else class="space-y-4 sm:space-y-6">
      <!-- Top Controls Bar -->
      <div class="flex items-center justify-between gap-2 px-1">
        <router-link
          to="/"
          class="btn btn-ghost btn-xs sm:btn-sm gap-1.5 text-base-content/70 hover:text-white rounded-xl"
        >
          <ArrowLeftIcon class="w-4 h-4" />
          <span class="hidden min-[380px]:inline">{{ t('wrapped.calendar') }}</span>
        </router-link>

        <button
          type="button"
          class="btn btn-ghost btn-xs sm:btn-sm btn-circle text-warning hover:bg-warning/10"
          :title="t('wrapped.confettiTitle')"
          :aria-label="t('wrapped.confettiAria')"
          @click="triggerConfetti"
        >
          🎉
        </button>
      </div>

      <WrappedStoryViewer
        :stats="wrappedStats"
        :user-name="authStore.user?.name"
        :verdict-text="verdictText"
        :share-feedback="shareFeedback"
        :is-sharing="isSharingImage"
        :initial-slide="activeSlideParam"
        @share="shareImage"
        @copy-text="copyTextSummary"
        @confetti="triggerConfetti"
        @slide-change="handleSlideChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { calculateWrappedStats, buildWrappedShareText } from '@/services/wrapped';
import { triggerConfetti as fireConfetti } from '@/services/motion';
import { getBrandSlug } from '@/services/brand';
import { ArrowLeftIcon } from '@heroicons/vue/24/outline';
import BrandMascot from '@/components/BrandMascot.vue';
import WrappedLockedState from '@/components/wrapped/WrappedLockedState.vue';
import WrappedStoryViewer from '@/components/wrapped/WrappedStoryViewer.vue';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();

const isLoading = ref(true);
const loadError = ref<string | null>(null);
const secretUnlocked = ref(false);
const shareFeedback = ref('');
const isSharingImage = ref(false);
let shareFeedbackTimer: ReturnType<typeof setTimeout> | null = null;

interface PreparedShareAsset {
  blob: Blob;
  file: File;
  filename: string;
  downloadBlob: (blob: Blob, filename: string) => void;
}
const preparedShareAsset = ref<PreparedShareAsset | null>(null);
let prepareSharePromise: Promise<PreparedShareAsset> | null = null;

const activeSlideParam = computed(() => {
  const param = route.params.slide;
  return typeof param === 'string' && param.length > 0 ? param : 'intro';
});

function handleSlideChange(slideId: string) {
  const nextSlide = slideId === 'intro' ? undefined : slideId;
  if (route.params.slide === (nextSlide ?? '') || (!route.params.slide && !nextSlide)) {
    return;
  }
  void router.replace({
    name: 'wrapped',
    params: nextSlide ? { slide: nextSlide } : {},
  });
}

const unlockedCount = computed(
  () => beersStore.beers.filter((b) => beersStore.isBeerUnlocked(b)).length,
);

const reviewedCount = computed(
  () => beersStore.beers.filter((b) => reviewsStore.hasUserReviewed(b.id)).length,
);

const isLocked = computed(() => {
  // Unlocked via dev simulator override, admin preview, or secret 5-tap on the mascot
  if (beersStore.forceWrapped || authStore.isAdmin || secretUnlocked.value) return false;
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
    return t('wrapped.verdict.wareAdventist', { total: stats.totalBeers });
  }
  if (stats.punctuality.classification === 'early') {
    return t('wrapped.verdict.early');
  }
  if (stats.generosity.classification === 'generous') {
    return t('wrapped.verdict.generous');
  }
  if (stats.generosity.classification === 'critical') {
    return t('wrapped.verdict.critical');
  }
  return t('wrapped.verdict.balanced');
});

function triggerConfetti() {
  void fireConfetti({
    particleCount: 75,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#f59e0b', '#fbbf24', '#10b981', '#ffffff'],
  });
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
  const text = buildWrappedShareText(stats, verdictText.value);

  try {
    await navigator.clipboard.writeText(text);
    setTransientFeedback(t('wrapped.feedback.copied'));
  } catch {
    setTransientFeedback(t('wrapped.feedback.copyFailed'));
  }
}

async function prepareShareAsset(): Promise<PreparedShareAsset> {
  if (preparedShareAsset.value) return preparedShareAsset.value;
  if (prepareSharePromise) return prepareSharePromise;

  const stats = wrappedStats.value;
  const filename = `${getBrandSlug()}-wrapped-${stats.year}.png`;

  prepareSharePromise = (async () => {
    const { generateWrappedShareImage, downloadBlob } =
      await import('@/services/wrappedShareImage');
    const blob = await generateWrappedShareImage({
      stats,
      verdictText: verdictText.value,
    });
    const file = new File([blob], filename, { type: 'image/png' });
    const asset: PreparedShareAsset = { blob, file, filename, downloadBlob };
    preparedShareAsset.value = asset;
    return asset;
  })();

  try {
    return await prepareSharePromise;
  } finally {
    prepareSharePromise = null;
  }
}

watch(
  [activeSlideParam, isLoading, isLocked],
  ([slide, loading, locked]) => {
    if (slide === 'summary' && !loading && !locked) {
      void prepareShareAsset().catch(() => {
        // Ignore background pre-generation failure; shareImage() handles fallback on tap
      });
    }
  },
  { immediate: true },
);

watch([wrappedStats, verdictText], () => {
  preparedShareAsset.value = null;
});

function canNativeShareFile(file: File): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  );
}

async function shareImage() {
  if (isSharingImage.value) return;
  isSharingImage.value = true;

  try {
    // Prefer pre-generated File when ready so iOS/Android preserve the tap gesture for navigator.share()
    const asset = preparedShareAsset.value ?? (await prepareShareAsset());

    if (canNativeShareFile(asset.file)) {
      try {
        // Share image file only so Instagram & WhatsApp stay visible in mobile share sheets
        await navigator.share({ files: [asset.file] });
        setTransientFeedback(t('wrapped.feedback.shared'));
        return;
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    asset.downloadBlob(asset.blob, asset.filename);
    setTransientFeedback(t('wrapped.feedback.saved'));
  } catch {
    await copyTextSummary();
  } finally {
    isSharingImage.value = false;
  }
}

async function loadWrappedData() {
  isLoading.value = true;
  loadError.value = null;
  try {
    const tasks: Promise<unknown>[] = [];
    if (beersStore.beers.length === 0) {
      tasks.push(beersStore.fetchBeers());
    }
    if (authStore.isAuthenticated) {
      tasks.push(reviewsStore.fetchUserReviews());
    }
    if (tasks.length > 0) {
      await Promise.all(tasks);
    }
    if (!isLocked.value) {
      await reviewsStore.fetchAllReviews();
    }
    if (beersStore.error || reviewsStore.error) {
      loadError.value = beersStore.error || reviewsStore.error;
    }
  } catch (err: unknown) {
    loadError.value = err instanceof Error ? err.message : t('wrapped.loadErrorFallback');
  } finally {
    isLoading.value = false;
  }
}

watch(isLocked, (locked) => {
  if (!locked && !isLoading.value && Object.keys(reviewsStore.reviewsByBeer).length === 0) {
    void reviewsStore.fetchAllReviews();
  }
});

onMounted(() => {
  void loadWrappedData();
});

onUnmounted(() => {
  if (shareFeedbackTimer) clearTimeout(shareFeedbackTimer);
});
</script>
