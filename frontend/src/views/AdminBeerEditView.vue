<template>
  <div class="mx-auto space-y-8 pb-16">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <router-link
        to="/admin"
        class="btn btn-sm btn-ghost gap-1.5 border border-amber-500/30 text-stone-200 hover:text-warning font-bold rounded-xl"
      >
        <ArrowLeftIcon class="w-4 h-4" />
        {{ t('admin.beerEdit.backToOverview') }}
      </router-link>

      <div class="flex items-center gap-2">
        <router-link
          v-if="!isCreate && beerId"
          :to="`/bier/${beerId}`"
          class="btn btn-sm btn-outline border-warning/40 text-warning hover:bg-warning hover:text-neutral-950 font-bold rounded-xl"
          target="_blank"
        >
          <EyeIcon class="w-4 h-4 mr-1" />
          {{ t('admin.beerEdit.viewLivePage') }}
        </router-link>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-20">
      <span class="loading loading-spinner loading-lg text-warning"></span>
      <p class="text-sm sm:text-sm text-stone-300 mt-2 font-bold">
        {{ t('admin.beerEdit.loading') }}
      </p>
    </div>

    <!-- Not Found State -->
    <div
      v-else-if="notFound"
      class="card bg-base-200 p-8 sm:p-12 rounded-3xl border border-amber-500/25 text-center space-y-4"
      role="alert"
    >
      <h1 class="text-2xl font-black text-white">{{ t('admin.beerEdit.notFoundTitle') }}</h1>
      <p class="text-sm text-stone-300">{{ t('admin.beerEdit.notFoundBody') }}</p>
      <div class="pt-2">
        <router-link
          to="/admin"
          class="btn btn-primary btn-sm rounded-xl font-black text-neutral-950"
        >
          {{ t('admin.beerEdit.backToOverview') }}
        </router-link>
      </div>
    </div>

    <!-- Edit Form -->
    <form
      v-else
      class="card bg-base-200 p-6 sm:p-10 rounded-3xl border border-amber-500/25 shadow-2xl space-y-8"
      @submit.prevent="handleSave"
    >
      <div
        class="border-b border-amber-500/15 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
      >
        <h1 class="text-2xl font-black text-white">
          {{
            isCreate
              ? t('admin.beerEdit.createTitle')
              : t('admin.beerEdit.editTitle', {
                  name: formData.name || t('admin.beerEdit.editTitleFallback'),
                })
          }}
        </h1>
      </div>

      <!-- Section 1: Basis Informatie -->
      <div class="space-y-4">
        <h2
          class="font-sans text-sm font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5"
        >
          <SparklesIcon class="w-4 h-4 text-warning" />
          {{ t('admin.beerEdit.section1') }}
        </h2>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1">
              {{ t('admin.beerEdit.unlockDateLabel') }}
            </label>
            <input
              v-model="formData.unlock_date"
              type="date"
              required
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </fieldset>

          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1">{{
              t('admin.beerEdit.breweryLabel')
            }}</label>
            <input
              v-model="formData.brewery"
              type="text"
              required
              :placeholder="t('admin.beerEdit.breweryPlaceholder')"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </fieldset>
          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1">{{
              t('admin.beerEdit.nameLabel')
            }}</label>
            <input
              v-model="formData.name"
              type="text"
              required
              :placeholder="t('admin.beerEdit.namePlaceholder')"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </fieldset>

          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1">{{
              t('admin.beerEdit.styleLabel')
            }}</label>
            <input
              v-model="formData.style"
              type="text"
              required
              :placeholder="t('admin.beerEdit.stylePlaceholder')"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </fieldset>

          <fieldset class="fieldset sm:col-span-2">
            <label
              class="flex items-start justify-between gap-4 cursor-pointer rounded-2xl bg-base-100 border border-amber-500/20 p-3.5"
            >
              <div class="space-y-0.5">
                <span class="text-sm font-semibold text-stone-200 block">
                  {{ t('admin.beerEdit.secretLabel') }}
                </span>
                <span class="text-xs text-stone-400 block">
                  {{ t('admin.beerEdit.secretHelp') }}
                </span>
              </div>
              <input
                v-model="formData.secret"
                type="checkbox"
                class="toggle toggle-warning toggle-sm mt-0.5 shrink-0"
              />
            </label>
          </fieldset>
        </div>
      </div>

      <!-- Section 2: Specificaties -->
      <div class="space-y-4 pt-4 border-t border-amber-500/15">
        <h2
          class="font-sans text-sm font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5"
        >
          <AdjustmentsHorizontalIcon class="w-4 h-4 text-warning" />
          {{ t('admin.beerEdit.section2') }}
        </h2>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1">{{
              t('admin.beerEdit.abvLabel')
            }}</label>
            <input
              v-model.number="formData.abv"
              type="number"
              step="0.1"
              required
              class="input input-sm input-bordered bg-base-100 font-bold rounded-xl"
            />
          </fieldset>

          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1">{{
              t('admin.beerEdit.ibuLabel')
            }}</label>
            <input
              v-model.number="formData.ibu"
              type="number"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </fieldset>

          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1">{{
              t('admin.beerEdit.ebcLabel')
            }}</label>
            <input
              v-model.number="formData.ebc"
              type="number"
              min="0"
              max="120"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
              @blur="clampEbc"
            />
          </fieldset>

          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1">{{
              t('admin.beerEdit.servingTempLabel')
            }}</label>
            <input
              v-model="formData.serving_temp"
              type="text"
              placeholder="8 - 10 °C"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </fieldset>

          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1">{{
              t('admin.beerEdit.tastingNotesLabel')
            }}</label>
            <input
              v-model="formData.tasting_notes"
              type="text"
              :placeholder="t('admin.beerEdit.tastingNotesPlaceholder')"
              class="input input-sm input-bordered bg-base-100 text-stone-100 rounded-xl"
            />
          </fieldset>
          <fieldset class="fieldset sm:col-span-2 space-y-3">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1">{{
              t('admin.beerEdit.imageLabel')
            }}</label>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              class="file-input file-input-sm input-bordered bg-base-100 font-mono text-xs text-stone-100 rounded-xl"
              @change="handleFileSelect"
            />
            <ImageFocusPicker
              v-if="imagePreview"
              v-model="formData.image_focus"
              :src="imagePreview"
              :detecting="detectingFocus"
            />
          </fieldset>
        </div>
      </div>

      <!-- Section 3: TipTap WYSIWYG Editor -->
      <div class="space-y-3 pt-4 border-t border-amber-500/15">
        <div class="flex items-center justify-between">
          <h2
            class="font-sans text-sm font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5"
          >
            <PencilSquareIcon class="w-4 h-4 text-warning" />
            {{ t('admin.beerEdit.section3') }}
          </h2>
        </div>

        <WysiwygEditor v-model="formData.description" />
      </div>

      <!-- Alerts -->
      <div
        v-if="successMessage"
        class="alert alert-success text-sm sm:text-sm rounded-xl py-3 font-bold"
      >
        <CheckCircleIcon class="w-5 h-5" />
        <span>{{ successMessage }}</span>
      </div>

      <div
        v-if="errorMessage"
        class="alert alert-error text-sm sm:text-sm rounded-xl py-3 font-bold"
      >
        <span>{{ errorMessage }}</span>
      </div>

      <!-- Submit Footer -->
      <div class="card-actions justify-between items-center pt-4 border-t border-amber-500/15">
        <div class="flex items-center gap-2">
          <router-link to="/admin" class="btn btn-ghost btn-sm text-stone-300 font-bold">
            {{ t('common.cancel') }}
          </router-link>
          <button
            v-if="!isCreate"
            type="button"
            class="btn btn-outline btn-error btn-sm rounded-xl font-bold"
            @click="openDeleteDialog"
          >
            <TrashIcon class="w-4 h-4 mr-1" />
            {{ t('admin.beerEdit.deleteButton') }}
          </button>
        </div>

        <button
          type="submit"
          :disabled="saving || redirecting"
          class="btn btn-primary rounded-2xl px-8 font-black text-neutral-950 shadow-lg shadow-warning/25"
        >
          <span v-if="saving" class="loading loading-spinner loading-xs"></span>
          <PlusCircleIcon v-else-if="isCreate" class="w-5 h-5 mr-1.5" />
          <CheckCircleIcon v-else class="w-5 h-5 mr-1.5" />
          {{ isCreate ? t('admin.beerEdit.createSubmit') : t('admin.beerEdit.saveSubmit') }}
        </button>
      </div>
    </form>

    <ConfirmDialog
      :open="showDeleteDialog"
      :title="t('admin.deleteBeerModal.title')"
      :message="t('admin.deleteBeerModal.message', { name: formData.name })"
      :confirm-label="t('admin.deleteBeerModal.confirm')"
      :loading="deleting"
      @confirm="confirmDelete"
      @cancel="showDeleteDialog = false"
    />
  </div>
