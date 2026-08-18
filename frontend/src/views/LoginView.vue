<template>
  <div class="max-w-md mx-auto py-8">
    <div class="glass-panel p-6 sm:p-8 rounded-3xl border border-amber-500/20 shadow-2xl space-y-6">
      <div class="text-center">
        <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-3xl mx-auto mb-3 shadow-lg shadow-amber-500/20">
          🦔
        </div>
        <h1 class="text-2xl font-black text-amber-200">Inloggen</h1>
        <p class="text-xs text-neutral-content/70 mt-1">
          Egel Bier Adventbox Community • Exclusief op Uitnodiging
        </p>
      </div>

      <!-- Invite-Only Callout -->
      <div class="bg-neutral/80 p-3.5 rounded-2xl border border-amber-500/20 text-xs text-neutral-content/80 flex items-start gap-2.5">
        <InformationCircleIcon class="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
        <div>
          <span class="font-bold text-amber-300 block">Exclusieve Deelname</span>
          De adventbox is uitsluitend toegankelijk voor deelnemers met een account van beheerder Chris Jager.
        </div>
      </div>

      <!-- Quick Demo Account Switcher for Instant Testing -->
      <div class="bg-neutral/70 p-4 rounded-2xl border border-amber-500/20 space-y-2">
        <span class="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
          ⚡ 1-Klik Snelle Demo Logins:
        </span>
        <div class="grid grid-cols-1 gap-2">
          <button
            type="button"
            @click="quickLogin('chris@egelbier.nl', 'AdventEgel2026!')"
            class="btn btn-xs btn-outline border-amber-500/30 text-amber-200 hover:bg-amber-500 hover:text-black justify-start normal-case py-1"
          >
            👑 <span class="font-bold">Chris Jager</span> (Bierista / Admin)
          </button>
          <button
            type="button"
            @click="quickLogin('proever@egelbier.nl', 'AdventEgel2026!')"
            class="btn btn-xs btn-outline border-amber-500/30 text-amber-200 hover:bg-amber-500 hover:text-black justify-start normal-case py-1"
          >
            🍺 <span class="font-bold">Tom Proever</span> (Deelnemer)
          </button>
          <button
            type="button"
            @click="quickLogin('emma@egelbier.nl', 'AdventEgel2026!')"
            class="btn btn-xs btn-outline border-amber-500/30 text-amber-200 hover:bg-amber-500 hover:text-black justify-start normal-case py-1"
          >
            🌟 <span class="font-bold">Emma Smaakmaker</span> (Deelnemer)
          </button>
        </div>
      </div>

      <div class="divider text-[11px] text-neutral-content/40 my-1">OF MET E-MAIL & WACHTWOORD</div>

      <!-- Login Form -->
      <form @submit.prevent="handleLogin" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-neutral-content/70 uppercase tracking-wider mb-1.5">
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
          <label class="block text-xs font-bold text-neutral-content/70 uppercase tracking-wider mb-1.5">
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
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter, useRoute } from 'vue-router';
import { InformationCircleIcon } from '@heroicons/vue/24/outline';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

const email = ref('');
const password = ref('');

async function handleLogin() {
  const ok = await authStore.login(email.value, password.value);
  if (ok) {
    const target = (route.query.redirect as string) || '/';
    router.push(target);
  }
}

async function quickLogin(e: string, p: string) {
  email.value = e;
  password.value = p;
  await handleLogin();
}
</script>
