<template>
  <div class="bg-base-200/80 rounded-2xl p-3.5 sm:p-4 border border-base-content/10 space-y-3">
    <div class="grid grid-cols-6 sm:grid-cols-8 gap-1.5 sm:gap-2">
      <div
        v-for="(tile, idx) in days"
        :key="`${tile.day}-${idx}`"
        class="heatmap-tile relative aspect-square rounded-lg flex items-center justify-center text-[11px] font-black border transition-transform"
        :class="tileClass(tile)"
        :style="{ animationDelay: `${Math.min(idx * 24, 520)}ms` }"
        :title="tileTitle(tile)"
      >
        <span>{{ tile.day }}</span>
        <span
          v-if="tile.beerCount > 1"
          class="absolute -top-1 -right-1 px-1 rounded-full text-[8px] leading-tight font-black shadow"
          :class="
            tile.inLongestStreak
              ? 'bg-neutral-950 text-amber-300 border border-amber-300/60'
              : 'bg-amber-400 text-neutral-950'
          "
        >
          {{ tile.beerCount }}×
        </span>
      </div>
    </div>

    <div
      class="flex flex-wrap items-center justify-center gap-3 text-[10px] font-bold text-base-content/65 pt-1"
    >
      <span class="inline-flex items-center gap-1.5">
        <span class="w-2.5 h-2.5 rounded-sm bg-amber-400"></span>
        Langste streak
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="w-2.5 h-2.5 rounded-sm bg-emerald-500/70"></span>
        Op tijd
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="w-2.5 h-2.5 rounded-sm bg-base-300 border border-amber-500/30"></span>
        Later geproefd
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AdventDayTile } from '@/types';

defineProps<{
  days: AdventDayTile[];
}>();

function tileClass(tile: AdventDayTile): string {
  if (tile.inLongestStreak) {
    return 'bg-gradient-to-br from-amber-400 to-orange-500 text-neutral-950 border-yellow-200/70 shadow-sm shadow-amber-500/40';
  }
  if (tile.status === 'on-time') {
    return 'bg-emerald-500/25 text-emerald-300 border-emerald-400/45';
  }
  if (tile.status === 'partial') {
    return 'bg-emerald-500/15 text-amber-200 border-amber-400/45';
  }
  if (tile.status === 'late') {
    return 'bg-base-300/90 text-stone-300 border-amber-500/25';
  }
  return 'bg-base-300/40 text-base-content/35 border-dashed border-base-content/15';
}

function tileTitle(tile: AdventDayTile): string {
  const countSuffix =
    tile.beerCount > 1 ? ` (${tile.onTimeCount}/${tile.beerCount} bieren op tijd)` : '';
  if (tile.inLongestStreak) return `Dag ${tile.day}${countSuffix}: op tijd (langste streak)`;
  if (tile.status === 'on-time') return `Dag ${tile.day}${countSuffix}: op de adventdag geproefd`;
  if (tile.status === 'partial') return `Dag ${tile.day}${countSuffix}: deels op tijd geproefd`;
  if (tile.status === 'late') return `Dag ${tile.day}: later geproefd`;
  return `Dag ${tile.day}: niet beoordeeld`;
}
</script>

<style scoped>
.heatmap-tile {
  animation: tile-pop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

@keyframes tile-pop {
  from {
    opacity: 0;
    transform: scale(0.55);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .heatmap-tile {
    animation: none;
  }
}
</style>
