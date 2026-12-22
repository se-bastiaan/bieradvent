<template>
  <div
    class="card glass-panel border border-warning/30 shadow-2xl p-6 sm:p-10 text-center space-y-6"
  >
    <div class="mx-auto">
      <div
        class="bg-gradient-to-br from-amber-500 to-amber-800 text-neutral-950 rounded-3xl w-24 h-24 shadow-xl flex items-center justify-center mx-auto select-none"
        data-testid="locked-mascot"
        @click="handleMascotTap"
      >
        <BrandMascot pose="advent-box" class="w-20 h-20" />
      </div>
    </div>

    <div class="space-y-2 max-w-lg mx-auto">
      <span
        class="badge badge-warning badge-outline font-black uppercase tracking-wider text-xs px-3 py-1"
      >
        {{ t('wrapped.locked.badge') }}
      </span>
      <h1 class="text-2xl sm:text-4xl font-black text-white">
        {{ brandConfig.shortName }} Wrapped {{ year }}
      </h1>
      <p class="text-sm sm:text-base text-base-content/80 leading-relaxed">
        {{ lockExplanation }}
      </p>
    </div>

    <div
      class="bg-base-200/80 rounded-2xl p-4 sm:p-5 max-w-sm w-full mx-auto border border-base-content/10 space-y-4 text-left"
    >
      <div class="space-y-1.5">
        <div class="flex items-center justify-between text-xs font-bold">
          <span class="text-base-content/80">{{ t('wrapped.locked.doorsOpened') }}</span>
          <span class="text-primary">{{ unlockedCount }} / {{ totalBeers }}</span>
        </div>
        <progress
          class="progress progress-warning w-full"
          :value="unlockedCount"
          :max="Math.max(1, totalBeers)"
        ></progress>
      </div>

      <div class="space-y-1.5">
        <div class="flex items-center justify-between text-xs font-bold">
          <span class="text-base-content/80">{{ t('wrapped.locked.beersRated') }}</span>
          <span
            :class="
              reviewedCount >= totalBeers && totalBeers > 0 ? 'text-success' : 'text-amber-300'
            "
          >
            {{ reviewedCount }} / {{ totalBeers }}
          </span>
        </div>
        <progress
          class="progress w-full"
          :class="
            reviewedCount >= totalBeers && totalBeers > 0 ? 'progress-success' : 'progress-warning'
          "
          :value="reviewedCount"
          :max="Math.max(1, totalBeers)"
        ></progress>
      </div>
    </div>

    <div class="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
      <router-link
        to="/"
        class="btn btn-primary btn-sm sm:btn-md font-black text-neutral-950 rounded-xl px-6"
      >
        <ArrowLeftIcon class="w-4 h-4 mr-1" />
        {{ allDoorsUnlocked ? t('wrapped.locked.ctaRateLast') : t('wrapped.locked.ctaBack') }}
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { ArrowLeftIcon } from '@heroicons/vue/24/outline';
import BrandMascot from '@/components/BrandMascot.vue';
import { brandConfig } from '@/services/brand';

const { t } = useI18n();

const props = defineProps<{
  year: number;
  unlockedCount: number;
  reviewedCount: number;
  totalBeers: number;
}>();

const emit = defineEmits<{
  'secret-unlock': [];
}>();

let tapCount = 0;
let tapResetTimer: ReturnType<typeof setTimeout> | null = null;

function handleMascotTap() {
  tapCount++;
  if (tapResetTimer) clearTimeout(tapResetTimer);
  if (tapCount >= 5) {
    tapCount = 0;
    emit('secret-unlock');
    return;
  }
  tapResetTimer = setTimeout(() => {
    tapCount = 0;
  }, 3000);
}

onUnmounted(() => {
  if (tapResetTimer) clearTimeout(tapResetTimer);
});

const allDoorsUnlocked = computed(
  () => props.totalBeers > 0 && props.unlockedCount >= props.totalBeers,
);

const remainingReviews = computed(() => Math.max(0, props.totalBeers - props.reviewedCount));

const lockExplanation = computed(() => {
  if (allDoorsUnlocked.value && remainingReviews.value > 0) {
    const beerWord =
      remainingReviews.value === 1
        ? t('wrapped.locked.beerSingular')
        : t('wrapped.locked.beerPlural');
    return t('wrapped.locked.explainRemaining', { count: remainingReviews.value, beerWord });
  }
  return t('wrapped.locked.explainDefault');
});
</script>
