<template>
  <div
    v-if="toasts.length > 0"
    class="toast toast-top toast-end z-50 mt-16 sm:mt-20 max-w-sm"
    role="status"
    aria-live="polite"
  >
    <TransitionGroup name="toast-fade">
      <div
        v-for="item in toasts"
        :key="item.id"
        class="alert shadow-2xl border text-sm font-semibold py-3 px-4"
        :class="alertClass(item.type)"
      >
        <span class="flex-1">{{ item.message }}</span>
        <button
          type="button"
          class="btn btn-ghost btn-xs btn-circle"
          :aria-label="t('common.dismissNotification')"
          @click="dismissToast(item.id)"
        >
          ✕
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useToast, type ToastType } from '@/composables/useToast';

const { t } = useI18n();
const { toasts, dismissToast } = useToast();

function alertClass(type: ToastType): string {
  switch (type) {
    case 'error':
      return 'alert-error border-error/40';
    case 'warning':
      return 'alert-warning border-warning/40 text-neutral-950';
    case 'info':
      return 'alert-info border-info/40 text-neutral-950';
    default:
      return 'alert-success border-success/40 text-neutral-950';
  }
}
</script>

<style scoped>
.toast-fade-enter-active,
.toast-fade-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.98);
}
</style>
