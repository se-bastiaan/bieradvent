<template>
  <div class="space-y-8 pb-12">
    <!-- Header with DaisyUI Hero / Panel -->
    <div class="card bg-base-200 shadow-xl border border-base-content/10">
      <div
        class="card-body p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div class="flex items-center gap-2">
            <ShieldCheckIcon class="w-6 h-6 text-warning" />
            <h1 class="card-title text-2xl font-black text-base-content">Bierista Beheerpaneel</h1>
          </div>
          <p class="text-xs text-base-content/70 mt-1">
            Beheer de 24 bieren, adventsdata, beschrijvingen en nodig exclusieve proevers uit voor
            de Egel Adventbox.
          </p>
        </div>

        <div class="card-actions">
          <router-link
            to="/"
            class="btn btn-sm btn-outline border-warning/40 text-warning hover:bg-warning hover:text-neutral-950 font-bold rounded-xl"
          >
            <EyeIcon class="w-4 h-4 mr-1" />
            Naar Kalender
          </router-link>
        </div>
      </div>
    </div>

    <!-- DaisyUI Stats Component -->
    <div
      class="stats stats-vertical sm:stats-horizontal shadow bg-base-200 border border-base-content/10 w-full overflow-hidden"
    >
      <div class="stat">
        <div class="stat-title text-xs font-bold uppercase tracking-wider text-base-content/60">
          Totaal Bieren
        </div>
        <div class="stat-value text-warning text-3xl font-black">24</div>
        <div class="stat-desc font-semibold text-[11px] text-base-content/50">Dagen 1 t/m 24</div>
      </div>

      <div class="stat">
        <div class="stat-title text-xs font-bold uppercase tracking-wider text-base-content/60">
          Deelnemers (Invite-Only)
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
          Community Reviews
        </div>
        <div class="stat-value text-warning text-3xl font-black">{{ totalReviewsCount }}</div>
        <div class="stat-desc font-semibold text-[11px] text-base-content/50">
          Ingezonden beoordelingen
        </div>
      </div>

      <div class="stat">
        <div class="stat-title text-xs font-bold uppercase tracking-wider text-base-content/60">
          Gemiddelde Box Score
        </div>
        <div class="stat-value text-warning text-3xl font-black">
          {{ overallAverageScore.toFixed(1) }}
          <span class="text-xs font-normal text-base-content/50">/ 10</span>
        </div>
        <div class="stat-desc font-semibold text-[11px] text-base-content/50">
          Over alle bieren heen
        </div>
      </div>
    </div>

    <!-- DaisyUI Tabs Lifted Component -->
    <div class="tabs tabs-lifted tabs-lg">
      <button
        @click="activeTab = 'beers'"
        class="tab font-black text-sm transition-all"
        :class="{ 'tab-active text-warning font-black': activeTab === 'beers' }"
      >
        🍺 24 Advent Bieren Beheer
      </button>
      <button
        @click="activeTab = 'users'"
        class="tab font-black text-sm transition-all"
        :class="{ 'tab-active text-warning font-black': activeTab === 'users' }"
      >
        👥 Deelnemers & Uitnodigingen (Invite-Only)
      </button>
    </div>

    <!-- TAB 1: Beers Management Table -->
    <div
      v-if="activeTab === 'beers'"
      class="card bg-base-200 shadow-xl border border-base-content/10 overflow-hidden"
    >
      <div class="card-body p-0">
        <div class="p-6 border-b border-base-content/10 flex items-center justify-between">
          <h2 class="card-title text-lg font-black text-base-content">
            Overzicht van alle 24 Advent Bieren
          </h2>
          <span class="badge badge-warning badge-outline text-xs font-bold">
            Klik op 'Bewerken' voor TipTap WYSIWYG
          </span>
        </div>

        <!-- DaisyUI Table Component -->
        <div class="overflow-x-auto">
          <table class="table table-zebra table-sm w-full">
            <thead class="bg-base-300 text-warning text-xs uppercase tracking-wider">
              <tr>
                <th class="py-3 px-4">Dag</th>
                <th>Ontgrendeldatum</th>
                <th>Biernaam & Brouwerij</th>
                <th>Stijl</th>
                <th>ABV / IBU</th>
                <th>Community Score</th>
                <th class="text-right px-4">Acties</th>
              </tr>
            </thead>
            <tbody class="text-xs">
              <tr v-for="beer in beersStore.sortedBeers" :key="beer.id" class="hover">
                <!-- Day -->
                <td class="py-3 px-4 font-black text-warning text-sm">
                  <span class="badge badge-warning badge-sm font-black text-neutral-950">
                    Dag {{ beer.day }}
                  </span>
                </td>

                <!-- Date -->
                <td class="font-mono text-base-content/80 font-bold">
                  {{ beer.unlock_date }}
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
                    class="badge badge-sm badge-neutral border-base-content/20 text-warning text-[10px] font-bold"
                  >
                    {{ beer.style }}
                  </span>
                </td>

                <!-- Specs -->
                <td class="font-bold text-base-content/80">
                  {{ beer.abv }}% • {{ beer.ibu || '—' }} IBU
                </td>

                <!-- Rating Stats -->
                <td>
                  <div class="flex items-center gap-1.5 font-black text-warning">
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
                      :to="`/bier/${beer.day}`"
                      class="btn btn-xs join-item btn-ghost text-base-content/70 hover:text-warning"
                      title="Bekijk detailpagina"
                    >
                      <EyeIcon class="w-3.5 h-3.5" />
                    </router-link>
                    <router-link
                      :to="`/admin/bier/${beer.id}`"
                      class="btn btn-xs join-item btn-warning font-black text-neutral-950 shadow-sm"
                      title="Bewerken met WYSIWYG editor"
                    >
                      <PencilSquareIcon class="w-3.5 h-3.5 mr-1" />
                      Bewerken
                    </router-link>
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
        <div class="card-body p-6 sm:p-8 space-y-4">
          <div class="card-title flex items-center gap-2 pb-3 border-b border-base-content/10">
            <UserPlusIcon class="w-5 h-5 text-warning" />
            <h2 class="text-lg font-black text-base-content">
              Nieuwe Deelnemer Aanmaken (Invite-Only)
            </h2>
          </div>
          <p class="text-xs text-base-content/70">
            Omdat de Egel Bier Adventbox exclusief op uitnodiging is, maak je hier als beheerder
            accounts aan voor de proevers.
          </p>

          <form
            @submit.prevent="handleCreateUser"
            class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end pt-2"
          >
            <div class="form-control">
              <label class="label py-1">
                <span class="label-text text-xs font-bold">Naam proever *</span>
              </label>
              <input
                v-model="newUser.name"
                type="text"
                required
                placeholder="Bijv. Sander Bierkenner"
                class="input input-sm input-bordered bg-base-100 rounded-xl"
              />
            </div>

            <div class="form-control">
              <label class="label py-1">
                <span class="label-text text-xs font-bold">E-mailadres *</span>
              </label>
              <input
                v-model="newUser.email"
                type="email"
                required
                placeholder="sander@voorbeeld.nl"
                class="input input-sm input-bordered bg-base-100 rounded-xl"
              />
            </div>

            <div class="form-control">
              <label class="label py-1">
                <span class="label-text text-xs font-bold">Initieel Wachtwoord *</span>
              </label>
              <input
                v-model="newUser.password"
                type="text"
                required
                minlength="8"
                placeholder="AdventEgel2026!"
                class="input input-sm input-bordered bg-base-100 rounded-xl font-mono text-xs"
              />
            </div>

            <div class="form-control">
              <button
                type="submit"
                :disabled="creatingUser"
                class="btn btn-primary btn-sm rounded-xl font-black text-neutral-950 shadow-md"
              >
                <span v-if="creatingUser" class="loading loading-spinner loading-xs"></span>
                <UserPlusIcon v-else class="w-4 h-4 mr-1" />
                Deelnemer Toevoegen
              </button>
            </div>
          </form>

          <div v-if="userSuccessMsg" class="alert alert-success text-xs rounded-xl py-2 mt-2">
            <span>{{ userSuccessMsg }}</span>
          </div>
          <div v-if="userErrorMsg" class="alert alert-error text-xs rounded-xl py-2 mt-2">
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
              <thead class="bg-base-300 text-warning text-xs uppercase tracking-wider">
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
                    <div class="avatar placeholder">
                      <div
                        class="bg-warning text-neutral-950 rounded-full w-6 text-xs font-black flex items-center justify-center"
                      >
                        {{ part.name.charAt(0).toUpperCase() }}
                      </div>
                    </div>
                    {{ part.name }}
                  </td>
                  <td class="font-mono text-base-content/80 font-semibold">{{ part.email }}</td>
                  <td>
                    <span
                      class="badge badge-sm font-black"
                      :class="
                        part.role === 'admin'
                          ? 'badge-warning text-neutral-950'
                          : 'badge-neutral text-warning'
                      "
                    >
                      {{ part.role.toUpperCase() }}
                    </span>
                  </td>
                  <td class="font-black text-warning">{{ getUserReviewCount(part.id) }} reviews</td>
                  <td class="text-right px-4">
                    <button
                      v-if="part.id !== authStore.user?.id"
                      @click="handleDeleteUser(part.id, part.name)"
                      class="btn btn-xs btn-ghost text-error hover:bg-error/10"
                      title="Verwijder deelnemer"
                    >
                      <TrashIcon class="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { useAuthStore } from '@/stores/auth';
