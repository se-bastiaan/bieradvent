<template>
  <div class="relative">
    <!-- Story Progress Bars -->
    <div class="flex items-center gap-1 sm:gap-1.5 mb-3 sm:mb-4 px-1">
      <button
        v-for="(slideId, idx) in visibleSlides"
        :key="slideId"
        type="button"
        class="h-1.5 sm:h-2 flex-1 rounded-full transition-all duration-300 relative overflow-hidden cursor-pointer"
        :class="
          idx === currentSlide
            ? 'bg-amber-400 shadow-sm shadow-amber-400/50'
            : idx < currentSlide
              ? 'bg-amber-500/60'
              : 'bg-base-content/20'
        "
        :aria-label="t('wrapped.viewer.goToSlideAria', { n: idx + 1 })"
        @click="goToSlide(idx)"
      ></button>
    </div>

    <!-- Story Card -->
    <div
      ref="storyCardRef"
      class="story-card relative rounded-3xl overflow-hidden glass-panel border border-amber-500/30 shadow-2xl min-h-[480px] sm:min-h-[560px] flex flex-col justify-between p-5 sm:p-8 touch-pan-y"
      @touchstart.passive="handleTouchStart"
      @touchend.passive="handleTouchEnd"
      @transitionend="handleCardTransitionEnd"
    >
      <!-- Ambient Mood Glow -->
      <div
        class="absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-colors duration-500"
        :class="ambientGlow.top"
        :style="soulColourGlowStyle"
      ></div>
      <div
        class="absolute -bottom-24 -left-24 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-colors duration-500"
        :class="ambientGlow.bottom"
        :style="soulColourGlowStyle"
      ></div>

      <!-- Ambient Beer Carbonation, Pour & Chapter Scenes -->
      <BeerPhotoBackdrop
        v-if="spotlightBeer"
        :key="`photo-${spotlightBeer.id}`"
        :beer="spotlightBeer"
      />
      <GoldenRaysBackdrop v-if="slideMeta.backdrop === 'golden-rays'" />
      <HopMaltBackdrop v-if="slideMeta.backdrop === 'hop-malt'" />
      <AdventDoorsBackdrop
        v-if="slideMeta.backdrop === 'advent-doors'"
        :days="stats.adventDays.map((d) => d.day)"
      />
      <DivisiveSplitBackdrop v-if="slideMeta.backdrop === 'divisive-split'" />
      <div
        v-if="slideMeta.backdrop === 'dawn-arc'"
        class="dawn-arc-glow absolute inset-x-0 -bottom-28 h-64 rounded-full pointer-events-none select-none z-0"
        aria-hidden="true"
      ></div>
      <BeerBubblesBackdrop
        :intensity="slideMeta.lively ? 'lively' : 'calm'"
        :tone="slideMeta.tone ?? 'amber'"
      />
      <BeerPourFill
        v-if="pourFillPercent !== null"
        :key="`pour-${activeSlide}`"
        :fill-percent="pourFillPercent"
      />

      <!-- Card Header -->
      <div
        class="relative z-10 flex items-center justify-between text-xs text-base-content/60 font-bold mb-4"
      >
        <span
          v-if="activeChapter"
          class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-base-200/80 border border-base-content/10 text-[11px] font-black tracking-wide text-stone-200"
        >
          <span class="w-2 h-2 rounded-full" :class="activeChapter.dotClass"></span>
          {{ activeChapter.label }}
        </span>
        <span v-else></span>
        <span
          class="badge badge-sm badge-ghost border-base-content/15 tabular-nums justify-self-end"
        >
          {{ currentSlide + 1 }} / {{ visibleSlides.length }}
        </span>
      </div>

      <!-- Slide Body -->
      <div class="relative z-10 flex-1 flex flex-col justify-center my-auto">
        <transition
          :name="slideDirection === 'next' ? 'slide-next' : 'slide-prev'"
          mode="out-in"
          @before-leave="handleBeforeLeave"
          @leave-cancelled="clearCardHeight"
          @enter="handleEnter"
        >
          <div :key="activeSlide" class="w-full">
            <!-- PROLOOG: INTRO (Spoiler-free) -->
            <div v-if="activeSlide === 'intro'" class="text-center space-y-6 py-4">
              <div class="relative inline-block mx-auto story-step-1">
                <div
                  class="absolute inset-0 -m-3 rounded-full bg-amber-400/20 blur-xl pointer-events-none"
                ></div>
                <div
                  class="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-300 text-neutral-950 flex items-center justify-center shadow-2xl shadow-amber-500/40"
                >
                  <BrandMascot pose="toast" class="w-20 h-20 sm:w-24 sm:h-24" />
                </div>
              </div>

              <div class="space-y-2 story-step-2">
                <h2 class="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                  {{ brandConfig.shortName }} Wrapped
                  <span
                    class="block text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500"
                  >
                    {{ stats.year }}
                  </span>
                </h2>
              </div>

              <div class="max-w-sm mx-auto space-y-1.5 story-step-2">
                <p class="text-base sm:text-lg font-extrabold text-white">
                  {{ storyCopy.intro.greeting }}
                </p>
                <p class="text-xs sm:text-sm text-base-content/80 leading-relaxed">
                  {{ storyCopy.intro.body }}
                </p>
              </div>

              <div class="pt-1 story-step-3">
                <button
                  type="button"
                  class="btn btn-primary btn-md rounded-2xl font-black text-neutral-950 px-6 shadow-xl shadow-amber-500/25"
                  @click="nextSlide"
                >
                  {{ t('wrapped.viewer.startCta') }}
                  <ChevronRightIcon class="w-5 h-5" />
                </button>
              </div>
            </div>

            <!-- CHAPTER OPENERS (Shared) -->
            <div v-else-if="chapterOpener" class="text-center space-y-6 max-w-md mx-auto py-6">
              <div class="relative inline-block mx-auto story-step-1">
                <div
                  class="absolute inset-0 -m-4 rounded-full blur-2xl pointer-events-none"
                  :class="chapterOpener.glowClass"
                ></div>
                <BrandMascot
                  v-if="chapterOpener.pose"
                  :pose="chapterOpener.pose"
                  class="relative w-24 h-24 sm:w-28 sm:h-28"
                />
                <BeerCheersIcon v-else class="relative" />
              </div>

              <div class="space-y-3 story-step-2">
                <span
                  class="text-xs font-black uppercase tracking-[0.2em] block"
                  :class="chapterOpener.kickerClass"
                >
                  {{ chapterOpener.kicker }}
                </span>
                <h3
                  class="font-display font-black text-white leading-tight"
                  :class="chapterOpener.headlineClass"
                >
                  {{ chapterOpener.headline }}
                </h3>
              </div>

              <p class="text-sm sm:text-base story-step-3" :class="chapterOpener.subClass">
                {{ chapterOpener.subText }}
              </p>
            </div>

            <!-- HOOFDSTUK 1: JOUW SMAAK -->
            <WrappedTasteChapter
              v-else-if="slideMeta.chapter === 'taste'"
              :slide="activeSlide"
              :stats="stats"
              :story-copy="storyCopy"
            />

            <!-- HOOFDSTUK 2: JOUW REIS -->
            <WrappedJourneyChapter
              v-else-if="slideMeta.chapter === 'journey'"
              :slide="activeSlide"
              :stats="stats"
              :story-copy="storyCopy"
            />

            <!-- HOOFDSTUK 3: JIJ & DE GROEP -->
            <WrappedGroupChapter
              v-else-if="slideMeta.chapter === 'group'"
              :slide="activeSlide"
              :stats="stats"
              :story-copy="storyCopy"
              :first-name="firstName"
            />

            <!-- FINALE: SUMMARY -->
            <WrappedSummarySlide
              v-else-if="activeSlide === 'summary'"
              :stats="stats"
              :first-name="firstName"
              :verdict-text="verdictText"
              :share-feedback="shareFeedback"
              :is-sharing="isSharing"
              @share="emit('share')"
              @copy-text="emit('copy-text')"
              @restart="goToSlide(0)"
            />
          </div>
        </transition>
      </div>

      <!-- Bottom Navigation Controls -->
      <div
        class="relative z-10 flex items-center justify-between pt-4 border-t border-base-content/10 mt-4"
      >
        <button
          type="button"
          :disabled="currentSlide === 0"
          class="btn btn-sm btn-ghost rounded-xl text-base-content/80 hover:text-white disabled:opacity-30"
          :aria-label="t('wrapped.viewer.prevSlideAria')"
          @click="prevSlide"
        >
          <ChevronLeftIcon class="w-5 h-5 mr-1" />
          {{ t('wrapped.viewer.prev') }}
        </button>

        <div class="hidden sm:flex items-center gap-1">
          <span
            v-for="(slideId, idx) in visibleSlides"
            :key="slideId"
            class="h-1.5 rounded-full transition-all"
            :class="idx === currentSlide ? 'bg-warning w-3' : 'bg-base-content/30 w-1.5'"
          ></span>
        </div>

        <button
          v-if="currentSlide < visibleSlides.length - 1"
          type="button"
          class="btn btn-sm btn-primary rounded-xl font-black text-neutral-950 px-4"
          :aria-label="t('wrapped.viewer.nextSlideAria')"
          @click="nextSlide"
        >
          {{ t('wrapped.viewer.next') }}
          <ChevronRightIcon class="w-5 h-5 ml-1" />
        </button>
        <router-link
          v-else
          to="/"
          class="btn btn-sm btn-warning rounded-xl font-black text-neutral-950 px-4"
        >
          {{ t('wrapped.calendar') }}
          <ChevronRightIcon class="w-4 h-4 ml-1" />
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import type { WrappedStats } from '@/types';
import { buildWrappedStoryCopy } from '@/services/wrappedStory';
import { brandConfig } from '@/services/brand';
import { prefersReducedMotion } from '@/services/motion';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/vue/24/outline';
import BrandMascot from '@/components/BrandMascot.vue';
import BeerCheersIcon from './animations/BeerCheersIcon.vue';
import BeerBubblesBackdrop from './animations/BeerBubblesBackdrop.vue';
import BeerPourFill from './animations/BeerPourFill.vue';
import GoldenRaysBackdrop from './animations/GoldenRaysBackdrop.vue';
import HopMaltBackdrop from './animations/HopMaltBackdrop.vue';
import AdventDoorsBackdrop from './animations/AdventDoorsBackdrop.vue';
import DivisiveSplitBackdrop from './animations/DivisiveSplitBackdrop.vue';
import BeerPhotoBackdrop from './animations/BeerPhotoBackdrop.vue';
import WrappedTasteChapter from './slides/WrappedTasteChapter.vue';
import WrappedJourneyChapter from './slides/WrappedJourneyChapter.vue';
import WrappedGroupChapter from './slides/WrappedGroupChapter.vue';
import WrappedSummarySlide from './slides/WrappedSummarySlide.vue';

