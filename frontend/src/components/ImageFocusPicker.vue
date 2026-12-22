<template>
  <div class="space-y-4 rounded-2xl bg-base-100/80 border border-amber-500/20 p-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h3 class="text-xs font-black text-amber-300 uppercase tracking-wider">
          {{ t('imageFocus.title') }}
        </h3>
        <p class="text-xs text-stone-400 mt-0.5">
          {{ t('imageFocus.subtitle') }}
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          :disabled="isBusy"
          class="btn btn-xs btn-outline border-amber-500/40 text-amber-300 hover:bg-amber-500 hover:text-neutral-950 rounded-lg font-bold gap-1"
          @click="runAutoDetect"
        >
          <span v-if="isBusy" class="loading loading-spinner loading-xs"></span>
          <SparklesIcon v-else class="w-3.5 h-3.5" />
          {{ t('imageFocus.autoDetect') }}
        </button>

        <button
          type="button"
          :disabled="!modelValue || isBusy"
          class="btn btn-xs btn-ghost text-stone-300 hover:text-white rounded-lg font-bold"
          @click="resetFocus"
        >
          {{ t('imageFocus.reset') }}
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <!-- Interactive Focal Point Canvas -->
      <div class="lg:col-span-6 flex flex-col items-center gap-3">
        <div
          ref="stageRef"
          class="relative inline-block overflow-hidden rounded-xl border border-amber-500/30 bg-base-300 cursor-crosshair select-none touch-none shadow-md"
          role="slider"
          tabindex="0"
          :aria-label="t('imageFocus.sliderAria')"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="Math.round(activeFocus.x)"
          :aria-valuetext="
            t('imageFocus.sliderValueText', {
              x: Math.round(activeFocus.x),
              y: Math.round(activeFocus.y),
            })
          "
          @pointerdown="handlePointerDown"
          @pointermove="handlePointerMove"
          @pointerup="handlePointerUp"
          @pointercancel="handlePointerUp"
          @keydown="handleKeyDown"
        >
          <img
            :src="src"
            :alt="t('imageFocus.previewAlt')"
            class="block max-h-72 max-w-full w-auto h-auto pointer-events-none select-none"
            draggable="false"
          />

          <!-- Crosshair Marker -->
          <div
            class="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 transition-transform duration-75"
            :style="{ left: `${activeFocus.x}%`, top: `${activeFocus.y}%` }"
          >
            <div
              class="w-7 h-7 rounded-full border-2 border-amber-400 bg-amber-400/20 shadow-[0_0_0_2px_rgba(0,0,0,0.7)] flex items-center justify-center"
            >
              <div class="w-1.5 h-1.5 rounded-full bg-amber-300 shadow"></div>
            </div>
          </div>
        </div>

        <!-- Zoom Slider -->
        <div class="w-full max-w-xs space-y-1.5">
          <div class="flex items-center justify-between text-xs">
            <label for="beer-image-zoom" class="font-bold text-stone-200">{{
              t('imageFocus.zoomLabel')
            }}</label>
            <span class="badge badge-neutral badge-xs tabular-nums text-amber-300">
              {{ activeFocus.zoom.toFixed(2) }}×
            </span>
          </div>
          <input
            id="beer-image-zoom"
            type="range"
            :min="MIN_IMAGE_ZOOM"
            :max="MAX_IMAGE_ZOOM"
            step="0.05"
            :value="activeFocus.zoom"
            :style="{ '--range-pct': zoomProgress }"
            class="range range-primary range-xs w-full"
            @input="handleZoomInput"
          />
          <p class="text-[11px] text-stone-400 text-center">
            <template v-if="modelValue">
              {{
                t('imageFocus.customFocus', {
                  x: Math.round(activeFocus.x),
                  y: Math.round(activeFocus.y),
                })
              }}
            </template>
            <template v-else>{{ t('imageFocus.defaultFraming') }}</template>
          </p>
        </div>
      </div>

      <!-- Live Miniature Previews -->
      <div class="lg:col-span-6 space-y-3">
        <p class="text-[11px] font-bold uppercase tracking-wider text-stone-400">
          {{ t('imageFocus.livePreviewTitle') }}
        </p>

        <div class="flex flex-wrap items-end gap-4">
          <!-- Mobile Card Thumbnail -->
          <div class="space-y-1">
            <div
              class="w-20 h-24 rounded-xl overflow-hidden bg-base-300 border border-amber-500/25 shadow"
            >
              <img
                :src="src"
                :alt="t('imageFocus.mobileCardAlt')"
                class="w-full h-full object-cover object-[50%_65%]"
                :style="previewStyle"
              />
            </div>
            <p class="text-[10px] font-semibold text-stone-400 text-center">
              {{ t('imageFocus.mobileCard') }}
            </p>
          </div>

          <!-- Desktop Card Thumbnail -->
          <div class="space-y-1">
            <div
              class="w-28 h-28 rounded-xl overflow-hidden bg-base-300 border border-amber-500/25 shadow"
            >
              <img
                :src="src"
                :alt="t('imageFocus.desktopCardAlt')"
                class="w-full h-full object-cover object-[50%_65%]"
                :style="previewStyle"
              />
            </div>
            <p class="text-[10px] font-semibold text-stone-400 text-center">
              {{ t('imageFocus.desktopCard') }}
            </p>
          </div>

          <!-- Today Hero Preview -->
          <div class="space-y-1">
            <div
              class="w-36 h-24 rounded-xl overflow-hidden bg-base-300 border border-amber-500/25 shadow"
            >
              <img
                :src="src"
                :alt="t('imageFocus.todayHeroAlt')"
                class="w-full h-full object-cover object-[50%_65%]"
                :style="previewStyle"
              />
            </div>
            <p class="text-[10px] font-semibold text-stone-400 text-center">
              {{ t('imageFocus.todayHero') }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { SparklesIcon } from '@heroicons/vue/24/outline';
import type { BeerImageFocus } from '@/types';
import {
  DEFAULT_IMAGE_FOCUS,
  MIN_IMAGE_ZOOM,
  MAX_IMAGE_ZOOM,
  detectImageFocus,
  getBeerImageStyle,
  normalizeImageFocus,
} from '@/services/imageFocus';

const props = defineProps<{
  src: string;
  modelValue: BeerImageFocus | null;
  detecting?: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: BeerImageFocus | null];
}>();

