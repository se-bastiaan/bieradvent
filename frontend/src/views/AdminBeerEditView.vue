<template>
  <div class="mx-auto space-y-8 pb-16">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <router-link
        to="/admin"
        class="btn btn-sm btn-ghost gap-1.5 border border-amber-500/30 text-stone-200 hover:text-warning font-bold rounded-xl"
      >
        <ArrowLeftIcon class="w-4 h-4" />
        Terug naar Admin Overzicht
      </router-link>

      <div class="flex items-center gap-2">
        <router-link
          v-if="day"
          :to="`/bier/${day}`"
          class="btn btn-sm btn-outline border-warning/40 text-warning hover:bg-warning hover:text-neutral-950 font-bold rounded-xl"
          target="_blank"
        >
          <EyeIcon class="w-4 h-4 mr-1" />
          Bekijk Live Pagina
        </router-link>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-20">
      <span class="loading loading-spinner loading-lg text-warning"></span>
      <p class="text-sm sm:text-sm text-stone-300 mt-2 font-bold">Biergegevens inladen...</p>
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
          Bewerken: {{ formData.name || 'Bier Bewerken' }}
        </h1>
      </div>

      <!-- Section 1: Basis Informatie -->
      <div class="space-y-4">
        <h2
          class="text-sm font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5"
        >
          <SparklesIcon class="w-4 h-4 text-warning" />
          1. Kalender & Basisgegevens
        </h2>

        <div class="grid grid-cols-1 sm:grid-cols-2">
          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1">
              Ontgrendeldatum *
            </label>
            <input
              v-model="formData.unlock_date"
              type="date"
              required
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </fieldset>

          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1"
              >Brouwerij *
            </label>
            <input
              v-model="formData.brewery"
              type="text"
              required
              placeholder="Bijv. Brouwerij De Molen"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </fieldset>
          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1"
              >Biernaam *
            </label>
            <input
              v-model="formData.name"
              type="text"
              required
              placeholder="Bijv. Winter Warmte Tripel"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </fieldset>

          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1"
              >Bierstijl *
            </label>
            <input
              v-model="formData.style"
              type="text"
              required
              placeholder="Bijv. Kruidige Tripel, Imperial Stout..."
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </fieldset>
        </div>
      </div>

      <!-- Section 2: Specificaties -->
      <div class="space-y-4 pt-4 border-t border-amber-500/15">
        <h2
          class="text-sm font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5"
        >
          <AdjustmentsHorizontalIcon class="w-4 h-4 text-warning" />
          2. Bierspecificaties & Smaakprofiel
        </h2>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1"
              >ABV (%)
            </label>
            <input
              v-model.number="formData.abv"
              type="number"
              step="0.1"
              required
              class="input input-sm input-bordered bg-base-100 font-bold rounded-xl"
            />
          </fieldset>

          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1">IBU </label>
            <input
              v-model.number="formData.ibu"
              type="number"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </fieldset>

          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1">EBC </label>
            <input
              v-model.number="formData.ebc"
              type="number"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </fieldset>

          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1"
              >Schenktemp.
            </label>
            <input
              v-model="formData.serving_temp"
              type="text"
              placeholder="8 - 10 °C"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </fieldset>

          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1"
              >Korte Smaaknotities
            </label>
            <input
              v-model="formData.tasting_notes"
              type="text"
              placeholder="Bijv. Rijpe banaan, sinaasappelschil, steranijs en honing"
              class="input input-sm input-bordered bg-base-100 text-stone-100 rounded-xl"
            />
          </fieldset>
          <fieldset class="fieldset">
            <label class="label label-text text-sm font-semibold text-stone-200 pb-1"
              >Afbeelding
            </label>
            <input
              type="file"
              class="file-input file-input-sm input-bordered bg-base-100 font-mono text-xs text-stone-100 rounded-xl"
              @change="handleFileSelect"
            />
            <img v-if="imagePreview" width="200" :src="imagePreview" />
          </fieldset>
        </div>
      </div>

      <!-- Section 3: TipTap WYSIWYG Editor -->
      <div class="space-y-3 pt-4 border-t border-amber-500/15">
        <div class="flex items-center justify-between">
          <h2
            class="text-sm font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5"
          >
            <PencilSquareIcon class="w-4 h-4 text-warning" />
            3. Bierverhaal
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
        <router-link to="/admin" class="btn btn-ghost btn-sm text-stone-300 font-bold">
          Annuleren
        </router-link>

        <button
          type="submit"
          :disabled="saving"
          class="btn btn-primary rounded-2xl px-8 font-black text-neutral-950 shadow-lg shadow-warning/25"
        >
          <span v-if="saving" class="loading loading-spinner loading-xs"></span>
          <CheckCircleIcon v-else class="w-5 h-5 mr-1.5" />
          Wijzigingen Opslaan
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onBeforeUnmount, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useBeersStore } from '@/stores/beers';
import WysiwygEditor from '@/components/WysiwygEditor.vue';
import {
  ArrowLeftIcon,
  EyeIcon,
  SparklesIcon,
  AdjustmentsHorizontalIcon,
  PencilSquareIcon,
  CheckCircleIcon,
} from '@heroicons/vue/24/outline';
import { getBeerImageUrl } from '@/services/pocketbase.ts';