</template>

<script setup lang="ts">
import {
  ref,
  reactive,
  onMounted,
  onBeforeUnmount,
  computed,
  watch,
  defineAsyncComponent,
} from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import { useBeersStore } from '@/stores/beers';
import ImageFocusPicker from '@/components/ImageFocusPicker.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';

const WysiwygEditor = defineAsyncComponent(() => import('@/components/WysiwygEditor.vue'));
import { detectImageFocus } from '@/services/imageFocus';
import type { BeerImageFocus } from '@/types';
import {
  ArrowLeftIcon,
  EyeIcon,
  SparklesIcon,
  AdjustmentsHorizontalIcon,
  PencilSquareIcon,
  CheckCircleIcon,
  TrashIcon,
  PlusCircleIcon,
} from '@heroicons/vue/24/outline';
import { getBeerImageUrl } from '@/services/pocketbase';
import { getBeerDateKey } from '@/services/dates';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const beersStore = useBeersStore();

const beerId = computed(() => String(route.params.id || ''));
const isCreate = computed(
  () => route.name === 'admin-beer-create' || beerId.value === 'nieuw' || !beerId.value,
);

const selectedImagePreview = ref<string | null>(null);
const detectingFocus = ref<boolean>(false);
let focusDetectToken = 0;
let feedbackTimer: ReturnType<typeof setTimeout> | null = null;

