<template>
  <div class="max-w-md mx-auto py-8">
    <div class="glass-panel p-6 sm:p-8 rounded-3xl border border-amber-500/20 shadow-2xl space-y-6">
      <!-- Mascot & Header -->
      <div class="text-center">
        <div
          class="w-14 h-14 rounded-3xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-300 flex items-center justify-center text-3xl mx-auto mb-3 shadow-lg shadow-amber-500/20"
        >
          <HedgehogIcon pose="tasting" class="h-9 w-9" />
        </div>
        <h1 class="text-2xl font-black text-amber-200">Inloggen</h1>
        <p class="text-xs text-neutral-content/70 mt-1">
          {{
            step === 'email'
              ? 'Log in met een eenmalige verificatiecode'
              : 'Voer je verificatiecode in'
          }}
        </p>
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

      <!-- Step 1: Request OTP Email -->
      <form v-if="step === 'email'" class="space-y-4" @submit.prevent="handleSendOTP">
        <div>
          <label
            for="login-email"
            class="block text-xs font-bold text-neutral-content/70 uppercase tracking-wider mb-1.5"
          >
            E-mailadres
          </label>
          <input
            id="login-email"
            ref="emailInputRef"
            v-model="email"
            type="email"
            required
            autocomplete="email"
            placeholder="jouw@email.nl"
            :disabled="authStore.loading"
            class="input input-sm sm:input-md w-full bg-neutral/60 border-amber-500/20 focus:border-amber-400 rounded-xl text-xs sm:text-sm"
          />
        </div>

        <div v-if="localError || authStore.error" class="alert alert-error text-xs rounded-xl py-2">
          <span>{{ localError || authStore.error }}</span>
        </div>

        <button
          type="submit"
          :disabled="!email.trim() || authStore.loading"
          class="btn btn-primary w-full rounded-xl font-bold text-black shadow-lg disabled:shadow-none shadow-amber-500/20 mt-2"
        >
          <span v-if="authStore.loading" class="loading loading-spinner loading-xs"></span>
          <span v-else>Inlogcode sturen</span>
        </button>
      </form>

      <!-- Step 2: Verify OTP Code -->
      <form v-else class="space-y-4" @submit.prevent="handleVerifyOTP">
        <div class="text-center text-xs text-neutral-content/80">
          We hebben een verificatiecode gestuurd naar
          <span class="font-bold text-amber-300">{{ email }}</span>.
        </div>

        <div>
          <label
            for="login-otp"
            class="block text-xs font-bold text-neutral-content/70 uppercase tracking-wider mb-1.5 text-center"
          >
            Verificatiecode
          </label>
          <input
            id="login-otp"
            ref="codeInputRef"
            v-model="code"
            type="text"
            inputmode="numeric"
            autocomplete="one-time-code"
            required
            placeholder="12345678"
            :disabled="authStore.loading"
            class="input input-lg w-full bg-neutral/60 border-amber-500/20 focus:border-amber-400 rounded-xl text-center text-2xl font-mono tracking-widest text-amber-200"
            @input="handleCodeInput"
          />
        </div>

        <div v-if="localError || authStore.error" class="alert alert-error text-xs rounded-xl py-2">
          <span>{{ localError || authStore.error }}</span>
        </div>

        <button
          type="submit"
          :disabled="!code.trim() || authStore.loading"
          class="btn btn-primary w-full rounded-xl font-bold text-black shadow-lg shadow-amber-500/20 disabled:shadow-none mt-2"
        >
          <span v-if="authStore.loading" class="loading loading-spinner loading-xs"></span>
          <span v-else>Inloggen</span>
        </button>

        <div class="flex items-center justify-between pt-2 text-xs">
          <button
            type="button"
            class="link link-hover text-amber-400/80 hover:text-amber-300 disabled:opacity-50 disabled:no-underline"
            :disabled="authStore.loading || resendCooldown > 0"
            @click="handleResendOTP"
          >
            {{
              resendCooldown > 0
                ? `Opnieuw versturen (${resendCooldown}s)`
                : 'Code opnieuw versturen'
            }}
          </button>
          <button
            type="button"
            class="link link-hover text-neutral-content/60 hover:text-neutral-content/90"
            @click="resetToEmail"
          >
            Ander e-mailadres
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter, useRoute } from 'vue-router';
import { InformationCircleIcon } from '@heroicons/vue/24/outline';
import HedgehogIcon from '@/components/HedgehogIcon.vue';
import { useToast } from '@/composables/useToast';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();
const { showToast } = useToast();

