<template>
  <div class="min-h-screen flex flex-col bg-base-300 text-base-content font-sans">
    <DateSimulatorBar v-if="DateSimulatorBar" />

    <!-- Main Navigation Bar -->
    <Navbar />

    <!-- Main Content View -->
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-12">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <!-- Festive Craft Beer Footer -->
    <Footer />

    <ChangePasswordModal />
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent, onMounted } from 'vue';
import Navbar from '@/components/Navbar.vue';
import Footer from '@/components/Footer.vue';
import ChangePasswordModal from '@/components/ChangePasswordModal.vue';
import { useAuthStore } from '@/stores/auth';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';

const authStore = useAuthStore();
const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();
const DateSimulatorBar = import.meta.env.DEV
  ? defineAsyncComponent(() => import('@/components/DateSimulatorBar.vue'))
  : null;

onMounted(async () => {
  authStore.init();
  await beersStore.fetchBeers();
  await reviewsStore.fetchAllReviews();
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