type SlideId =
  | 'intro'
  | 'chapter-taste'
  | 'act-taste'
  | 'top-five'
  | 'lowest-rated'
  | 'tasting-profile'
  | 'soul-colour'
  | 'beer-age'
  | 'chapter-journey'
  | 'advent-streak'
  | 'daily-pace'
  | 'earliest-beer'
  | 'punctuality'
  | 'chapter-group'
  | 'generosity'
  | 'beer-buddy'
  | 'most-divisive'
  | 'community-least'
  | 'community-favorite'
  | 'summary';

type BubbleTone = 'amber' | 'emerald' | 'rose' | 'indigo';
type BackdropKind = 'golden-rays' | 'hop-malt' | 'advent-doors' | 'divisive-split' | 'dawn-arc';
type ChapterKey = 'taste' | 'journey' | 'group' | 'summary';

interface SlideMeta {
  chapter?: ChapterKey;
  tone?: BubbleTone;
  lively?: boolean;
  backdrop?: BackdropKind;
  glowTop?: string;
  confetti?: boolean;
}

const { t } = useI18n();

const CHAPTER_META = computed<Record<ChapterKey, { label: string; dotClass: string }>>(() => ({
  taste: { label: t('wrapped.viewer.chapters.taste'), dotClass: 'bg-amber-400' },
  journey: { label: t('wrapped.viewer.chapters.journey'), dotClass: 'bg-emerald-400' },
  group: { label: t('wrapped.viewer.chapters.group'), dotClass: 'bg-indigo-400' },
  summary: { label: t('wrapped.viewer.chapters.summary'), dotClass: 'bg-warning' },
}));

