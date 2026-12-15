<template>
  <div class="space-y-8 pb-12">
    <!-- Header with DaisyUI Hero / Panel -->
    <div class="card bg-base-200 shadow-xl border border-base-content/10">
      <div
        class="card-body p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div class="flex items-center gap-2">
            <ShieldCheckIcon class="w-6 h-6 text-primary" />
            <h1 class="card-title text-2xl font-black text-base-content">Bierista Beheerpaneel</h1>
          </div>
          <p class="text-xs text-base-content/70 mt-1">
            Beheer de bieren, adventsdata, beschrijvingen en nodig exclusieve proevers uit voor
            {{ brandConfig.name }}.
          </p>
        </div>
      </div>
    </div>

    <!-- DaisyUI Stats Component -->
    <div
      class="stats stats-vertical sm:stats-horizontal shadow bg-base-200 border border-base-content/10 w-full overflow-hidden"
    >
      <div class="stat">
        <div class="stat-title text-xs font-bold uppercase tracking-wider text-base-content/60">
          Deelnemers
        </div>
        <div class="stat-value text-base-content text-3xl font-black">
          {{ authStore.participants.length }}
        </div>
        <div class="stat-desc font-semibold text-[11px] text-base-content/50">
          Geregistreerde proevers
        </div>
      </div>

      <div class="stat">
        <div class="stat-title text-xs font-bold uppercase tracking-wider text-base-content/60">
          Reviews
        </div>
        <div class="stat-value text-3xl font-black">{{ totalReviewsCount }}</div>
        <div class="stat-desc font-semibold text-[11px] text-base-content/50">
          Ingezonden beoordelingen
        </div>
      </div>

      <div class="stat">
        <div class="stat-title text-xs font-bold uppercase tracking-wider text-base-content/60">
          Gemiddelde score
        </div>
        <div class="stat-value text-3xl font-black">
          {{ overallAverageScore }}
          <span class="text-xs font-normal text-base-content/50">/ 10</span>
        </div>
        <div class="stat-desc font-semibold text-[11px] text-base-content/50">
          Over alle bieren heen
        </div>
      </div>
    </div>

    <!-- DaisyUI Tabs Lifted Component -->
    <div
      role="tablist"
      aria-label="Beheer secties"
      class="tabs tabs-box tabs-lg bg-base-200 shadow-xl border border-base-content/10 overflow-hidden"
    >
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'beers'"
        class="tab font-black text-sm transition-all"
        :class="{ 'tab-active text-primary font-black': activeTab === 'beers' }"
        @click="activeTab = 'beers'"
      >
        Bierbeheer ({{ beersStore.beers.length }})
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'users'"
        class="tab font-black text-sm transition-all"
        :class="{ 'tab-active text-primary font-black': activeTab === 'users' }"
        @click="activeTab = 'users'"
      >
        Deelnemers ({{ authStore.participants.length }})
      </button>
    </div>

    <!-- TAB 1: Beers Management Table -->
    <div
      v-if="activeTab === 'beers'"
      class="card bg-base-200 shadow-xl border border-base-content/10 overflow-hidden"
    >
      <div class="card-body p-0">
        <div
          class="p-6 border-b border-base-content/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h2 class="card-title text-lg font-black text-base-content">
              Overzicht van alle Advent Bieren ({{ beersStore.beers.length }})
            </h2>
            <p class="text-xs text-base-content/70 mt-0.5">
              Beheer data, specificaties, verhalen en afbeeldingen van de adventsbieren.
            </p>
          </div>
          <router-link
            to="/admin/bier/nieuw"
            class="btn btn-sm btn-primary rounded-xl font-black text-neutral-950 shadow-md"
          >
            <PlusIcon class="w-4 h-4 mr-1" />
            Nieuw bier toevoegen
          </router-link>
        </div>

        <div v-if="beerSuccessMsg" class="alert alert-success rounded-xl py-2 m-4">
          <span>{{ beerSuccessMsg }}</span>
        </div>
        <div v-if="beerErrorMsg" class="alert alert-error rounded-xl py-2 m-4">
          <span>{{ beerErrorMsg }}</span>
        </div>

        <!-- DaisyUI Table Component -->
        <div class="overflow-x-auto">
          <table class="table table-zebra table-sm w-full">
            <thead class="bg-base-300 text-primary text-xs uppercase tracking-wider">
              <tr>
                <th>Ontgrendeldatum</th>
                <th>Biernaam & Brouwerij</th>
                <th>Stijl</th>
                <th>ABV / IBU / EBC</th>
                <th>Groepsscore</th>
                <th class="text-right px-4">Acties</th>
              </tr>
            </thead>
            <tbody class="text-xs">
              <tr v-for="beer in beersStore.beers" :key="beer.id" class="hover">
                <!-- Date -->
                <td class="font-mono text-base-content/80 font-bold">
                  {{ formatDate(beer.unlock_date) }}
                </td>

                <!-- Name & Brewery -->
                <td>
                  <div class="font-black text-base-content text-sm">{{ beer.name }}</div>
                  <div class="text-[11px] text-base-content/60 font-semibold">
                    {{ beer.brewery }}
                  </div>
                </td>

                <!-- Style -->
                <td>
                  <span
                    class="badge badge-sm badge-neutral border-base-content/20 text-primary font-bold"
                  >
                    {{ beer.style }}
                  </span>
                </td>

                <!-- Specs -->
                <td class="font-bold text-base-content/80">
                  {{ beer.abv }}% / {{ beer.ibu || '—' }} IBU / {{ beer.ebc || '—' }} EBC
                </td>

                <!-- Rating Stats -->
                <td>
                  <div class="flex items-center gap-1.5 font-black text-primary">
                    <span>⭐ {{ getAvgScoreForBeer(beer.id) }}</span>
                    <span class="text-[10px] text-base-content/50 font-normal">
                      ({{ getReviewCountForBeer(beer.id) }} rev.)
                    </span>
                  </div>
                </td>

                <!-- Actions -->
                <td class="text-right px-4">
                  <div class="join">
                    <router-link
                      :to="`/bier/${beer.id}`"
                      class="btn btn-xs join-item btn-accent text-black"
                      title="Bekijk detailpagina"
                    >
                      <EyeIcon class="w-3.5 h-3.5" />
                    </router-link>
                    <router-link
                      :to="`/admin/bier/${beer.id}`"
                      class="btn btn-xs join-item btn-primary"
                      title="Bewerken"
                    >
                      <PencilSquareIcon class="w-3.5 h-3.5 mr-1" />
                      Bewerken
                    </router-link>
                    <button
                      type="button"
                      class="btn btn-xs join-item btn-error text-white"
                      title="Bier verwijderen"
                      @click="openDeleteBeerModal(beer)"
                    >
                      <TrashIcon class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 2: Invite-Only User Management -->
    <div v-else class="space-y-6">
      <!-- Create / Invite Participant Form -->
      <div class="card bg-base-200 shadow-xl border border-base-content/10">
        <div class="card-body space-y-4">
          <div class="card-title flex items-center gap-2">
            <h2>Nieuwe deelnemer uitnodigen</h2>
          </div>
          <p class="text-base-content/70">
            Omdat {{ brandConfig.name }} exclusief op uitnodiging is, maak je hier als beheerder
            accounts aan voor de proevers.
          </p>

          <form
            class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end pt-2"
            @submit.prevent="handleCreateUser"
          >
            <div class="form-control">
              <label class="label py-1">
                <span class="label-text font-bold">Naam proever*</span>
              </label>
              <input
                v-model="newUser.name"
                type="text"
                required
                placeholder="Bijv. Sander Bierkenner"
                class="input input-bordered bg-base-100 rounded-xl"
              />
            </div>

            <div class="form-control">
              <label class="label py-1">
                <span class="label-text font-bold">E-mailadres *</span>
              </label>
              <input
                v-model="newUser.email"
                type="email"
                required
                placeholder="sander@voorbeeld.nl"
                class="input input-bordered bg-base-100 rounded-xl"
              />
            </div>

            <div class="form-control">
              <button
                type="submit"
                :disabled="creatingUser"
                class="btn btn-primary rounded-xl font-black text-neutral-950 shadow-md"
              >
                <span v-if="creatingUser" class="loading loading-spinner loading-xs"></span>
                Deelnemer toevoegen
              </button>
            </div>
          </form>

          <div v-if="userSuccessMsg" class="alert alert-success rounded-xl py-2 mt-2">
            <span>{{ userSuccessMsg }}</span>
          </div>
          <div v-if="userErrorMsg" class="alert alert-error rounded-xl py-2 mt-2">
            <span>{{ userErrorMsg }}</span>
          </div>
        </div>
      </div>

      <!-- Participants Table -->
      <div class="card bg-base-200 shadow-xl border border-base-content/10 overflow-hidden">
        <div class="card-body p-0">
          <div class="p-6 border-b border-base-content/10 flex items-center justify-between">
            <h3 class="card-title text-base font-black text-base-content">
              Geregistreerde Deelnemers ({{ authStore.participants.length }})
            </h3>
            <span class="badge badge-neutral text-xs font-semibold">
              Alleen deze accounts kunnen inloggen
            </span>
          </div>

          <div class="overflow-x-auto">
            <table class="table table-zebra table-sm w-full">
              <thead class="bg-base-300 text-primary text-xs uppercase tracking-wider">
                <tr>
                  <th class="py-3 px-4">Proever</th>
                  <th>E-mailadres</th>
                  <th>Rol</th>
                  <th>Reviews Geplaatst</th>
                  <th class="text-right px-4">Acties</th>
                </tr>
              </thead>
              <tbody class="text-xs">
                <tr v-for="part in authStore.participants" :key="part.id" class="hover">
                  <td class="py-3 px-4 font-bold text-base-content flex items-center gap-2">
                    {{ part.name }}
                  </td>
                  <td class="font-mono text-base-content/80 font-semibold">{{ part.email }}</td>
                  <td>
                    <span
                      class="badge badge-sm font-black"
                      :class="
                        part.role === 'admin'
                          ? 'badge-primary text-neutral-950'
                          : 'badge-neutral text-primary'
                      "
                    >
                      {{ part.role.toUpperCase() }}
                    </span>
                  </td>
                  <td class="font-black text-primary">{{ getUserReviewCount(part.id) }} reviews</td>
                  <td class="text-right px-4">
                    <button
                      v-if="part.id !== authStore.user?.id"
                      class="btn btn-xs btn-error"
                      title="Verwijder deelnemer"
                      :aria-label="`Verwijder deelnemer ${part.name}`"
                      @click="openDeleteUserModal(part.id, part.name)"
                    >
                      <TrashIcon class="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
                <tr v-if="authStore.participants.length === 0">
                  <td colspan="5" class="text-center py-8 text-base-content/60 text-sm">
                    Nog geen deelnemers uitgenodigd.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- DaisyUI Delete Confirmation Modal for Beers -->
    <dialog ref="deleteBeerModalRef" class="modal">
      <div class="modal-box bg-base-200 border border-error/30 text-base-content rounded-2xl">
        <h3 class="font-black text-lg text-error flex items-center gap-2">
          <TrashIcon class="w-5 h-5" />
          Bier definitief verwijderen
        </h3>
        <p class="py-4 text-sm text-base-content/80">
          Weet je zeker dat je het bier
          <strong class="text-base-content">{{ beerToDelete?.name }}</strong> wilt verwijderen? Dit
          verwijdert ook alle bijbehorende beoordelingen definitief.
        </p>
        <div class="modal-action">
          <button
            type="button"
            class="btn btn-ghost btn-sm rounded-xl"
            @click="closeDeleteBeerModal"
          >
            Annuleren
          </button>
          <button
            type="button"
            :disabled="deletingBeer"
            class="btn btn-error btn-sm rounded-xl font-black text-white"
            @click="confirmDeleteBeer"
          >
            <span v-if="deletingBeer" class="loading loading-spinner loading-xs"></span>
            Definitief verwijderen
          </button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button>Sluiten</button>
      </form>
    </dialog>

    <ConfirmDialog
      :open="!!userToDelete"
      title="Deelnemer verwijderen"
      :message="`Weet je zeker dat je deelnemer '${userToDelete?.name ?? ''}' wilt verwijderen?`"
      confirm-label="Verwijderen"
      :loading="deletingUser"
      @confirm="confirmDeleteUser"
      @cancel="userToDelete = null"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { useAuthStore } from '@/stores/auth';
