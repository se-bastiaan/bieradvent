<template>
  <div class="max-w-4xl mx-auto space-y-8 pb-16">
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
          v-if="formData.day"
          :to="`/bier/${formData.day}`"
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
      <p class="text-xs sm:text-sm text-stone-300 mt-2 font-bold">Biergegevens inladen...</p>
    </div>

    <!-- Edit Form -->
    <form
      v-else
      @submit.prevent="handleSave"
      class="card bg-base-200 p-6 sm:p-10 rounded-3xl border border-amber-500/25 shadow-2xl space-y-8"
    >
      <div
        class="border-b border-amber-500/15 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
      >
        <div>
          <span
            class="badge badge-warning badge-sm font-black text-neutral-950 uppercase mb-1 shadow"
          >
            Dag {{ formData.day }} Bewerken
          </span>
          <h1 class="text-2xl font-black text-white">
            {{ formData.name || 'Bier Bewerken' }}
          </h1>
        </div>
        <p class="text-xs text-stone-300 font-medium">
          Pas de gegevens, het brouwverhaal en de specificaties aan.
        </p>
      </div>

      <!-- Section 1: Basis Informatie -->
      <div class="space-y-4">
        <h2
          class="text-sm font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5"
        >
          <SparklesIcon class="w-4 h-4 text-warning" />
          1. Kalender & Basis Gegevens
        </h2>

        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-bold text-stone-200">Advent Dag (1-24) *</span>
            </label>
            <input
              v-model.number="formData.day"
              type="number"
              min="1"
              max="24"
              required
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </div>

          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-bold text-stone-200">Ontgrendeldatum *</span>
            </label>
            <input
              v-model="formData.unlock_date"
              type="date"
              required
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </div>

          <div class="sm:col-span-2 form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-bold text-stone-200">Brouwerij *</span>
            </label>
            <input
              v-model="formData.brewery"
              type="text"
              required
              placeholder="Bijv. Brouwerij De Molen"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-bold text-stone-200">Biernaam *</span>
            </label>
            <input
              v-model="formData.name"
              type="text"
              required
              placeholder="Bijv. Winter Warmte Tripel"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </div>

          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-bold text-stone-200">Bierstijl *</span>
            </label>
            <input
              v-model="formData.style"
              type="text"
              required
              placeholder="Bijv. Kruidige Tripel, Imperial Stout..."
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </div>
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

        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-bold text-stone-200">ABV (%) *</span>
            </label>
            <input
              v-model.number="formData.abv"
              type="number"
              step="0.1"
              required
              class="input input-sm input-bordered bg-base-100 text-warning font-bold rounded-xl"
            />
          </div>

          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-bold text-stone-200">IBU</span>
            </label>
            <input
              v-model.number="formData.ibu"
              type="number"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </div>

          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-bold text-stone-200">EBC</span>
            </label>
            <input
              v-model.number="formData.ebc"
              type="number"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </div>

          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-bold text-stone-200">Schenktemp.</span>
            </label>
            <input
              v-model="formData.serving_temp"
              type="text"
              placeholder="8 - 10 °C"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </div>

          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-bold text-stone-200">Glasadvies</span>
            </label>
            <input
              v-model="formData.glass_type"
              type="text"
              placeholder="Tulpglas"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </div>

          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-bold text-stone-200">Food Pairing</span>
            </label>
            <input
              v-model="formData.food_pairing"
              type="text"
              placeholder="Oude kaas"
              class="input input-sm input-bordered bg-base-100 text-stone-100 font-bold rounded-xl"
            />
          </div>
        </div>

        <div class="form-control">
          <label class="label py-1">
            <span class="label-text text-xs font-bold text-stone-200">Korte Smaaknotities</span>
          </label>
          <input
            v-model="formData.tasting_notes"
            type="text"
            placeholder="Bijv. Rijpe banaan, sinaasappelschil, steranijs en honing"
            class="input input-sm input-bordered bg-base-100 text-stone-100 rounded-xl"
          />
        </div>

        <div class="form-control">
          <label class="label py-1">
            <span class="label-text text-xs font-bold text-stone-200"
              >Chris Jager's Citaat / Aanbeveling</span
            >
          </label>
          <input
            v-model="formData.curator_quote"
            type="text"
            placeholder="Bijv. Een verwarmende klassieker voor koude decemberavonden!"
            class="input input-sm input-bordered bg-base-100 text-stone-100 rounded-xl"
          />
        </div>

        <div class="form-control">
          <label class="label py-1">
            <span class="label-text text-xs font-bold text-stone-200"
              >Afbeelding URL (Fles / Glas foto)</span
            >
          </label>
          <input
            v-model="formData.image_url"
            type="url"
            placeholder="https://images.unsplash.com/..."
            class="input input-sm input-bordered bg-base-100 font-mono text-xs text-stone-100 rounded-xl"
          />
        </div>
      </div>

      <!-- Section 3: TipTap WYSIWYG Editor -->
      <div class="space-y-3 pt-4 border-t border-amber-500/15">
        <div class="flex items-center justify-between">
          <h2
            class="text-sm font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5"
          >
            <PencilSquareIcon class="w-4 h-4 text-warning" />
            3. Bierverhaal & Uitgebreide Beschrijving (TipTap WYSIWYG)
          </h2>
          <span class="badge badge-warning badge-outline text-[11px] font-bold"
            >Rich Text HTML</span
          >
        </div>

        <WysiwygEditor v-model="formData.description" />
      </div>

      <!-- Alerts -->
      <div
        v-if="successMessage"
        class="alert alert-success text-xs sm:text-sm rounded-xl py-3 font-bold"
      >
        <CheckCircleIcon class="w-5 h-5" />
        <span>{{ successMessage }}</span>
      </div>

      <div
        v-if="errorMessage"
        class="alert alert-error text-xs sm:text-sm rounded-xl py-3 font-bold"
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
import { ref, reactive, onMounted } from 'vue';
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