const route = useRoute();
const beersStore = useBeersStore();

const beerId = route.params.id as string;

const day = computed(() => {
  const idx = beersStore.beers.findIndex((b) => b.id === beerId);
  return idx !== -1 ? idx + 1 : null;
});

const selectedImagePreview = ref<string | null>(null);

const imagePreview = computed(() => {
  if (selectedImagePreview.value) {
    return selectedImagePreview.value;
  }

  const beer = beersStore.beers.find((b) => b.id === beerId);
  return beer ? getBeerImageUrl(beer, '0x600') : undefined;
});

const loading = ref<boolean>(true);
const saving = ref<boolean>(false);
const successMessage = ref<string | null>(null);
const errorMessage = ref<string | null>(null);

const formData = reactive({
  id: '',
  unlock_date: '',
  name: '',
  brewery: '',
  style: '',
  abv: 7.0,
  ibu: 30,
  ebc: 20,
  serving_temp: '8 - 10 °C',
  tasting_notes: '',
  image: null as File | null,
  image_url: null as string | null,
  description: '',
});

onMounted(async () => {
  loading.value = true;
  try {
    const b = await beersStore.getBeerById(beerId);
    if (b) {
      Object.assign(formData, {
        id: b.id,
        unlock_date: b.unlock_date
          ? Temporal.Instant.from(b.unlock_date)
              .toZonedDateTimeISO('Europe/Amsterdam')
              .toString({ timeZoneName: 'never' })
              .substring(0, 10)
          : '',
        name: b.name,
        brewery: b.brewery,
        style: b.style,
        abv: b.abv,
        ibu: b.ibu || 0,
        ebc: b.ebc || 0,
        serving_temp: b.serving_temp || '',
        tasting_notes: b.tasting_notes || '',
        image_url: b.image || null,
        description: b.description || '',
      });
    }
  } finally {
    loading.value = false;
  }
});

function handleFileSelect(e: Event) {
  const input = e.target as HTMLInputElement;
  const filesAsArray = Array.from(input?.files || []);
  if (filesAsArray.length > 0) {
    if (selectedImagePreview.value) {
      URL.revokeObjectURL(selectedImagePreview.value);
    }
    formData.image = filesAsArray[0];
    selectedImagePreview.value = URL.createObjectURL(filesAsArray[0]);
  }
}

onBeforeUnmount(() => {
  if (selectedImagePreview.value) {
    URL.revokeObjectURL(selectedImagePreview.value);
  }
});

async function handleSave() {
  saving.value = true;
  successMessage.value = null;
  errorMessage.value = null;

  try {
    const updatePayload: Record<string, unknown> = {
      unlock_date: Temporal.PlainDate.from(formData.unlock_date)
        .toPlainDateTime('00:00')
        .toZonedDateTime('Europe/Amsterdam')
        .toString({ timeZoneName: 'never' }),
      name: formData.name,
      brewery: formData.brewery,
      style: formData.style,
      abv: formData.abv,
      ibu: formData.ibu,
      ebc: formData.ebc,
      serving_temp: formData.serving_temp,
      tasting_notes: formData.tasting_notes,
      description: formData.description,
    };

    if (formData.image instanceof File) {
      updatePayload.image = formData.image;
    }

    await beersStore.updateBeer(beerId, updatePayload);

    successMessage.value = `Bier ("${formData.name}") is succesvol opgeslagen!`;
    setTimeout(() => {
      successMessage.value = null;
    }, 4000);
  } catch (err: unknown) {
    errorMessage.value = (err as Error)?.message || 'Fout bij opslaan van de gegevens.';
  } finally {
    saving.value = false;
  }
}
</script>