import { useToast } from '@/composables/useToast';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import {
  ShieldCheckIcon,
  EyeIcon,
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
} from '@heroicons/vue/24/outline';
import { formatDate } from '@/services/dates.ts';
import { brandConfig } from '@/services/brand';

const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();
const authStore = useAuthStore();

const activeTab = ref<'beers' | 'users'>('beers');
const creatingUser = ref<boolean>(false);
const userSuccessMsg = ref<string | null>(null);
const userErrorMsg = ref<string | null>(null);

const beerSuccessMsg = ref<string | null>(null);
const beerErrorMsg = ref<string | null>(null);
const deleteBeerModalRef = ref<HTMLDialogElement | null>(null);
const beerToDelete = ref<{ id: string; name: string } | null>(null);
const deletingBeer = ref<boolean>(false);

function openDeleteBeerModal(beer: { id: string; name: string }) {
  beerToDelete.value = beer;
  deleteBeerModalRef.value?.showModal();
}

function closeDeleteBeerModal() {
  deleteBeerModalRef.value?.close();
  beerToDelete.value = null;
}

async function confirmDeleteBeer() {
  if (!beerToDelete.value) return;
  deletingBeer.value = true;
  beerSuccessMsg.value = null;
  beerErrorMsg.value = null;
  const name = beerToDelete.value.name;
  const id = beerToDelete.value.id;

  try {
    await beersStore.deleteBeer(id);
    beerSuccessMsg.value = `Bier "${name}" is succesvol verwijderd!`;
    closeDeleteBeerModal();
    setTimeout(() => {
      beerSuccessMsg.value = null;
    }, 4000);
  } catch (err: unknown) {
    beerErrorMsg.value =
      err instanceof Error ? err.message : 'Fout bij het verwijderen van het bier.';
  } finally {
    deletingBeer.value = false;
  }
}