type Step = 'email' | 'code';
const step = ref<Step>('email');
const email = ref('');
const code = ref('');
const otpId = ref('');
const localError = ref<string | null>(null);
const resendCooldown = ref(0);
let resendTimer: ReturnType<typeof setInterval> | null = null;

const emailInputRef = ref<HTMLInputElement | null>(null);
const codeInputRef = ref<HTMLInputElement | null>(null);

function isValidEmail(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

function getSafeRedirect(raw: unknown): string {
  if (typeof raw === 'string' && raw.startsWith('/') && !raw.startsWith('//')) {
    return raw;
  }
  return '/';
}

function startResendCooldown() {
  if (resendTimer) clearInterval(resendTimer);
  resendCooldown.value = 30;
  resendTimer = setInterval(() => {
    resendCooldown.value -= 1;
    if (resendCooldown.value <= 0 && resendTimer) {
      clearInterval(resendTimer);
      resendTimer = null;
    }
  }, 1000);
}

async function handleSendOTP() {
  localError.value = null;
  authStore.error = null;

  if (!isValidEmail(email.value)) {
    localError.value = 'Vul een geldig e-mailadres in.';
    return;
  }

  try {
    const receivedOtpId = await authStore.sendOTP(email.value.trim().toLowerCase());
    otpId.value = receivedOtpId;
    step.value = 'code';
    startResendCooldown();
    await nextTick();
    codeInputRef.value?.focus();
  } catch {
    // Error is set in authStore
    localError.value =
      authStore.error || 'Er is een fout opgetreden bij het aanvragen van de code.';
  }
}

async function handleResendOTP() {
  if (resendCooldown.value > 0 || authStore.loading) return;
  await handleSendOTP();
  if (!localError.value) {
    showToast('Nieuwe verificatiecode verstuurd!', 'info');
  }
}

function handleCodeInput() {
  localError.value = null;
  // Strip whitespace/non-digits so pasted codes like "1234 5678" work seamlessly
  const digitsOnly = code.value.replace(/\D/g, '').slice(0, 8);
  if (digitsOnly !== code.value) {
    code.value = digitsOnly;
  }
  if (digitsOnly.length === 8 && !authStore.loading) {
    void handleVerifyOTP();
  }
}

async function handleVerifyOTP() {
  localError.value = null;
  authStore.error = null;

  const trimmedCode = code.value.replace(/\D/g, '').trim();
  if (!trimmedCode) {
    localError.value = 'Vul de verificatiecode in.';
    return;
  }

  const ok = await authStore.verifyOTP(otpId.value, trimmedCode);
  if (ok) {
    router.push(getSafeRedirect(route.query.redirect));
  } else {
    localError.value = authStore.error || 'Ongeldige code. Probeer het opnieuw.';
    await nextTick();
    codeInputRef.value?.focus();
    codeInputRef.value?.select();
  }
}

function resetToEmail() {
  step.value = 'email';
  code.value = '';
  otpId.value = '';
  localError.value = null;
  authStore.error = null;
  resendCooldown.value = 0;
  if (resendTimer) {
    clearInterval(resendTimer);
    resendTimer = null;
  }
  nextTick(() => {
    emailInputRef.value?.focus();
  });
}

onBeforeUnmount(() => {
  if (resendTimer) clearInterval(resendTimer);
});

onMounted(() => {
  if (authStore.isAuthenticated) {
    router.push('/');
  }
});
</script>