const { t } = useI18n();
const stageRef = ref<HTMLElement | null>(null);
const isDragging = ref(false);
const localDetecting = ref(false);

const isBusy = computed(() => Boolean(props.detecting || localDetecting.value));

const activeFocus = computed<BeerImageFocus>(() => {
  return normalizeImageFocus(props.modelValue) ?? DEFAULT_IMAGE_FOCUS;
});

const zoomProgress = computed(() =>
  Math.min(
    1,
    Math.max(0, (activeFocus.value.zoom - MIN_IMAGE_ZOOM) / (MAX_IMAGE_ZOOM - MIN_IMAGE_ZOOM)),
  ),
);

const previewStyle = computed(() => getBeerImageStyle(props.modelValue));

function updateFromPointerEvent(e: PointerEvent) {
  const stage = stageRef.value;
  if (!stage) return;
  const rect = stage.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const rawX = ((e.clientX - rect.left) / rect.width) * 100;
  const rawY = ((e.clientY - rect.top) / rect.height) * 100;

  const next = normalizeImageFocus({
    x: rawX,
    y: rawY,
    zoom: activeFocus.value.zoom,
  });
  if (next) {
    emit('update:modelValue', next);
  }
}

function handlePointerDown(e: PointerEvent) {
  isDragging.value = true;
  (e.currentTarget as HTMLElement | null)?.setPointerCapture?.(e.pointerId);
  updateFromPointerEvent(e);
}

function handlePointerMove(e: PointerEvent) {
  if (!isDragging.value) return;
  updateFromPointerEvent(e);
}

function handlePointerUp(e: PointerEvent) {
  if (!isDragging.value) return;
  isDragging.value = false;
  (e.currentTarget as HTMLElement | null)?.releasePointerCapture?.(e.pointerId);
}

function handleKeyDown(e: KeyboardEvent) {
  const step = e.shiftKey ? 5 : 2;
  let dx = 0;
  let dy = 0;
  if (e.key === 'ArrowLeft') dx = -step;
  else if (e.key === 'ArrowRight') dx = step;
  else if (e.key === 'ArrowUp') dy = -step;
  else if (e.key === 'ArrowDown') dy = step;
  else return;

  e.preventDefault();
  const next = normalizeImageFocus({
    x: activeFocus.value.x + dx,
    y: activeFocus.value.y + dy,
    zoom: activeFocus.value.zoom,
  });
  if (next) {
    emit('update:modelValue', next);
  }
}

function handleZoomInput(e: Event) {
  const input = e.target as HTMLInputElement;
  const zoom = parseFloat(input.value);
  const next = normalizeImageFocus({
    x: activeFocus.value.x,
    y: activeFocus.value.y,
    zoom,
  });
  if (next) {
    emit('update:modelValue', next);
  }
}

async function runAutoDetect() {
  if (!props.src) return;
  localDetecting.value = true;
  try {
    const detected = await detectImageFocus(props.src);
    emit('update:modelValue', detected);
  } finally {
    localDetecting.value = false;
  }
}

function resetFocus() {
  emit('update:modelValue', null);
}
</script>