const newUser = reactive({
  name: '',
  email: '',
});

onMounted(async () => {
  const tasks: Promise<unknown>[] = [beersStore.fetchBeers(), reviewsStore.fetchAllReviews()];
  if (authStore.isAdmin) {
    tasks.push(authStore.fetchParticipants());
  }
  await Promise.all(tasks);
});

const totalReviewsCount = computed(() => {
  let count = 0;
  for (const list of Object.values(reviewsStore.reviewsByBeer)) {
    count += list.length;
  }
  return count;
});

const overallAverageScore = computed(() => {
  let totalSum = 0;
  let totalCount = 0;
  for (const list of Object.values(reviewsStore.reviewsByBeer)) {
    for (const r of list) {
      totalSum += Number(r.score) || 0;
      totalCount++;
    }
  }
  return totalCount > 0 ? (totalSum / totalCount).toFixed(1) : '—';
});

function getAvgScoreForBeer(beerId: string): string {
  const list = reviewsStore.reviewsByBeer[beerId] || [];
  if (list.length === 0) return '—';
  const sum = list.reduce((acc, r) => acc + (Number(r.score) || 0), 0);
  return (sum / list.length).toFixed(1);
}

function getReviewCountForBeer(beerId: string): number {
  return (reviewsStore.reviewsByBeer[beerId] || []).length;
}

