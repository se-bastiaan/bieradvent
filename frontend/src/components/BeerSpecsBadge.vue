<template>
  <!-- DaisyUI Stats Component for Beer Specifications -->
  <div
    class="stats stats-vertical sm:stats-horizontal shadow bg-base-100 border border-base-content/10 w-full overflow-hidden"
  >
    <!-- ABV -->
    <div class="stat py-3 px-4 text-center sm:text-left">
      <div class="stat-title text-[11px] font-bold uppercase tracking-wider text-base-content/60">
        Alcohol
      </div>
      <div class="stat-value text-warning text-lg sm:text-xl font-black">{{ abv }}%</div>
      <div class="stat-desc font-semibold text-[10px] text-base-content/50">ABV Volume</div>
    </div>

    <!-- IBU -->
    <div class="stat py-3 px-4 text-center sm:text-left">
      <div class="stat-title text-[11px] font-bold uppercase tracking-wider text-base-content/60">
        Bitterheid
      </div>
      <div class="stat-value text-base-content text-lg sm:text-xl font-black">
        {{ ibu || '—' }}
      </div>
      <div class="stat-desc font-semibold text-[10px] text-base-content/50">IBU Waarde</div>
    </div>

    <!-- EBC -->
    <div class="stat py-3 px-4 text-center sm:text-left">
      <div class="stat-title text-[11px] font-bold uppercase tracking-wider text-base-content/60">
        Kleur
      </div>
      <div class="stat-value text-base-content text-lg sm:text-xl font-black">
        {{ ebc || '—' }}

        <div
          v-if="ebc"
          class="w-4 h-4 rounded-4xl inline-block ml-1"
          :style="{ background: convertEbcToHex(ebc) }"
        ></div>
      </div>
      <div class="stat-desc font-semibold text-[10px] text-base-content/50">EBC Schaal</div>
    </div>

    <!-- Serving Temp -->
    <div class="stat py-3 px-4 text-center sm:text-left">
      <div class="stat-title text-[11px] font-bold uppercase tracking-wider text-base-content/60">
        Schenktemp.
      </div>
      <div class="stat-value text-warning text-sm sm:text-base font-bold truncate">
        {{ servingTemp || '8-10 °C' }}
      </div>
      <div class="stat-desc font-semibold text-[10px] text-base-content/50">Optimaal</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { convertEbcToHex } from '@/services/ebcColor.ts';

defineProps<{
  abv: number;
  ibu?: number;
  ebc?: number;
  servingTemp?: string;
}>();
</script>
