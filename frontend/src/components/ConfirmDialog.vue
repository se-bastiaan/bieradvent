<template>
  <dialog ref="dialogRef" class="modal modal-bottom sm:modal-middle" @close="$emit('cancel')">
    <div class="modal-box bg-base-100 border border-base-content/15 shadow-2xl">
      <h3 class="font-black text-lg text-white">{{ title }}</h3>
      <p class="py-3 text-sm text-base-content/80 leading-relaxed">
        {{ message }}
      </p>
      <div class="modal-action">
        <button type="button" class="btn btn-ghost" :disabled="loading" @click="close">
          {{ cancelLabel || t('common.cancel') }}
        </button>
        <button
          type="button"
          class="btn font-bold"
          :class="confirmClass"
          :disabled="loading"
          @click="$emit('confirm')"
        >
          <span v-if="loading" class="loading loading-spinner loading-xs"></span>
          {{ confirmLabel || t('common.confirm') }}
        </button>
      </div>
    </div>
    <form method="dialog" class="modal-backdrop">
      <button type="submit">{{ t('common.close') }}</button>
    </form>
  </dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    confirmClass?: string;
    loading?: boolean;
  }>(),
  {
    confirmLabel: '',
    cancelLabel: '',
    confirmClass: 'btn-error',
    loading: false,
  },
);

const emit = defineEmits<{
  (e: 'confirm'): void;
  (e: 'cancel'): void;
}>();

const dialogRef = ref<HTMLDialogElement | null>(null);

function close() {
  dialogRef.value?.close();
  emit('cancel');
}

watch(
  () => props.open,
  (isOpen) => {
    if (!dialogRef.value) return;
    if (isOpen && !dialogRef.value.open) {
      dialogRef.value.showModal();
    } else if (!isOpen && dialogRef.value.open) {
      dialogRef.value.close();
    }
  },
);
</script>
