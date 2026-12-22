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
  // Proactively refresh auth token in background to extend 30-day session
  const refreshed = await authStore.refreshAuth();
  const tasks: Promise<unknown>[] = [];
  if (beersStore.beers.length === 0 || refreshed) {
    tasks.push(beersStore.fetchBeers());
  }
  if (authStore.isAuthenticated) {
    tasks.push(reviewsStore.fetchUserReviews());
  }
  if (tasks.length > 0) {
    await Promise.all(tasks);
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
