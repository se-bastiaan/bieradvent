<template>
  <!-- DaisyUI Alert / Toolbar Component for Date Simulator -->
  <div class="alert bg-base-200 border-b border-warning/30 rounded-none text-xs py-2 px-4 shadow-lg sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3">
    <!-- Left: Status & Info -->
    <div class="flex items-center gap-2">
      <span class="relative flex h-2.5 w-2.5">
        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-warning opacity-75"></span>
        <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-warning"></span>
      </span>
      <span class="font-black text-warning uppercase tracking-wider flex items-center gap-1.5 text-xs">
        <AdjustmentsHorizontalIcon class="w-4 h-4" />
        Advent Test Simulator:
      </span>
      <span class="badge badge-warning badge-sm font-black text-neutral-950">
        {{ formattedEffectiveDate }}
      </span>
      <span class="text-base-content/70 hidden sm:inline text-[11px]">
        ({{ unlockedCount }}/24 deuren ontgrendeld)
      </span>
    </div>

    <!-- Right: DaisyUI Join Component with Presets -->
    <div class="flex items-center flex-wrap gap-1.5">
      <span class="text-base-content/60 text-[11px] mr-1 hidden md:inline font-semibold">Presets:</span>
      <div class="join">
        <button
          @click="setPreset('2026-12-01')"
          class="btn btn-xs join-item font-bold"
          :class="beersStore.simulatedDate === '2026-12-01' && beersStore.isSimulationActive ? 'btn-warning text-neutral-950' : 'btn-ghost border border-base-content/15'"
        >
          1 Dec
        </button>
        <button
          @click="setPreset('2026-12-05')"
          class="btn btn-xs join-item font-bold"
          :class="beersStore.simulatedDate === '2026-12-05' && beersStore.isSimulationActive ? 'btn-warning text-neutral-950' : 'btn-ghost border border-base-content/15'"
        >
          5 Dec
        </button>
        <button
          @click="setPreset('2026-12-12')"
          class="btn btn-xs join-item font-bold"
          :class="beersStore.simulatedDate === '2026-12-12' && beersStore.isSimulationActive ? 'btn-warning text-neutral-950' : 'btn-ghost border border-base-content/15'"
        >
          12 Dec
        </button>
        <button
          @click="setPreset('2026-12-24')"
          class="btn btn-xs join-item font-bold"
          :class="beersStore.simulatedDate === '2026-12-24' && beersStore.isSimulationActive ? 'btn-warning text-neutral-950' : 'btn-ghost border border-base-content/15'"
        >
          24 Dec
        </button>
      </div>

      <button
        @click="beersStore.toggleUnlockAll()"
        class="btn btn-xs font-bold rounded-lg"
        :class="beersStore.unlockAllOverride ? 'btn-accent text-neutral-950' : 'btn-outline btn-accent'"
        title="Forceer ontgrendeling van alle deuren voor testen"
      >
        <LockOpenIcon class="w-3.5 h-3.5 mr-1" />
        {{ beersStore.unlockAllOverride ? 'Alles Open' : 'Ontgrendel Alles' }}
      </button>

      <!-- Custom Date Input -->
      <input
        type="date"
        :value="beersStore.simulatedDate"
        @change="handleDateChange"
        min="2026-12-01"
        max="2026-12-25"
        class="input input-xs input-bordered bg-base-100 border-warning/40 text-warning w-32 focus:border-warning font-bold rounded-lg ml-1"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useBeersStore } from '@/stores/beers';
import { AdjustmentsHorizontalIcon, LockOpenIcon } from '@heroicons/vue/24/outline';

const beersStore = useBeersStore();

const formattedEffectiveDate = computed(() => {
  const d = beersStore.effectiveDate;
  return d.toLocaleDateString('nl-NL', {
    day: 'numeric',
    month: 'long',
  });
});

const unlockedCount = computed(() => {
  return beersStore.beers.filter((b) => beersStore.isBeerUnlocked(b)).length;
});

function setPreset(dateStr: string) {
  beersStore.setSimulatedDate(dateStr);
}

function handleDateChange(event: Event) {
  const val = (event.target as HTMLInputElement).value;
  if (val) {
    beersStore.setSimulatedDate(val);
  }
}
</script>