import {
  ShieldCheckIcon,
  EyeIcon,
  PencilSquareIcon,
  UserPlusIcon,
  TrashIcon,
} from '@heroicons/vue/24/outline';

const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();
const authStore = useAuthStore();

const activeTab = ref<'beers' | 'users'>('beers');
const creatingUser = ref<boolean>(false);
const userSuccessMsg = ref<string | null>(null);
const userErrorMsg = ref<string | null>(null);

const newUser = reactive({
  name: '',
  email: '',
  password: 'AdventEgel2026!',
});

onMounted(async () => {
  if (beersStore.beers.length === 0) {
    await beersStore.fetchBeers();
  }
  await reviewsStore.fetchAllReviews();
  if (authStore.isAdmin) {
    await authStore.fetchParticipants();
  }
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
  return totalCount > 0 ? totalSum / totalCount : 8.5;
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

function getUserReviewCount(userId: string): number {
  let count = 0;
  for (const list of Object.values(reviewsStore.reviewsByBeer)) {
    count += list.filter((r) => r.user === userId).length;
  }
  return count;
}

async function handleCreateUser() {
  creatingUser.value = true;
  userSuccessMsg.value = null;
  userErrorMsg.value = null;

  try {
    await authStore.createParticipant({
      name: newUser.name,
      email: newUser.email,
      password: newUser.password,
      role: 'user',
    });
    userSuccessMsg.value = `Deelnemer "${newUser.name}" (${newUser.email}) succesvol aangemaakt!`;
    newUser.name = '';
    newUser.email = '';
    newUser.password = 'AdventEgel2026!';
    setTimeout(() => {
      userSuccessMsg.value = null;
    }, 4000);
  } catch (err: any) {
    userErrorMsg.value = err.message || 'Fout bij aanmaken van deelnemer.';
  } finally {
    creatingUser.value = false;
  }
}

async function handleDeleteUser(id: string, name: string) {
  if (confirm(`Weet je zeker dat je deelnemer "${name}" wilt verwijderen?`)) {
    await authStore.deleteParticipant(id);
  }
}
</script>
