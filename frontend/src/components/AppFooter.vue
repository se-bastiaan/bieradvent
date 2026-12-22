<template>
  <footer class="mt-auto border-t border-base-content/10 bg-base-200/70 backdrop-blur-sm">
    <div
      class="footer sm:footer-horizontal items-center justify-between gap-3 max-w-7xl mx-auto px-4 sm:px-6 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-xs text-base-content/70"
    >
      <aside class="flex items-center gap-2.5">
        <span
          class="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/25 flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <BrandMascot class="w-4 h-4" />
        </span>
        <span class="font-bold text-base-content/80">{{ brandConfig.name }}</span>
      </aside>

      <nav
        :aria-label="t('footer.navAria')"
        class="flex flex-wrap items-center justify-center sm:justify-end gap-2"
      >
        <button
          type="button"
          class="btn btn-ghost btn-xs rounded-full border border-base-content/15 hover:border-amber-500/40 hover:bg-amber-500/10 gap-1.5 font-semibold text-base-content/80 hover:text-amber-300"
          :aria-label="t('footer.licenseAria')"
          @click="openModal"
        >
          <ScaleIcon class="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
          <span>AGPL-3.0</span>
        </button>

        <a
          v-if="resolvedSourceUrl"
          :href="resolvedSourceUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-xs rounded-full bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-400/60 text-amber-300 hover:text-amber-200 gap-1.5 font-bold"
        >
          <CodeBracketIcon class="w-3.5 h-3.5" aria-hidden="true" />
          <span>{{ t('footer.sourceCode') }}</span>
          <ArrowTopRightOnSquareIcon class="w-3 h-3 opacity-75" aria-hidden="true" />
        </a>
      </nav>
    </div>

    <dialog
      ref="dialogRef"
      class="modal modal-bottom sm:modal-middle"
      aria-labelledby="source-modal-title"
      @close="handleDialogClose"
    >
      <div
        class="modal-box glass-panel border border-amber-500/25 shadow-2xl rounded-3xl p-6 max-w-md space-y-4"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-start gap-3">
            <div
              class="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <CodeBracketIcon class="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3
                id="source-modal-title"
                class="font-display font-black text-lg text-white leading-tight"
              >
                {{ t('footer.modal.title') }}
              </h3>
              <span class="badge badge-warning badge-outline badge-xs font-bold mt-1">
                {{ t('footer.modal.licenseBadge') }}
              </span>
            </div>
          </div>

          <button
            type="button"
            class="btn btn-ghost btn-sm btn-circle shrink-0"
            :aria-label="t('common.close')"
            @click="closeModal"
          >
            <XMarkIcon class="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p class="text-sm text-base-content/85 leading-relaxed">
          {{ t('footer.modal.description', { brand: brandConfig.name }) }}
        </p>

        <div v-if="resolvedSourceUrl" class="space-y-1.5">
          <p class="text-[11px] font-bold uppercase tracking-wider text-base-content/60">
            {{ t('footer.modal.locationLabel') }}
          </p>
          <div
            class="bg-base-300/90 border border-amber-500/20 rounded-xl px-3 py-2.5 flex items-center gap-2"
          >
            <code
              class="font-mono text-xs text-amber-200 truncate flex-1"
              :title="resolvedSourceUrl"
              >{{ displaySourceUrl }}</code
            >
            <button
              type="button"
              class="btn btn-ghost btn-xs rounded-lg gap-1 shrink-0"
              :class="{
                'text-success': copyState === 'copied',
                'text-error': copyState === 'error',
                'text-base-content/80 hover:text-amber-200': copyState === 'idle',
              }"
              @click="copySourceUrl"
            >
              <CheckIcon v-if="copyState === 'copied'" class="w-3.5 h-3.5" aria-hidden="true" />
              <ClipboardDocumentIcon v-else class="w-3.5 h-3.5" aria-hidden="true" />
              <span>{{ copyLabel }}</span>
            </button>
          </div>
          <!-- Inline status keeps screen-reader feedback inside the dialog top layer -->
          <span class="sr-only" role="status" aria-live="polite">
            {{ copyState === 'idle' ? '' : copyLabel }}
          </span>
        </div>

        <p class="text-xs text-base-content/65 leading-relaxed">
          {{ t('footer.modal.brandAssetsNote') }}
        </p>

        <div class="modal-action flex-wrap justify-between gap-2 pt-1 mt-0">
          <a
            :href="AGPL_LICENSE_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-ghost btn-sm rounded-xl gap-1.5 text-base-content/80 hover:text-amber-300"
          >
            <ScaleIcon class="w-4 h-4" aria-hidden="true" />
            <span>{{ t('footer.modal.readLicense') }}</span>
          </a>

          <a
            v-if="resolvedSourceUrl"
            :href="resolvedSourceUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-primary btn-sm rounded-xl font-black text-neutral-950 gap-1.5 shadow-md"
          >
            <span>{{ t('footer.modal.viewSource') }}</span>
            <ArrowTopRightOnSquareIcon class="w-4 h-4" aria-hidden="true" />
          </a>
          <button
            v-else
            type="button"
            class="btn btn-primary btn-sm rounded-xl font-black text-neutral-950"
            @click="closeModal"
          >
            {{ t('common.close') }}
          </button>
        </div>
      </div>

      <form method="dialog" class="modal-backdrop">
        <button type="submit">{{ t('common.close') }}</button>
      </form>
    </dialog>
  </footer>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  ArrowTopRightOnSquareIcon,
  CheckIcon,
  ClipboardDocumentIcon,
  CodeBracketIcon,
  ScaleIcon,
  XMarkIcon,
} from '@heroicons/vue/24/outline';
import BrandMascot from '@/components/BrandMascot.vue';
import { brandConfig } from '@/services/brand';
import {
  AGPL_LICENSE_URL,
  SOURCE_URL,
  formatSourceDisplayUrl,
  resolveSourceUrl,
} from '@/services/source';