const TONE_GLOW: Record<BubbleTone, { top: string; bottom: string }> = {
  amber: { top: 'bg-amber-500/15', bottom: 'bg-amber-700/15' },
  emerald: { top: 'bg-emerald-500/15', bottom: 'bg-amber-700/15' },
  rose: { top: 'bg-error/15', bottom: 'bg-rose-800/15' },
  indigo: { top: 'bg-indigo-500/15', bottom: 'bg-indigo-700/15' },
};

const SLIDE_META: Record<SlideId, SlideMeta> = {
  intro: { lively: true, backdrop: 'golden-rays' },
  'chapter-taste': { chapter: 'taste', backdrop: 'hop-malt' },
  'act-taste': { chapter: 'taste', lively: true },
  'top-five': { chapter: 'taste', lively: true, backdrop: 'golden-rays' },
  'lowest-rated': { chapter: 'taste', tone: 'rose' },
  'tasting-profile': { chapter: 'taste', backdrop: 'hop-malt' },
  'soul-colour': { chapter: 'taste', backdrop: 'hop-malt' },
  'beer-age': { chapter: 'taste', backdrop: 'hop-malt' },
  'chapter-journey': { chapter: 'journey', tone: 'emerald', backdrop: 'advent-doors' },
  'advent-streak': { chapter: 'journey', tone: 'emerald', backdrop: 'advent-doors' },
  'daily-pace': { chapter: 'journey', tone: 'emerald' },
  'earliest-beer': { chapter: 'journey', backdrop: 'dawn-arc' },
  punctuality: { chapter: 'journey' },
  'chapter-group': { chapter: 'group', tone: 'indigo' },
  generosity: { chapter: 'group' },
  'beer-buddy': { chapter: 'group', tone: 'indigo' },
  'most-divisive': { chapter: 'group', tone: 'indigo', backdrop: 'divisive-split' },
  'community-least': { chapter: 'group', tone: 'rose' },
  'community-favorite': {
    chapter: 'group',
    lively: true,
    backdrop: 'golden-rays',
    glowTop: 'bg-amber-400/25',
    confetti: true,
  },
  summary: { chapter: 'summary', lively: true, confetti: true },
};

