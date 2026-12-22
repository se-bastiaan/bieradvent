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
            <h1 class="card-title text-2xl font-black text-base-content">{{ t('admin.title') }}</h1>
          </div>
          <p class="text-xs text-base-content/70 mt-1">
            {{ t('admin.subtitle', { brand: brandConfig.name }) }}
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
          {{ t('admin.stats.participants') }}
        </div>
        <div class="stat-value text-base-content text-3xl font-black">
          {{ authStore.participants.length }}
        </div>
        <div class="stat-desc font-semibold text-[11px] text-base-content/50">
          {{ t('admin.stats.participantsDesc') }}
        </div>
      </div>

      <div class="stat">
        <div class="stat-title text-xs font-bold uppercase tracking-wider text-base-content/60">
          {{ t('admin.stats.reviews') }}
        </div>
        <div class="stat-value text-3xl font-black">{{ totalReviewsCount }}</div>
        <div class="stat-desc font-semibold text-[11px] text-base-content/50">
          {{ t('admin.stats.reviewsDesc') }}
        </div>
      </div>

      <div class="stat">
        <div class="stat-title text-xs font-bold uppercase tracking-wider text-base-content/60">
          {{ t('admin.stats.averageScore') }}
        </div>
        <div class="stat-value text-3xl font-black">
          {{ overallAverageScore }}
          <span class="text-xs font-normal text-base-content/50">/ 10</span>
        </div>
        <div class="stat-desc font-semibold text-[11px] text-base-content/50">
          {{ t('admin.stats.averageScoreDesc') }}
        </div>
      </div>
    </div>

    <!-- DaisyUI Tabs Lifted Component -->
    <div
      role="tablist"
      :aria-label="t('admin.tabsAria')"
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
        {{ t('admin.tabBeers', { count: beersStore.beers.length }) }}
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'users'"
        class="tab font-black text-sm transition-all"
        :class="{ 'tab-active text-primary font-black': activeTab === 'users' }"
        @click="activeTab = 'users'"
      >
        {{ t('admin.tabUsers', { count: authStore.participants.length }) }}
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
              {{ t('admin.beersOverviewTitle', { count: beersStore.beers.length }) }}
            </h2>
            <p class="text-xs text-base-content/70 mt-0.5">
              {{ t('admin.beersOverviewSubtitle') }}
            </p>
          </div>
          <router-link
            to="/admin/bier/nieuw"
            class="btn btn-sm btn-primary rounded-xl font-black text-neutral-950 shadow-md"
          >
            <PlusIcon class="w-4 h-4 mr-1" />
            {{ t('admin.addBeer') }}
          </router-link>
        </div>

        <!-- DaisyUI Table Component -->
        <div class="overflow-x-auto">
          <table class="table table-zebra table-sm w-full">
            <thead class="bg-base-300 text-primary text-xs uppercase tracking-wider">
              <tr>
                <th>{{ t('admin.table.unlockDate') }}</th>
                <th>{{ t('admin.table.nameAndBrewery') }}</th>
                <th>{{ t('admin.table.style') }}</th>
                <th>{{ t('admin.table.specs') }}</th>
                <th>{{ t('admin.table.communityScore') }}</th>
                <th class="text-right px-4">{{ t('admin.table.actions') }}</th>
              </tr>
            </thead>
            <tbody class="text-xs">
              <tr v-for="beer in beersStore.beers" :key="beer.id" class="hover">
                <!-- Date -->
                <td class="tabular-nums text-base-content/80 font-bold">
                  {{ formatDate(beer.unlock_date) }}
                </td>

                <!-- Name & Brewery -->
                <td>
                  <div
                    class="font-black text-base-content text-sm flex items-center gap-1.5 flex-wrap"
                  >
                    <span>{{ beer.name }}</span>
                    <span
                      v-if="beer.secret"
                      class="badge badge-xs badge-warning badge-outline font-bold"
                    >
                      {{ t('admin.table.secretBadge') }}
                    </span>
                  </div>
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
                    <span>
                      ⭐
                      {{
                        reviewsStore.getBeerStats(beer.id).totalReviews > 0
                          ? reviewsStore.getBeerStats(beer.id).averageScore.toFixed(1)
                          : '—'
                      }}
                    </span>
                    <span class="text-[10px] text-base-content/50 font-normal">
                      {{
                        t('admin.table.revShort', {
                          count: reviewsStore.getBeerStats(beer.id).totalReviews,
                        })
                      }}
                    </span>
                  </div>
                </td>

                <!-- Actions -->
                <td class="text-right px-4">
                  <div class="join">
                    <router-link
                      :to="`/bier/${beer.id}`"
                      class="btn btn-xs join-item btn-accent text-black"
                      :title="t('admin.table.viewDetail')"
                    >
                      <EyeIcon class="w-3.5 h-3.5" />
                    </router-link>
                    <router-link
                      :to="`/admin/bier/${beer.id}`"
                      class="btn btn-xs join-item btn-primary"
                      :title="t('admin.table.edit')"
                    >
                      <PencilSquareIcon class="w-3.5 h-3.5 mr-1" />
                      {{ t('admin.table.edit') }}
                    </router-link>
                    <button
                      type="button"
                      class="btn btn-xs join-item btn-error text-white"
                      :title="t('admin.table.deleteBeer')"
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
            <h2 class="text-lg font-black text-base-content">{{ t('admin.invite.title') }}</h2>
          </div>
          <p class="text-base-content/70">
            {{ t('admin.invite.subtitle', { brand: brandConfig.name }) }}
          </p>

          <form
            class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end pt-2"
            @submit.prevent="handleCreateUser"
          >
            <div class="form-control">
              <label class="label py-1">
                <span class="label-text font-bold">{{ t('admin.invite.nameLabel') }}</span>
              </label>
              <input
                v-model="newUser.name"
                type="text"
                required
                :placeholder="t('admin.invite.namePlaceholder')"
                class="input input-bordered bg-base-100 rounded-xl"
              />
            </div>

            <div class="form-control">
              <label class="label py-1">
                <span class="label-text font-bold">{{ t('admin.invite.emailLabel') }}</span>
              </label>
              <input
                v-model="newUser.email"
                type="email"
                required
                :placeholder="t('admin.invite.emailPlaceholder')"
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
                {{ t('admin.invite.submit') }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Participants Table -->
      <div class="card bg-base-200 shadow-xl border border-base-content/10 overflow-hidden">
        <div class="card-body p-0">
          <div class="p-6 border-b border-base-content/10 flex items-center justify-between">
            <h3 class="card-title text-base font-black text-base-content">
              {{ t('admin.participants.title', { count: authStore.participants.length }) }}
            </h3>
            <span class="badge badge-neutral text-xs font-semibold">
              {{ t('admin.participants.onlyTheseCanLogin') }}
            </span>
          </div>

          <div class="overflow-x-auto">
            <table class="table table-zebra table-sm w-full">
              <thead class="bg-base-300 text-primary text-xs uppercase tracking-wider">
                <tr>
                  <th class="py-3 px-4">{{ t('admin.participants.taster') }}</th>
                  <th>{{ t('admin.participants.email') }}</th>
                  <th>{{ t('admin.participants.role') }}</th>
                  <th>{{ t('admin.participants.reviewsPosted') }}</th>
                  <th class="text-right px-4">{{ t('admin.table.actions') }}</th>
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
                  <td class="font-black text-primary">
                    {{
                      t('admin.participants.reviewsCount', { count: getUserReviewCount(part.id) })
                    }}
                  </td>
                  <td class="text-right px-4">
                    <button
                      v-if="part.id !== authStore.user?.id"
                      class="btn btn-xs btn-error"
                      :title="t('admin.participants.deleteTitle')"
                      :aria-label="t('admin.participants.deleteAria', { name: part.name })"
                      @click="openDeleteUserModal(part.id, part.name)"
                    >
                      <TrashIcon class="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
                <tr v-if="authStore.participants.length === 0">
                  <td colspan="5" class="text-center py-8 text-base-content/60 text-sm">
                    {{ t('admin.participants.empty') }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <ConfirmDialog
      :open="!!beerToDelete"
      :title="t('admin.deleteBeerModal.title')"
      :message="t('admin.deleteBeerModal.message', { name: beerToDelete?.name ?? '' })"
      :confirm-label="t('admin.deleteBeerModal.confirm')"
      :loading="deletingBeer"
      @confirm="confirmDeleteBeer"
      @cancel="beerToDelete = null"
    />

    <ConfirmDialog
      :open="!!userToDelete"
      :title="t('admin.participants.deleteModalTitle')"
      :message="t('admin.participants.deleteModalMessage', { name: userToDelete?.name ?? '' })"
      :confirm-label="t('admin.participants.deleteConfirm')"
      :loading="deletingUser"
      @confirm="confirmDeleteUser"
      @cancel="userToDelete = null"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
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

const { t } = useI18n();
const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();
const authStore = useAuthStore();

const activeTab = ref<'beers' | 'users'>('beers');
const creatingUser = ref<boolean>(false);

const beerToDelete = ref<{ id: string; name: string } | null>(null);
const deletingBeer = ref<boolean>(false);

function openDeleteBeerModal(beer: { id: string; name: string }) {
  beerToDelete.value = beer;
}

async function confirmDeleteBeer() {
  if (!beerToDelete.value) return;
  deletingBeer.value = true;
  const name = beerToDelete.value.name;
  const id = beerToDelete.value.id;

  try {
    await beersStore.deleteBeer(id);
    showToast(t('admin.deleteBeerModal.deletedToast', { name }), 'success');
  } catch (err: unknown) {
    showToast(err instanceof Error ? err.message : t('admin.deleteBeerModal.deleteError'), 'error');
  } finally {
    deletingBeer.value = false;
    beerToDelete.value = null;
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

  try {
    await authStore.createParticipant({
      name: newUser.name,
      email: newUser.email.trim().toLowerCase(),
      role: 'user',
    });
    showToast(t('admin.invite.invitedToast', { name: newUser.name }), 'success');
    newUser.name = '';
    newUser.email = '';
  } catch (err: unknown) {
    showToast(err instanceof Error ? err.message : t('admin.invite.createError'), 'error');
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
      showToast(t('admin.participants.deletedToast', { name: userToDelete.value.name }), 'info');
    } else {
      showToast(t('admin.participants.deleteError'), 'error');
    }
  } finally {
    deletingUser.value = false;
    userToDelete.value = null;
  }
}
</script>
