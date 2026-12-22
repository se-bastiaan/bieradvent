<template>
  <!-- DaisyUI Card Component for Community Score -->
  <div class="card bg-base-200 shadow-xl border border-base-content/10">
    <div class="card-body p-6 sm:p-8">
      <div
        class="card-title flex items-center justify-between pb-3 border-b border-base-content/10"
      >
        <div class="flex items-center gap-2">
          <SparklesIcon class="w-5 h-5 text-warning" />
          <h3 class="text-base sm:text-lg font-black text-base-content">
            {{ t('communityScore.title') }}
          </h3>
        </div>

        <span class="badge badge-success badge-sm font-black text-neutral-950 gap-1">
          <CheckCircleIcon class="w-3.5 h-3.5" />
          {{ t('communityScore.unlocked') }}
        </span>
      </div>

      <!-- Main Score & Breakdown Grid -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pt-2">
        <!-- Big Average Score with DaisyUI Stats (Left) -->
        <div class="md:col-span-5">
          <div class="stats bg-base-100 shadow border border-base-content/10 w-full text-center">
            <div class="stat p-6 flex flex-col items-center">
              <div
                class="stat-title text-xs font-bold uppercase tracking-wider text-base-content/60"
              >
                {{ t('communityScore.averageScore') }}
              </div>
              <div class="stat-value text-warning text-4xl sm:text-5xl font-black my-1">
                {{ stats.totalReviews > 0 ? stats.averageScore.toFixed(1) : '—' }}
                <span class="text-base font-normal text-base-content/40">/ 10</span>
              </div>
              <div class="stat-desc font-bold text-xs text-base-content/80 mt-1">
                {{ t('communityScore.basedOn', { count: stats.totalReviews }) }}
              </div>
              <div class="badge badge-warning badge-outline badge-sm mt-3 font-semibold">
                {{ getSummaryVerdict(stats.averageScore, stats.totalReviews) }}
              </div>
            </div>
          </div>
        </div>

        <!-- Score Distribution with DaisyUI Progress Bars (Right) -->
        <div
          class="md:col-span-7 space-y-3 bg-base-100 p-5 rounded-2xl border border-base-content/10"
        >
          <span class="text-xs font-bold uppercase tracking-wider text-base-content/70 block mb-4">
            {{ t('communityScore.distribution') }}
          </span>
          <div
            v-for="(count, range) in stats.scoreDistribution"
            :key="range"
            class="flex items-center gap-3 text-xs"
          >
            <span class="w-16 tabular-nums font-bold text-base-content/80">
              {{ range }}
            </span>
            <!-- DaisyUI Progress Bar -->
            <progress
              class="progress progress-warning w-full h-3 bg-base-300"
              :value="stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0"
              max="100"
            ></progress>
            <span class="w-8 text-right font-black text-warning">
              {{ count }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import type { BeerStats } from '@/types';
import { SparklesIcon, CheckCircleIcon } from '@heroicons/vue/24/outline';

const { t } = useI18n();

defineProps<{
  stats: BeerStats;
}>();

function getSummaryVerdict(score: number, total: number): string {
  if (total === 0) return t('communityScore.verdicts.none');
  if (score >= 9.0) return t('communityScore.verdicts.top');
  if (score >= 8.0) return t('communityScore.verdicts.high');
  if (score >= 7.0) return t('communityScore.verdicts.good');
  if (score >= 6.0) return t('communityScore.verdicts.ok');
  if (score >= 4.5) return t('communityScore.verdicts.mixed');
  return t('communityScore.verdicts.low');
}
</script>
