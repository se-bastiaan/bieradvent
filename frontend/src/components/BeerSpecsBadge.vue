<template>
  <!-- Responsive Beer Specifications Grid (2x2 on mobile, 4-across on sm+) -->
  <div
    class="grid grid-cols-2 sm:grid-cols-4 rounded-2xl shadow bg-base-100 border border-base-content/10 w-full overflow-hidden"
  >
    <!-- ABV -->
    <div
      class="py-3 px-3.5 sm:px-4 text-center sm:text-left border-b border-r sm:border-b-0 border-base-content/10"
    >
      <div class="text-[11px] font-bold uppercase tracking-wider text-base-content/60">
        {{ t('specs.alcohol') }}
      </div>
      <div class="text-warning text-lg sm:text-xl font-black leading-tight mt-0.5 tabular-nums">
        {{ abv }}%
      </div>
      <div class="font-semibold text-[10px] text-base-content/50 mt-0.5">ABV</div>
    </div>

    <!-- IBU -->
    <div
      class="py-3 px-3.5 sm:px-4 text-center sm:text-left border-b sm:border-b-0 sm:border-r border-base-content/10"
    >
      <div class="text-[11px] font-bold uppercase tracking-wider text-base-content/60">
        {{ t('specs.bitterness') }}
      </div>
      <div
        class="text-base-content text-lg sm:text-xl font-black leading-tight mt-0.5 tabular-nums"
      >
        {{ ibu || '—' }}
      </div>
      <div class="font-semibold text-[10px] text-base-content/50 mt-0.5">IBU</div>
    </div>

    <!-- EBC -->
    <div class="py-3 px-3.5 sm:px-4 text-center sm:text-left border-r border-base-content/10">
      <div class="text-[11px] font-bold uppercase tracking-wider text-base-content/60">
        {{ t('specs.color') }}
      </div>
      <div
        class="text-base-content text-lg sm:text-xl font-black leading-tight mt-0.5 tabular-nums flex items-center justify-center sm:justify-start gap-1.5"
      >
        <span>{{ ebc || '—' }}</span>
        <span
          v-if="ebc"
          class="w-3.5 h-3.5 rounded-full inline-block shrink-0 ring-1 ring-white/25"
          :style="{ background: convertEbcToHex(ebc) }"
        ></span>
      </div>
      <div class="font-semibold text-[10px] text-base-content/50 mt-0.5">EBC</div>
    </div>

    <!-- Serving Temp -->
    <div class="py-3 px-3.5 sm:px-4 text-center sm:text-left">
      <div class="text-[11px] font-bold uppercase tracking-wider text-base-content/60">
        {{ t('specs.servingTemp') }}
      </div>
      <div class="text-warning text-sm sm:text-base font-bold leading-tight mt-1 truncate">
        {{ servingTemp || '—' }}
      </div>
      <div class="font-semibold text-[10px] text-base-content/50 mt-0.5">
        {{ t('specs.optimal') }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { convertEbcToHex } from '@/services/ebcColor';

const { t } = useI18n();

defineProps<{
  abv: number;
  ibu?: number;
  ebc?: number;
  servingTemp?: string;
}>();
</script>