const props = defineProps<{
  stats: WrappedStats;
  userName?: string;
  verdictText: string;
  shareFeedback: string;
  isSharing?: boolean;
  initialSlide?: string;
}>();

const emit = defineEmits<{
  share: [];
  'copy-text': [];
  confetti: [];
  'slide-change': [slideId: SlideId];
}>();

const storyCardRef = ref<HTMLElement | null>(null);
const currentSlide = ref(0);
const slideDirection = ref<'next' | 'prev'>('next');

function clearCardHeight() {
  const card = storyCardRef.value;
  if (!card) return;
  card.style.transition = '';
  card.style.height = '';
}

function handleBeforeLeave() {
  if (prefersReducedMotion()) return;
  const card = storyCardRef.value;
  if (!card) return;
  const height = card.getBoundingClientRect().height;
  if (height <= 0) return;
  card.style.transition = 'none';
  card.style.height = `${height}px`;
}

function handleEnter() {
  if (prefersReducedMotion()) {
    clearCardHeight();
    return;
  }
  const card = storyCardRef.value;
  if (!card) return;
  const prevHeight = card.getBoundingClientRect().height;
  card.style.transition = 'none';
  card.style.height = 'auto';
  const nextHeight = card.getBoundingClientRect().height;

  if (prevHeight <= 0 || Math.abs(nextHeight - prevHeight) < 1) {
    clearCardHeight();
    return;
  }

  card.style.height = `${prevHeight}px`;
  void card.offsetHeight;
  card.style.transition = '';
  card.style.height = `${nextHeight}px`;
}

function handleCardTransitionEnd(event: TransitionEvent) {
  if (event.target === storyCardRef.value && event.propertyName === 'height') {
    clearCardHeight();
  }
}

const firstName = computed(() => props.userName?.split(' ')[0] || 'Proever');
const storyCopy = computed(() => buildWrappedStoryCopy(props.stats, firstName.value));