const userReviewCounts = computed(() => {
  const counts = new Map<string, number>();
  for (const list of Object.values(reviewsStore.reviewsByBeer)) {
    for (const r of list) {
      counts.set(r.user, (counts.get(r.user) ?? 0) + 1);
    }
  }
  return counts;
});

function getUserReviewCount(userId: string): number {
  return userReviewCounts.value.get(userId) ?? 0;
}

const { showToast } = useToast();
const userToDelete = ref<{ id: string; name: string } | null>(null);
const deletingUser = ref(false);

async function handleCreateUser() {
  creatingUser.value = true;
  userSuccessMsg.value = null;
  userErrorMsg.value = null;

  try {
    await authStore.createParticipant({
      name: newUser.name,
      email: newUser.email.trim().toLowerCase(),
      role: 'user',
    });
    userSuccessMsg.value = `Deelnemer "${newUser.name}" (${newUser.email}) succesvol aangemaakt!`;
    showToast(`Deelnemer "${newUser.name}" uitgenodigd!`, 'success');
    newUser.name = '';
    newUser.email = '';
    setTimeout(() => {
      userSuccessMsg.value = null;
    }, 4000);
  } catch (err: unknown) {
    userErrorMsg.value = err instanceof Error ? err.message : 'Fout bij aanmaken van deelnemer.';
  } finally {
    creatingUser.value = false;
  }
}

function openDeleteUserModal(id: string, name: string) {
  userToDelete.value = { id, name };
}

async function confirmDeleteUser() {
  if (!userToDelete.value) return;
  deletingUser.value = true;
  try {
    const ok = await authStore.deleteParticipant(userToDelete.value.id);
    if (ok) {
      showToast(`Deelnemer "${userToDelete.value.name}" verwijderd.`, 'info');
    } else {
      showToast('Kon deelnemer niet verwijderen.', 'error');
    }
  } finally {
    deletingUser.value = false;
    userToDelete.value = null;
  }
}
</script>