const route = useRoute();
const beersStore = useBeersStore();

const loading = ref<boolean>(true);
const saving = ref<boolean>(false);
const successMessage = ref<string | null>(null);
const errorMessage = ref<string | null>(null);

const beerId = route.params.id as string;

const formData = reactive({
  id: '',
  day: 1,
  unlock_date: '',
  name: '',
  brewery: '',
  style: '',
  abv: 7.0,
  ibu: 30,
  ebc: 20,
  serving_temp: '8 - 10 °C',
  glass_type: 'Tulpglas',
  food_pairing: '',
  curator_quote: '',
  tasting_notes: '',
  image_url: '',
  description: '',
});

onMounted(async () => {
  loading.value = true;
  try {
    const b = await beersStore.getBeerById(beerId);
    if (b) {
      Object.assign(formData, {
        id: b.id,
        day: b.day,
        unlock_date: b.unlock_date,
        name: b.name,
        brewery: b.brewery,
        style: b.style,
        abv: b.abv,
        ibu: b.ibu || 0,
        ebc: b.ebc || 0,
        serving_temp: b.serving_temp || '',
        glass_type: b.glass_type || '',
        food_pairing: b.food_pairing || '',
        curator_quote: b.curator_quote || '',
        tasting_notes: b.tasting_notes || '',
        image_url: b.image_url || '',
        description: b.description || '',
      });
    }
  } finally {
    loading.value = false;
  }
});

async function handleSave() {
  saving.value = true;
  successMessage.value = null;
  errorMessage.value = null;

  try {
    await beersStore.updateBeer(beerId, {
      day: formData.day,
      unlock_date: formData.unlock_date,
      name: formData.name,
      brewery: formData.brewery,
      style: formData.style,
      abv: formData.abv,
      ibu: formData.ibu,
      ebc: formData.ebc,
      serving_temp: formData.serving_temp,
      glass_type: formData.glass_type,
      food_pairing: formData.food_pairing,
      curator_quote: formData.curator_quote,
      tasting_notes: formData.tasting_notes,
      image_url: formData.image_url,
      description: formData.description,
    });

    successMessage.value = `Bier voor dag ${formData.day} ("${formData.name}") is succesvol opgeslagen!`;
    setTimeout(() => {
      successMessage.value = null;
    }, 4000);
  } catch (err: any) {
    errorMessage.value = err.message || 'Fout bij opslaan van de gegevens.';
  } finally {
    saving.value = false;
  }
}
</script>