const props = withDefaults(
  defineProps<{
    sourceUrl?: string | null;
  }>(),
  {
    sourceUrl: SOURCE_URL,
  },
);

const { t } = useI18n();
const dialogRef = ref<HTMLDialogElement | null>(null);
const copyState = ref<'idle' | 'copied' | 'error'>('idle');
let copyResetTimer: ReturnType<typeof setTimeout> | null = null;

const resolvedSourceUrl = computed(() => resolveSourceUrl(props.sourceUrl));
const displaySourceUrl = computed(() =>
  resolvedSourceUrl.value ? formatSourceDisplayUrl(resolvedSourceUrl.value) : '',
);
const copyLabel = computed(() => {
  if (copyState.value === 'copied') return t('footer.modal.copied');
  if (copyState.value === 'error') return t('footer.modal.copyFailed');
  return t('footer.modal.copyUrl');
});

function clearCopyTimer() {
  if (copyResetTimer) {
    clearTimeout(copyResetTimer);
    copyResetTimer = null;
  }
}

function openModal() {
  if (dialogRef.value && !dialogRef.value.open) {
    dialogRef.value.showModal();
  }
}

function closeModal() {
  dialogRef.value?.close();
}

function handleDialogClose() {
  clearCopyTimer();
  copyState.value = 'idle';
}

async function copySourceUrl() {
  if (!resolvedSourceUrl.value) return;
  clearCopyTimer();
  try {
    await navigator.clipboard.writeText(resolvedSourceUrl.value);
    copyState.value = 'copied';
  } catch {
    copyState.value = 'error';
  }
  copyResetTimer = setTimeout(() => {
    copyState.value = 'idle';
    copyResetTimer = null;
  }, 2500);
}

onBeforeUnmount(clearCopyTimer);
</script>
