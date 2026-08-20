<template>
  <dialog class="modal" :class="{ 'modal-open': isOpen }" :aria-modal="isOpen || undefined">
    <div class="modal-box bg-base-200 border border-base-content/10 shadow-2xl max-w-md">
      <div class="flex items-start gap-3 mb-4">
        <div
          class="w-11 h-11 rounded-2xl bg-warning/15 border border-warning/30 flex items-center justify-center shrink-0"
        >
          <KeyIcon class="w-5 h-5 text-warning" />
        </div>
        <div>
          <h3 class="font-black text-lg text-base-content">Wachtwoord wijzigen</h3>
          <p class="text-xs text-base-content/70 mt-1 leading-relaxed">
            <template v-if="authStore.mustChangePassword">
              Dit is je eerste login. Kies een eigen wachtwoord voordat je verdergaat.
            </template>
            <template v-else>Kies een nieuw wachtwoord voor je account.</template>
          </p>
        </div>
      </div>

      <form class="space-y-3" @submit.prevent="handleSubmit">
        <div v-if="!authStore.canSkipCurrentPassword">
          <label class="label py-1">
            <span
              class="label-text text-xs font-bold uppercase tracking-wider text-base-content/70"
            >
              Huidig wachtwoord
            </span>
          </label>
          <input
            v-model="oldPassword"
            type="password"
            required
            autocomplete="current-password"
            class="input input-sm w-full bg-base-100 border-base-content/20 focus:border-warning rounded-xl"
          />
        </div>

        <div>
          <label class="label py-1">
            <span
              class="label-text text-xs font-bold uppercase tracking-wider text-base-content/70"
            >
              Nieuw wachtwoord
            </span>
          </label>
          <input
            v-model="newPassword"
            type="password"
            required
            minlength="8"
            autocomplete="new-password"
            class="input input-sm w-full bg-base-100 border-base-content/20 focus:border-warning rounded-xl"
          />
        </div>

        <div>
          <label class="label py-1">
            <span
              class="label-text text-xs font-bold uppercase tracking-wider text-base-content/70"
            >
              Bevestig nieuw wachtwoord
            </span>
          </label>
          <input
            v-model="passwordConfirm"
            type="password"
            required
            minlength="8"
            autocomplete="new-password"
            class="input input-sm w-full bg-base-100 border-base-content/20 focus:border-warning rounded-xl"
          />
        </div>

        <div v-if="formError" class="alert alert-error text-xs rounded-xl py-2">
          <span>{{ formError }}</span>
        </div>

        <div class="modal-action mt-4">
          <button
            v-if="!authStore.mustChangePassword"
            type="button"
            class="btn btn-ghost btn-sm rounded-xl"
            :disabled="submitting"
            @click="handleCancel"
          >
            Annuleren
          </button>
          <button
            type="submit"
            class="btn btn-primary btn-sm rounded-xl font-black text-neutral-950"
            :disabled="submitting"
          >
            <span v-if="submitting" class="loading loading-spinner loading-xs"></span>
            <span v-else>Wachtwoord opslaan</span>
          </button>
        </div>
      </form>
    </div>

    <form
      v-if="!authStore.mustChangePassword"
      method="dialog"
      class="modal-backdrop"
      @submit.prevent="handleCancel"
    >
      <button>sluiten</button>
    </form>
  </dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { KeyIcon } from '@heroicons/vue/24/outline';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

const oldPassword = ref('');
const newPassword = ref('');
const passwordConfirm = ref('');
const formError = ref<string | null>(null);
const submitting = ref(false);

const isOpen = computed(() => authStore.changePasswordModalOpen || authStore.mustChangePassword);

watch(isOpen, (open) => {
  if (!open) {
    oldPassword.value = '';
    newPassword.value = '';
    passwordConfirm.value = '';
    formError.value = null;
    submitting.value = false;
  }
});

function handleCancel() {
  authStore.closeChangePasswordModal();
}

async function handleSubmit() {
  formError.value = null;

  if (newPassword.value.length < 8) {
    formError.value = 'Het nieuwe wachtwoord moet minstens 8 tekens lang zijn.';
    return;
  }

  if (newPassword.value !== passwordConfirm.value) {
    formError.value = 'De nieuwe wachtwoorden komen niet overeen.';
    return;
  }

  submitting.value = true;
  try {
    await authStore.changePassword(
      newPassword.value,
      passwordConfirm.value,
      authStore.canSkipCurrentPassword ? undefined : oldPassword.value,
    );
  } catch (err: unknown) {
    formError.value = authStore.passwordChangeErrorMessage(err);
  } finally {
    submitting.value = false;
  }
}
</script>
