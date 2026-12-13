import { ref } from 'vue';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

const toasts = ref<ToastItem[]>([]);
let nextToastId = 1;

export function useToast() {
  function dismissToast(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  function showToast(message: string, type: ToastType = 'success', durationMs = 3500): number {
    const id = nextToastId++;
    toasts.value = [...toasts.value, { id, message, type }];
    if (durationMs > 0) {
      setTimeout(() => {
        dismissToast(id);
      }, durationMs);
    }
    return id;
  }

  return {
    toasts,
    showToast,
    dismissToast,
  };
}
