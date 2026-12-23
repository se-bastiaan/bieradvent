<template>
  <div class="min-h-screen flex flex-col bg-base-300 text-base-content">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:btn focus:btn-primary focus:btn-sm focus:font-bold"
    >
      {{ t('common.skipToContent') }}
    </a>

    <DateSimulatorBar v-if="showDateSimulator" />

    <!-- Main Navigation Bar -->
    <Navbar />

    <!-- Global Toast Notifications -->
    <ToastContainer />

    <!-- Main Content View -->
    <main
      id="main-content"
      class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-10 sm:pb-12"
    >
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <AppFooter />
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import Navbar from '@/components/Navbar.vue';
import AppFooter from '@/components/AppFooter.vue';
import ToastContainer from '@/components/ToastContainer.vue';
import { useAuthStore } from '@/stores/auth';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';

const { t } = useI18n();
const authStore = useAuthStore();
const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();
const DateSimulatorBar = defineAsyncComponent(() => import('@/components/DateSimulatorBar.vue'));
const showDateSimulator = computed(() => import.meta.env.DEV || authStore.isAdmin);

onMounted(async () => {
  // Start token refresh in parallel with initial reads; auth changes re-sync via pb.authStore.onChange
  const beforeAuthKey = authStore.user ? `${authStore.user.id}:${authStore.user.role}` : '';
  const tasks: Promise<unknown>[] = [authStore.refreshAuth()];
  if (beersStore.beers.length === 0) {
    tasks.push(beersStore.fetchBeers());
  }
  if (authStore.isAuthenticated) {
    tasks.push(reviewsStore.fetchUserReviews());
  }
  await Promise.all(tasks);
  const afterAuthKey = authStore.user ? `${authStore.user.id}:${authStore.user.role}` : '';
  if (afterAuthKey !== beforeAuthKey) {
    await beersStore.fetchBeers();
  }
});
</script>

<style>
.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