const imagePreview = computed(() => {
  if (selectedImagePreview.value) {
    return selectedImagePreview.value;
  }
  if (isCreate.value) return undefined;

  const beer = beersStore.beers.find((b) => b.id === beerId.value);
  return beer ? getBeerImageUrl(beer, '0x600') : undefined;
});

const loading = ref<boolean>(true);
const notFound = ref<boolean>(false);
const saving = ref<boolean>(false);
const redirecting = ref<boolean>(false);
const deleting = ref<boolean>(false);
const showDeleteDialog = ref<boolean>(false);
const successMessage = ref<string | null>(null);
const errorMessage = ref<string | null>(null);

const ALLOWED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const formData = reactive({
  id: '',
  unlock_date: '',
  name: '',
  brewery: '',
  style: '',
  abv: 6.5,
  ibu: 25,
  ebc: 18,
  serving_temp: '6 - 8 °C',
  tasting_notes: '',
  image: null as File | null,
  image_focus: null as BeerImageFocus | null,
  secret: false,
  description: '',
});

function getNextAvailableUnlockDate(): string {
  const existingDates = new Set(
    beersStore.beers.map((b) => getBeerDateKey(b.unlock_date)).filter(Boolean),
  );

  const year = Temporal.Now.plainDateISO('Europe/Amsterdam').year;
  for (let d = 1; d <= 24; d++) {
    const dayStr = `${year}-12-${String(d).padStart(2, '0')}`;
    if (!existingDates.has(dayStr)) {
      return dayStr;
    }
  }
  return `${year}-12-25`;
}

async function loadBeerForm() {
  loading.value = true;
  notFound.value = false;
  redirecting.value = false;
  successMessage.value = null;
  errorMessage.value = null;
  if (selectedImagePreview.value) {
    URL.revokeObjectURL(selectedImagePreview.value);
    selectedImagePreview.value = null;
  }
  try {
    if (beersStore.beers.length === 0) {
      await beersStore.fetchBeers();
    }

    if (isCreate.value) {
      formData.id = '';
      formData.unlock_date = getNextAvailableUnlockDate();
      formData.name = '';
      formData.brewery = '';
      formData.style = '';
      formData.abv = 6.5;
      formData.ibu = 25;
      formData.ebc = 18;
      formData.serving_temp = '6 - 8 °C';
      formData.tasting_notes = '';
      formData.description = '';
      formData.image = null;
      formData.image_focus = null;
      formData.secret = false;
    } else {
      const b = await beersStore.getBeerById(beerId.value);
      if (b) {
        Object.assign(formData, {
          id: b.id,
          unlock_date: getBeerDateKey(b.unlock_date),
          name: b.name,
          brewery: b.brewery,
          style: b.style,
          abv: b.abv,
          ibu: b.ibu || 0,
          ebc: b.ebc || 0,
          serving_temp: b.serving_temp || '',
          tasting_notes: b.tasting_notes || '',
          image: null,
          image_focus: b.image_focus ?? null,
          secret: Boolean(b.secret),
          description: b.description || '',
        });
      } else {
        notFound.value = true;
      }
    }
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void loadBeerForm();
});

