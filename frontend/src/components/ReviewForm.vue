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
              {{ isEditing ? 'Beoordeling bewerken' : 'Jouw beoordeling' }}
            </h3>
          </div>
          <p class="text-xs text-base-content/60 font-normal mt-0.5">
            Geef jouw eerlijke oordeel voor het bier van dag {{ beerDay }}.
          </p>
        </div>

        <span v-if="isEditing" class="badge badge-warning badge-sm font-black text-neutral-950">
          Beoordeeld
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
            <h4 class="font-bold text-sm text-base-content">Log in om te beoordelen</h4>
            <p class="text-xs text-base-content/70">
              Om een review achter te laten en de groepsscore te ontgrendelen, log je in met je
              account.
            </p>
          </div>
        </div>
        <router-link
          :to="{ path: '/inloggen', query: { redirect: route.fullPath } }"
          class="btn btn-primary btn-sm text-neutral-950 font-black rounded-xl px-6"
        >
          Inloggen
        </router-link>
      </div>

      <!-- Review Form -->
      <form v-else class="space-y-6" @submit.prevent="handleSubmit">
        <!-- 1. Score Selector (DaisyUI component) -->
        <div class="form-control">
          <label for="beer-score-slider" class="label">
            <span
              class="label-text font-heading font-black text-xs uppercase tracking-wider text-primary mb-4"
            >
              1. Kies jouw score (1 - 10) *
            </span>
          </label>
          <RatingSelector v-model="formScore" />
        </div>

        <!-- 2. Tasting Aroma Tags (DaisyUI badges / buttons) -->
        <div class="form-control">
          <label class="label">
            <span
              class="label-text font-heading font-black text-xs uppercase tracking-wider text-primary mb-4"
            >
              2. Smaakkarakter & aroma's (optioneel)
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
            <span
              class="label-text font-heading font-black text-xs uppercase tracking-wider text-primary mb-4"
            >
              3. Jouw proefnotities & toelichting (optioneel)
            </span>
          </label>
          <!-- DaisyUI Textarea -->
          <textarea
            id="review-comment"
            v-model="formComment"
            rows="3"
            placeholder="Wat viel je op aan de geur, smaak, schuimkraag en afdronk? Wat vind je van de smaakbalans?"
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
            {{ isEditing ? 'Beoordeling aanpassen' : 'Beoordeling versturen' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useReviewsStore } from '@/stores/reviews';
import { useToast } from '@/composables/useToast';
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

const route = useRoute();
const authStore = useAuthStore();
const reviewsStore = useReviewsStore();
const { showToast } = useToast();

const availableTags = [
  '🍋 Citrus',
  '🥭 Tropisch Fruit',
  '🍇 Donker Fruit',
  '🍎 Rood Fruit',
  '🌲 Dennen & Hars',
  '🌾 Brood & Graan',
  '🍯 Karamel & Honing',
  '🍫 Chocolade & Cacao',
  '☕ Koffie & Espresso',
  '🛢️ Hout & Vanille',
  '🍌 Rijp Fruit',
  '🌿 Kruidig & Peperig',
  '🧪 Zuurtje',
  '🪵 Gerookt',
  '🧂 Ziltig',
  '🌸 Bloemig',
  '💦 Fris & Doordrinkbaar',
  '🔥 Vol & Verwarmend',
  '🥛 Zacht & Romig',
  '⚡ Strak & Droog',
  '💥 Uitgesproken Bitter',
  '🍭 Zoet & Rijk',
  '⚖️ Goed in Balans',
  '🌊 Waterig / Dun',
];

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
    void triggerConfetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#f59e0b', '#d97706', '#10b981', '#ffffff'],
    });
    showToast(
      wasEditing ? 'Beoordeling bijgewerkt!' : 'Beoordeling opgeslagen — groepsscore ontgrendeld!',
      'success',
    );
    emit('submitted', { isFirstReview: !wasEditing });
  } else {
    errorMessage.value = res.error || 'Er is een fout opgetreden bij het indienen.';
  }
}
</script>
