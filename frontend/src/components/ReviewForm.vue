<template>
  <!-- DaisyUI Card Component for Review Form -->
  <div id="review-form-anchor" class="card bg-base-200 shadow-xl border border-base-content/10">
    <div class="card-body p-6 sm:p-8 space-y-6">
      <div
        class="card-title flex items-center justify-between border-b border-base-content/10 pb-4"
      >
        <div>
          <div class="flex items-center gap-2">
            <PencilSquareIcon class="w-5 h-5 text-warning" />
            <h3 class="text-base sm:text-lg font-black text-base-content">
              {{ isEditing ? t('reviews.editTitle') : t('reviews.newTitle') }}
            </h3>
          </div>
          <p class="text-xs text-base-content/60 font-normal mt-0.5">
            {{ t('reviews.subtitle', { day: beerDay }) }}
          </p>
        </div>

        <span v-if="isEditing" class="badge badge-warning badge-sm font-black text-neutral-950">
          {{ t('reviews.ratedBadge') }}
        </span>
      </div>

      <!-- If not logged in: DaisyUI Alert -->
      <div
        v-if="!authStore.isAuthenticated"
        class="alert bg-base-100 border border-base-content/10 shadow flex flex-col sm:flex-row items-center justify-between gap-4 p-6"
      >
        <div class="flex items-center gap-3">
          <UserCircleIcon class="w-10 h-10 text-warning flex-shrink-0" />
          <div>
            <h4 class="font-bold text-sm text-base-content">{{ t('reviews.loginTitle') }}</h4>
            <p class="text-xs text-base-content/70">
              {{ t('reviews.loginBody') }}
            </p>
          </div>
        </div>
        <router-link
          :to="{ path: '/login', query: { redirect: route.fullPath } }"
          class="btn btn-primary btn-sm text-neutral-950 font-black rounded-xl px-6"
        >
          {{ t('nav.login') }}
        </router-link>
      </div>

      <!-- Review Form -->
      <form v-else class="space-y-6" @submit.prevent="handleSubmit">
        <!-- 1. Score Selector (DaisyUI component) -->
        <div class="form-control">
          <label for="beer-score-slider" class="label">
            <span class="label-text font-black text-xs uppercase tracking-wider text-primary mb-4">
              {{ t('reviews.step1') }}
            </span>
          </label>
          <RatingSelector v-model="formScore" />
        </div>

        <!-- 2. Tasting Aroma Tags (DaisyUI badges / buttons) -->
        <div class="form-control">
          <label class="label">
            <span class="label-text font-black text-xs uppercase tracking-wider text-primary mb-4">
              {{ t('reviews.step2') }}
            </span>
          </label>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="tag in availableTags"
              :key="tag"
              type="button"
              :aria-pressed="selectedTags.includes(tag)"
              class="btn btn-sm rounded-xl transition-all"
              :class="
                selectedTags.includes(tag)
                  ? 'btn-warning font-black text-neutral-950 shadow'
                  : 'btn-outline btn-ghost border-base-content/20 text-base-content hover:border-warning'
              "
              @click="toggleTag(tag)"
            >
              {{ tag }}
            </button>
          </div>
        </div>

        <!-- 3. Review Comment / Proefnotities -->
        <div class="form-control">
          <label for="review-comment" class="label">
            <span class="label-text font-black text-xs uppercase tracking-wider text-primary mb-4">
              {{ t('reviews.step3') }}
            </span>
          </label>
          <!-- DaisyUI Textarea -->
          <textarea
            id="review-comment"
            v-model="formComment"
            rows="3"
            :placeholder="t('reviews.commentPlaceholder')"
            class="textarea textarea-bordered bg-base-100 text-xs sm:text-sm rounded-2xl w-full focus:border-warning"
          ></textarea>
        </div>

        <!-- DaisyUI Alert for Error -->
        <div v-if="errorMessage" class="alert alert-error text-xs rounded-xl py-2">
          <span>{{ errorMessage }}</span>
        </div>

        <!-- Submit Action -->
        <div class="card-actions justify-between items-center pt-2">
          <button
            type="submit"
            :disabled="reviewsStore.submitting"
            class="btn btn-primary rounded-xl px-8 font-black text-neutral-950 shadow-lg shadow-warning/25"
          >
            <span v-if="reviewsStore.submitting" class="loading loading-spinner loading-xs"></span>
            <CheckCircleIcon v-else class="w-4 h-4 mr-1.5" />
            {{ isEditing ? t('reviews.updateButton') : t('reviews.submitButton') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useReviewsStore } from '@/stores/reviews';
import { useToast } from '@/composables/useToast';
import { useWrappedAvailability } from '@/composables/useWrappedAvailability';
import { brandConfig } from '@/services/brand';
import { triggerConfetti } from '@/services/motion';
import RatingSelector from './RatingSelector.vue';
import { PencilSquareIcon, UserCircleIcon, CheckCircleIcon } from '@heroicons/vue/24/outline';

const props = defineProps<{
  beerId: string;
  beerDay: number;
}>();

const emit = defineEmits<{
  (e: 'submitted', payload: { isFirstReview: boolean }): void;
}>();

const { t } = useI18n();
const route = useRoute();
const authStore = useAuthStore();
const reviewsStore = useReviewsStore();
const { showToast } = useToast();
const { hasCompletedAllReviews } = useWrappedAvailability();

const TAG_KEYS = [
  'citrus',
  'tropical',
  'darkFruit',
  'redFruit',
  'pine',
  'bread',
  'caramel',
  'chocolate',
  'coffee',
  'wood',
  'ripeFruit',
  'spicy',
  'sour',
  'smoked',
  'salty',
  'floral',
  'crisp',
  'warming',
  'creamy',
  'dry',
  'bitter',
  'sweet',
  'balanced',
  'watery',
] as const;

const availableTags = computed(() => TAG_KEYS.map((key) => t(`reviews.tags.${key}`)));

const formScore = ref<number>(8.0);
const formComment = ref<string>('');
const selectedTags = ref<string[]>([]);
const errorMessage = ref<string | null>(null);

const existingReview = computed(() => reviewsStore.getUserReview(props.beerId));
const isEditing = computed(() => !!existingReview.value);

function populateForm() {
  if (existingReview.value) {
    formScore.value = Number(existingReview.value.score) || 8.0;
    formComment.value = existingReview.value.comment || '';
    selectedTags.value = existingReview.value.taste_aroma
      ? existingReview.value.taste_aroma
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [];
  } else {
    formScore.value = 8.0;
    formComment.value = '';
    selectedTags.value = [];
  }
}

onMounted(() => {
  populateForm();
});

watch(
  () => existingReview.value,
  () => {
    populateForm();
  },
);

function toggleTag(tag: string) {
  if (selectedTags.value.includes(tag)) {
    selectedTags.value = selectedTags.value.filter((t) => t !== tag);
  } else {
    selectedTags.value.push(tag);
  }
}

async function handleSubmit() {
  errorMessage.value = null;
  const wasEditing = isEditing.value;
  const res = await reviewsStore.submitReview({
    beerId: props.beerId,
    score: formScore.value,
    comment: formComment.value,
    taste_aroma: selectedTags.value.join(', '),
  });

  if (res.success) {
    const justUnlockedWrapped = brandConfig.wrapped && !wasEditing && hasCompletedAllReviews.value;
    void triggerConfetti({
      particleCount: justUnlockedWrapped ? 120 : 80,
      spread: justUnlockedWrapped ? 90 : 70,
      origin: { y: 0.6 },
      colors: ['#f59e0b', '#d97706', '#10b981', '#ffffff'],
    });
    if (justUnlockedWrapped) {
      showToast(t('reviews.wrappedUnlockedToast'), 'success', 6000);
    } else {
      showToast(wasEditing ? t('reviews.updatedToast') : t('reviews.savedToast'), 'success');
    }
    emit('submitted', { isFirstReview: !wasEditing });
  } else {
    errorMessage.value = res.error || t('reviews.submitErrorFallback');
  }
}
</script>