watch(beerId, () => {
  void loadBeerForm();
});

async function handleFileSelect(e: Event) {
  const input = e.target as HTMLInputElement;
  const filesAsArray = Array.from(input?.files || []);
  if (filesAsArray.length > 0) {
    const file = filesAsArray[0];
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      errorMessage.value = t('admin.beerEdit.invalidImageType');
      input.value = '';
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      errorMessage.value = t('admin.beerEdit.imageTooLarge');
      input.value = '';
      return;
    }
    errorMessage.value = null;

    if (selectedImagePreview.value) {
      URL.revokeObjectURL(selectedImagePreview.value);
    }
    formData.image = file;
    selectedImagePreview.value = URL.createObjectURL(file);

    const token = ++focusDetectToken;
    detectingFocus.value = true;
    try {
      const detected = await detectImageFocus(file);
      if (token === focusDetectToken) {
        formData.image_focus = detected;
      }
    } finally {
      if (token === focusDetectToken) {
        detectingFocus.value = false;
      }
    }
  }
}

onBeforeUnmount(() => {
  if (selectedImagePreview.value) {
    URL.revokeObjectURL(selectedImagePreview.value);
  }
  if (feedbackTimer) {
    clearTimeout(feedbackTimer);
  }
});

function openDeleteDialog() {
  showDeleteDialog.value = true;
}

async function confirmDelete() {
  if (!beerId.value || isCreate.value) return;
  deleting.value = true;
  try {
    await beersStore.deleteBeer(beerId.value);
    showDeleteDialog.value = false;
    router.push('/admin');
  } catch (err: unknown) {
    showDeleteDialog.value = false;
    errorMessage.value =
      err instanceof Error ? err.message : t('admin.deleteBeerModal.deleteError');
  } finally {
    deleting.value = false;
  }
}

function clampEbcValue(value: unknown): number {
  const num = Number(value);
  if (isNaN(num)) return 0;
  return Math.max(0, Math.min(120, Math.round(num)));
}

function clampEbc() {
  formData.ebc = clampEbcValue(formData.ebc);
}

async function handleSave() {
  if (saving.value || redirecting.value) return;
  saving.value = true;
  successMessage.value = null;
  errorMessage.value = null;

  try {
    const payload: Record<string, unknown> = {
      unlock_date: Temporal.PlainDate.from(formData.unlock_date)
        .toPlainDateTime('00:00')
        .toZonedDateTime('Europe/Amsterdam')
        .toString({ timeZoneName: 'never' }),
      name: formData.name,
      brewery: formData.brewery,
      style: formData.style,
      abv: formData.abv,
      ibu: formData.ibu,
      ebc: clampEbcValue(formData.ebc),
      serving_temp: formData.serving_temp,
      tasting_notes: formData.tasting_notes,
      description: formData.description,
      image_focus: formData.image_focus,
      secret: formData.secret,
    };

    if (formData.image instanceof File) {
      payload.image = formData.image;
    }

    if (isCreate.value) {
      await beersStore.createBeer(payload);
      redirecting.value = true;
      successMessage.value = t('admin.beerEdit.createdSuccess', { name: formData.name });
      feedbackTimer = setTimeout(() => {
        router.push('/admin');
      }, 1200);
    } else {
      await beersStore.updateBeer(beerId.value, payload);
      successMessage.value = t('admin.beerEdit.savedSuccess', { name: formData.name });
      feedbackTimer = setTimeout(() => {
        successMessage.value = null;
      }, 4000);
    }
  } catch (err: unknown) {
    errorMessage.value = err instanceof Error ? err.message : t('admin.beerEdit.saveError');
  } finally {
    saving.value = false;
  }
}
</script>