const visibleSlides = computed<SlideId[]>(() => {
  const s = props.stats;
  const list: SlideId[] = ['intro'];

  // Hoofdstuk 1: Jouw Smaak
  const tasteSlides: SlideId[] = [];
  if (s.hasReviews) tasteSlides.push('act-taste');
  if (s.topFive.length > 0) tasteSlides.push('top-five');
  if (s.lowestRated) tasteSlides.push('lowest-rated');
  if (s.tastingProfile.topTags.length > 0) tasteSlides.push('tasting-profile');
  if (s.soulColour) tasteSlides.push('soul-colour');
  if (s.beerAge) tasteSlides.push('beer-age');
  if (tasteSlides.length > 0) {
    list.push('chapter-taste', ...tasteSlides);
  }

  // Hoofdstuk 2: Jouw Reis
  const journeySlides: SlideId[] = [];
  if (s.hasReviews) journeySlides.push('advent-streak');
  if (s.dailyPace) journeySlides.push('daily-pace');
  if (s.earliestBeer) journeySlides.push('earliest-beer');
  if (s.punctuality.classification !== 'insufficient_data') journeySlides.push('punctuality');
  if (journeySlides.length > 0) {
    list.push('chapter-journey', ...journeySlides);
  }

  // Hoofdstuk 3: Jij & De Groep
  const groupSlides: SlideId[] = [];
  if (s.generosity.classification !== 'no_data') groupSlides.push('generosity');
  if (s.beerBuddy) groupSlides.push('beer-buddy');
  if (s.mostDivisive) groupSlides.push('most-divisive');
  if (s.communityLeastFavorite) groupSlides.push('community-least');
  if (s.communityFavorite) groupSlides.push('community-favorite');
  if (groupSlides.length > 0) {
    list.push('chapter-group', ...groupSlides);
  }

  list.push('summary');
  return list;
});

watch(
  () => visibleSlides.value,
  (slides) => {
    if (currentSlide.value >= slides.length) {
      currentSlide.value = Math.max(0, slides.length - 1);
    }
  },
);

watch(
  () => props.initialSlide,
  (target) => {
    if (!target) return;
    const idx = visibleSlides.value.indexOf(target as SlideId);
    if (idx !== -1 && idx !== currentSlide.value) {
      currentSlide.value = idx;
    }
  },
  { immediate: true },
);

const activeSlide = computed<SlideId>(() => visibleSlides.value[currentSlide.value] ?? 'intro');
const slideMeta = computed(() => SLIDE_META[activeSlide.value]);
const activeChapter = computed(() =>
  slideMeta.value.chapter ? CHAPTER_META.value[slideMeta.value.chapter] : null,
);

const chapterOpener = computed(() => {
  if (activeSlide.value === 'chapter-taste') {
    return {
      pose: 'tasting' as const,
      glowClass: 'bg-amber-400/20',
      kickerClass: 'text-amber-300',
      headlineClass: 'text-2xl sm:text-4xl',
      subClass: 'font-bold text-amber-300',
      kicker: storyCopy.value.tasteChapter.kicker,
      headline: storyCopy.value.tasteChapter.headline,
      subText: storyCopy.value.tasteChapter.teaser,
    };
  }
  if (activeSlide.value === 'chapter-journey') {
    return {
      pose: 'advent-box' as const,
      glowClass: 'bg-emerald-400/20',
      kickerClass: 'text-emerald-300',
      headlineClass: 'text-2xl sm:text-4xl',
      subClass: 'font-bold text-amber-300',
      kicker: storyCopy.value.journeyOpener.kicker,
      headline: storyCopy.value.journeyOpener.headline,
      subText: storyCopy.value.journeyOpener.teaser,
    };
  }
  if (activeSlide.value === 'chapter-group') {
    return {
      pose: null,
      glowClass: 'bg-indigo-400/20',
      kickerClass: 'text-indigo-300',
      headlineClass: 'text-3xl sm:text-4xl',
      subClass: 'text-base-content/80 leading-relaxed',
      kicker: storyCopy.value.groupOpener.kicker,
      headline: storyCopy.value.groupOpener.headline,
      subText: storyCopy.value.groupOpener.body,
    };
  }
  return null;
});

const ambientGlow = computed(() => {
  const glow = TONE_GLOW[slideMeta.value.tone ?? 'amber'];
  return slideMeta.value.glowTop ? { ...glow, top: slideMeta.value.glowTop } : glow;
});

const soulColourGlowStyle = computed(() => {
  if (activeSlide.value !== 'soul-colour' || !props.stats.soulColour) {
    return undefined;
  }
  return {
    backgroundColor: props.stats.soulColour.hex,
    opacity: 0.24,
  };
});

const spotlightBeer = computed(() => {
  switch (activeSlide.value) {
    case 'lowest-rated':
      return props.stats.lowestRated?.beer ?? null;
    case 'most-divisive':
      return props.stats.mostDivisive?.beer ?? null;
    case 'community-least':
      return props.stats.communityLeastFavorite?.beer ?? null;
    case 'community-favorite':
      return props.stats.communityFavorite?.beer ?? null;
    default:
      return null;
  }
});

