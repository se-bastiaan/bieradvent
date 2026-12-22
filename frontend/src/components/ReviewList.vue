<template>
  <!-- DaisyUI Card Component for Reviews -->
  <div class="card bg-base-200 shadow-xl border border-base-content/10">
    <div class="card-body p-5 sm:p-8 space-y-4">
      <div
        class="card-title text-base sm:text-lg flex items-center justify-between border-b border-base-content/10 pb-3"
      >
        <div class="flex items-center gap-2">
          <ChatBubbleLeftRightIcon class="w-5 h-5 text-primary" />
          <h3 class="text-base sm:text-lg text-base-content font-black">
            {{ t('reviews.listTitle', { count: reviews.length }) }}
          </h3>
        </div>
      </div>

      <!-- DaisyUI Chat Components List -->
      <div v-if="reviews.length > 0" class="space-y-4 pt-2">
        <div
          v-for="rev in reviews"
          :key="rev.id"
          class="chat"
          :class="rev.user === currentUserId ? 'chat-end' : 'chat-start'"
        >
          <!-- DaisyUI Chat Image Avatar -->
          <div class="chat-image avatar placeholder">
            <div
              class="w-10 rounded-full bg-linear-to-br from-amber-500 to-amber-700 text-neutral-950 font-black text-sm shadow-md flex items-center justify-center"
            >
              {{ rev.userName ? rev.userName.charAt(0).toUpperCase() : 'B' }}
            </div>
          </div>

          <!-- DaisyUI Chat Header -->
          <div
            class="chat-header text-xs text-base-content/80 font-bold mb-1 flex items-center gap-2"
          >
            <span>{{ rev.userName || t('blindReview.anonymousTaster') }}</span>
            <span class="text-[10px] text-base-content/50 font-normal">
              {{ formatDate(rev.updated) }}

              <span v-if="wasUpdated(rev)">{{ t('reviews.edited') }}</span>
            </span>
          </div>

          <!-- DaisyUI Chat Bubble -->
          <div
            class="chat-bubble py-4 sm:text-sm font-semibold"
            :class="rev.user === currentUserId ? 'chat-bubble-primary' : 'chat-bubble-secondary'"
          >
            <!-- Score & Tags Header inside bubble -->
            <div class="flex items-center justify-between gap-3 mb-1 pb-1">
              <span class="badge text-xs">
                <StarIcon class="w-3 h-3 mr-0" /> {{ Number(rev.score).toFixed(1) }}
              </span>
            </div>

            <!-- Comment text -->
            <p v-if="rev.comment" class="leading-relaxed">{{ rev.comment }}</p>

            <div v-if="rev.taste_aroma" class="flex flex-wrap gap-0.5 mt-2">
              <span
                v-for="tag in rev.taste_aroma.split(',')"
                :key="tag"
                class="badge text-[9px] font-bold"
              >
                {{ tag.trim() }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-8 text-base-content/60">
        <p class="text-sm font-bold">{{ t('reviews.emptyTitle') }}</p>
        <p class="text-xs mt-1">{{ t('reviews.emptySubtitle') }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import type { Review } from '@/types';
import { ChatBubbleLeftRightIcon } from '@heroicons/vue/24/outline';
import { StarIcon } from '@heroicons/vue/24/solid';
import { formatDate, parseToZonedDateTime } from '@/services/dates';

const { t } = useI18n();

defineProps<{
  reviews: Review[];
  currentUserId?: string;
}>();

function wasUpdated(review: Review): boolean {
  if (!review.created || !review.updated) return false;
  const createdMs = parseToZonedDateTime(review.created)?.epochMilliseconds ?? 0;
  const updatedMs = parseToZonedDateTime(review.updated)?.epochMilliseconds ?? 0;
  return updatedMs - createdMs > 1000;
}
</script>
