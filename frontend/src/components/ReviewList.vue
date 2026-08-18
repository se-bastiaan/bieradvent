<template>
  <!-- DaisyUI Card Component for Reviews -->
  <div class="card bg-base-200 shadow-xl border border-base-content/10">
    <div class="card-body p-5 sm:p-8 space-y-4">
      <div
        class="card-title text-base sm:text-lg flex items-center justify-between border-b border-base-content/10 pb-3"
      >
        <div class="flex items-center gap-2">
          <ChatBubbleLeftRightIcon class="w-5 h-5 text-warning" />
          <span class="text-base-content font-black"> Proefnotities ({{ reviews.length }}) </span>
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
              class="w-10 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 text-neutral-950 font-black text-sm shadow-md flex items-center justify-center"
            >
              {{ rev.userName ? rev.userName.charAt(0).toUpperCase() : 'P' }}
            </div>
          </div>

          <!-- DaisyUI Chat Header -->
          <div
            class="chat-header text-xs text-base-content/80 font-bold mb-1 flex items-center gap-2"
          >
            <span>{{ rev.userName || 'Bierliefhebber' }}</span>
            <span
              v-if="rev.user === currentUserId"
              class="badge badge-warning badge-xs font-black text-neutral-950"
            >
              Jij
            </span>
            <time class="text-[10px] text-base-content/50 font-normal">
              {{ formatDate(rev.created) }}
            </time>
            <span v-if="wasUpdated(rev)" class="badge badge-ghost badge-xs text-[9px]">
              bewerkt
            </span>
          </div>

          <!-- DaisyUI Chat Bubble -->
          <div
            class="chat-bubble shadow-md text-xs sm:text-sm font-medium"
            :class="
              rev.user === currentUserId
                ? 'chat-bubble-warning text-neutral-950 font-semibold'
                : 'bg-base-100 text-base-content border border-base-content/10'
            "
          >
            <!-- Score & Tags Header inside bubble -->
            <div
              class="flex items-center justify-between gap-3 mb-1.5 pb-1 border-b border-current/15"
            >
              <span
                class="badge badge-neutral badge-xs font-black text-[10px] text-warning bg-neutral-950/80"
              >
                ⭐ {{ Number(rev.score).toFixed(1) }} / 10
              </span>
              <div v-if="rev.taste_aroma" class="flex flex-wrap gap-1">
                <span
                  v-for="tag in rev.taste_aroma.split(',')"
                  :key="tag"
                  class="badge badge-xs text-[9px] font-bold"
                  :class="
                    rev.user === currentUserId
                      ? 'badge-neutral bg-neutral-950/40 text-neutral-950'
                      : 'badge-ghost text-warning'
                  "
                >
                  {{ tag.trim() }}
                </span>
              </div>
            </div>

            <!-- Comment text -->
            <p v-if="rev.comment" class="leading-relaxed italic">"{{ rev.comment }}"</p>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-8 text-base-content/60">
        <p class="text-sm font-bold">Nog geen proefnotities geschreven.</p>
        <p class="text-xs mt-1">Wees de eerste proever met een mening!</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Review } from '@/services/types';
import { ChatBubbleLeftRightIcon } from '@heroicons/vue/24/outline';

defineProps<{
  reviews: Review[];
  currentUserId?: string;
}>();

function formatDate(dateStr?: string): string {
  if (!dateStr) return 'Onlangs';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('nl-NL', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

function wasUpdated(review: Review): boolean {
  if (!review.created || !review.updated) return false;

  return new Date(review.updated).getTime() - new Date(review.created).getTime() > 1000;
}
</script>