const pourFillPercent = computed<number | null>(() => {
  if (activeSlide.value === 'act-taste') return Math.round(props.stats.averageScore * 10);
  if (activeSlide.value === 'community-favorite') return 86;
  return null;
});

function goToSlide(index: number) {
  if (index < 0 || index >= visibleSlides.value.length) return;
  slideDirection.value = index >= currentSlide.value ? 'next' : 'prev';
  currentSlide.value = index;
  const targetSlide = visibleSlides.value[index];
  if (targetSlide) {
    emit('slide-change', targetSlide);
    if (SLIDE_META[targetSlide].confetti) {
      emit('confetti');
    }
  }
}

function nextSlide() {
  if (currentSlide.value < visibleSlides.value.length - 1) {
    goToSlide(currentSlide.value + 1);
  }
}

function prevSlide() {
  if (currentSlide.value > 0) {
    goToSlide(currentSlide.value - 1);
  }
}

// Touch swipe handling
let touchStartX = 0;
let touchStartY = 0;

function handleTouchStart(event: TouchEvent) {
  const touch = event.changedTouches[0];
  if (!touch) return;
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
}

function handleTouchEnd(event: TouchEvent) {
  const touch = event.changedTouches[0];
  if (!touch) return;
  const dx = touch.clientX - touchStartX;
  const dy = touch.clientY - touchStartY;

  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
    if (dx < 0) {
      nextSlide();
    } else {
      prevSlide();
    }
  }
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('button, a, input, textarea, select, [role="button"]'));
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') {
    nextSlide();
  } else if (e.key === 'ArrowLeft') {
    prevSlide();
  } else if (e.key === ' ' && !isInteractiveTarget(e.target)) {
    e.preventDefault();
    nextSlide();
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});

defineExpose({ goToSlide, nextSlide, prevSlide, visibleSlides, currentSlide });
</script>

<style scoped>
.story-card {
  transition: height 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.slide-next-enter-active,
.slide-next-leave-active,
.slide-prev-enter-active,
.slide-prev-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.22s ease;
}

.slide-next-enter-from {
  opacity: 0;
  transform: translateX(16px);
}

.slide-next-leave-to {
  opacity: 0;
  transform: translateX(-16px);
}

.slide-prev-enter-from {
  opacity: 0;
  transform: translateX(-16px);
}

.slide-prev-leave-to {
  opacity: 0;
  transform: translateX(16px);
}

@keyframes story-rise {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

:deep(.story-step-1) {
  animation: story-rise 0.32s ease-out both;
}

:deep(.story-step-2) {
  animation: story-rise 0.36s ease-out 0.1s both;
}

:deep(.story-step-3) {
  animation: story-rise 0.36s ease-out 0.2s both;
}

@keyframes bar-grow {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

:deep(.story-bar-fill) {
  transform-origin: left center;
  animation: bar-grow 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.18s both;
}

@keyframes pin-pop {
  from {
    opacity: 0;
    scale: 0.35;
  }
  to {
    opacity: 1;
    scale: 1;
  }
}

:deep(.story-pin-pop) {
  animation: pin-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) 0.25s both;
}

.dawn-arc-glow {
  background: radial-gradient(
    ellipse 70% 60% at 50% 100%,
    rgba(251, 191, 36, 0.28) 0%,
    rgba(245, 158, 11, 0.12) 45%,
    transparent 75%
  );
  animation: dawn-rise 1.2s ease-out both;
}

@keyframes dawn-rise {
  from {
    opacity: 0;
    transform: translateY(40px) scale(0.92);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

:deep(.foil-shimmer::after) {
  content: '';
  position: absolute;
  inset: -40% -80%;
  background: linear-gradient(
    115deg,
    transparent 42%,
    rgba(254, 243, 199, 0.16) 50%,
    transparent 58%
  );
  transform: translateX(-100%);
  animation: foil-sweep 6s ease-in-out 1.2s infinite;
  pointer-events: none;
}

@keyframes foil-sweep {
  0%,
  72% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .story-card,
  .slide-next-enter-active,
  .slide-next-leave-active,
  .slide-prev-enter-active,
  .slide-prev-leave-active {
    transition: none;
  }

  :deep(.story-step-1),
  :deep(.story-step-2),
  :deep(.story-step-3),
  :deep(.story-bar-fill),
  :deep(.story-pin-pop),
  .dawn-arc-glow {
    animation: none;
  }

  :deep(.foil-shimmer::after) {
    animation: none;
    display: none;
  }
}
</style>
