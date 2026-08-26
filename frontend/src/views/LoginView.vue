<template>
  <div class="max-w-md mx-auto py-8">
    <div class="glass-panel p-6 sm:p-8 rounded-3xl border border-amber-500/20 shadow-2xl space-y-6">
      <div class="text-center">
        <div
          class="w-14 h-14 rounded-3xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-3xl mx-auto mb-3 shadow-lg shadow-amber-500/20"
        >
          <HedgehogIcon class="h-9 w-9" />
        </div>
        <h1 class="text-2xl font-black text-amber-200">Inloggen</h1>
      </div>

      <!-- Invite-Only Callout -->
      <div
        class="bg-neutral/80 p-3.5 rounded-2xl border border-amber-500/20 text-xs text-neutral-content/80 flex items-start gap-2.5"
      >
        <InformationCircleIcon class="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
        <div>
          <span class="font-bold text-amber-300 block mb-1">Exclusieve deelname</span>
          De adventbox is uitsluitend toegankelijk voor deelnemers met een account.
        </div>
      </div>

      <DevLoginButtons v-if="DevLoginButtons" @login="handleLogin" />

      <!-- Login Form -->
      <form class="space-y-4" @submit.prevent="() => handleLogin()">
        <div>
          <label
            class="block text-xs font-bold text-neutral-content/70 uppercase tracking-wider mb-1.5"
          >
            E-mailadres
          </label>
          <input
            v-model="email"
            type="email"
            required
            placeholder="jouw@email.nl"
            class="input input-sm w-full bg-neutral/60 border-amber-500/20 focus:border-amber-400 rounded-xl text-xs sm:text-sm"
          />
        </div>

        <div>
          <label
            class="block text-xs font-bold text-neutral-content/70 uppercase tracking-wider mb-1.5"
          >
            Wachtwoord
          </label>
          <input
            v-model="password"
            type="password"
            required
            placeholder="••••••••"
            class="input input-sm w-full bg-neutral/60 border-amber-500/20 focus:border-amber-400 rounded-xl text-xs sm:text-sm"
          />
        </div>

        <div v-if="authStore.error" class="alert alert-error text-xs rounded-xl py-2">
          <span>{{ authStore.error }}</span>
        </div>

        <button
          type="submit"
          :disabled="authStore.loading"
          class="btn btn-primary w-full rounded-xl font-bold text-black shadow-lg shadow-amber-500/20 mt-2"
        >
          <span v-if="authStore.loading" class="loading loading-spinner loading-xs"></span>
          <span v-else>Inloggen</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent, onMounted, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter, useRoute } from 'vue-router';
import { InformationCircleIcon } from '@heroicons/vue/24/outline';
import HedgehogIcon from '@/components/HedgehogIcon.vue';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

const email = ref('');
const password = ref('');
const DevLoginButtons = import.meta.env.DEV
  ? defineAsyncComponent(() => import('@/components/DevLoginButtons.vue'))
  : null;

async function handleLogin(demoCredentials?: { email: string; password: string }) {
  if (demoCredentials && demoCredentials.email) {
    email.value = demoCredentials.email;
    password.value = demoCredentials.password;
  }

  const ok = await authStore.login(email.value, password.value);
  if (ok) {
    const target = (route.query.redirect as string) || '/';
    router.push(target);
  }
}

onMounted(async () => {
  if (authStore.isAuthenticated) {
    router.push('/');
  }
});
</script>
