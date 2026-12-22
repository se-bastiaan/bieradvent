<template>
  <!-- DaisyUI Card Component for Blind Review Prompt -->
  <div
    class="card bg-base-200 p-6 sm:p-8 rounded-3xl border-2 border-warning/40 text-center relative shadow-2xl"
  >
    <div class="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
      <div class="absolute -top-12 -left-12 w-44 h-44 bg-amber-500/15 rounded-full blur-3xl"></div>
      <div
        class="absolute -bottom-12 -right-12 w-44 h-44 bg-amber-600/15 rounded-full blur-3xl"
      ></div>
    </div>

    <div class="card-body p-0 max-w-md mx-auto relative z-10 items-center">
      <!-- Big Lock Icon with Shimmer -->
      <div
        class="w-16 h-16 rounded-3xl bg-neutral border border-amber-500/40 flex items-center justify-center mx-auto mb-3 text-amber-400 shadow-lg shadow-amber-500/20"
      >
        <LockClosedIcon class="w-8 h-8" />
      </div>

      <h3 class="card-title font-display text-xl font-black text-white text-center mb-2">
        {{ t('blindReview.title') }}
      </h3>

      <!-- Reviewer Avatar Group Preview (DaisyUI Hover/Tap Dropdown) -->
      <div v-if="reviewers.length > 0" class="mb-5 flex flex-col items-center gap-2">
        <div class="dropdown dropdown-hover dropdown-center">
          <div
            tabindex="0"
            role="button"
            class="avatar-group -space-x-3 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            :aria-label="t('blindReview.showAllReviewersAria', { count: reviewers.length })"
          >
            <div
              v-for="reviewer in visibleReviewers"
              :key="reviewer.id"
              class="avatar avatar-placeholder border-2 border-base-200"
            >
              <div
                class="w-11 h-11 rounded-full bg-linear-to-br from-amber-500 to-amber-700 text-neutral-950 font-black text-sm shadow-md"
              >
                <span>{{ getInitial(reviewer.userName) }}</span>
              </div>
            </div>

            <div
              v-if="overflowCount > 0"
              class="avatar avatar-placeholder border-2 border-base-200"
            >
              <div class="w-11 h-11 rounded-full bg-neutral text-amber-300 font-black text-xs">
                <span>+{{ overflowCount }}</span>
              </div>
            </div>
          </div>

          <div
            tabindex="0"
            class="dropdown-content z-20 mt-2 w-64 sm:w-72 rounded-2xl bg-neutral border border-amber-500/30 p-3.5 shadow-2xl text-center"
          >
            <p class="text-[10px] font-black uppercase tracking-wider text-amber-400 mb-1">
              {{ t('blindReview.alreadyRatedBy') }}
            </p>
            <p class="text-xs text-stone-200 leading-relaxed font-medium">
              {{ formattedReviewerNames }}
            </p>
          </div>
        </div>

        <p class="text-xs font-bold text-amber-300">
          {{
            reviewers.length === 1
              ? t('blindReview.ratedCountOne')
              : t('blindReview.ratedCountMany', { count: reviewers.length })
          }}
        </p>
      </div>

      <p v-else class="text-xs font-semibold text-stone-400 mb-5">
        {{ t('blindReview.noReviewsYet') }}
      </p>

      <div
        class="bg-neutral p-3.5 rounded-2xl border border-amber-500/25 text-xs text-amber-200 flex items-center gap-2.5 text-left mb-6 font-semibold shadow-inner"
      >
        <SparklesIcon class="w-5 h-5 text-warning flex-shrink-0" />
        <span>{{ t('blindReview.prompt') }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { ReviewerPreview } from '@/types';
import { LockClosedIcon, SparklesIcon } from '@heroicons/vue/24/outline';

const { t } = useI18n();
const MAX_VISIBLE_AVATARS = 10;

const props = withDefaults(
  defineProps<{
    reviewers?: ReviewerPreview[];
  }>(),
  {
    reviewers: () => [],
  },
);

const visibleReviewers = computed(() => props.reviewers.slice(0, MAX_VISIBLE_AVATARS));
const overflowCount = computed(() => Math.max(0, props.reviewers.length - MAX_VISIBLE_AVATARS));

const formattedReviewerNames = computed(() => {
  const names = props.reviewers.map(
    (r) => r.userName?.trim() || t('blindReview.anonymousTaster'),
  );
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(', ')}${t('blindReview.andSeparator')}${names[names.length - 1]}`;
});

function getInitial(name?: string): string {
  const trimmed = name?.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : 'B';
}
</script>
