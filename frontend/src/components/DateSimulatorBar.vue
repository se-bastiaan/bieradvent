<template>
  <div
    class="alert bg-base-200 border-b border-warning/30 rounded-none text-xs py-2 px-4 shadow-lg sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3"
  >
    <div class="flex items-center gap-2">
      <span class="relative flex h-2.5 w-2.5">
        <span
          class="animate-ping absolute inline-flex h-full w-full rounded-full bg-warning opacity-75"
        ></span>
        <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-warning"></span>
      </span>
      <span
        class="font-black text-warning uppercase tracking-wider flex items-center gap-1.5 text-xs"
      >
        <AdjustmentsHorizontalIcon class="w-4 h-4" />
        {{ t('simulator.label') }}
      </span>
      <span class="badge badge-warning badge-sm font-black text-neutral-950">
        {{ formattedEffectiveDate }}
      </span>
      <span class="text-base-content/70 hidden sm:inline text-[11px]">
        {{ t('simulator.doorsUnlocked', { count: unlockedCount, total: totalCount }) }}
      </span>
    </div>

    <div class="flex items-center flex-wrap gap-1.5">
      <span class="text-base-content/60 text-[11px] mr-1 hidden md:inline font-semibold">{{
        t('simulator.presets')
      }}</span>
      <div class="join">
        <button
          type="button"
          class="btn btn-xs join-item font-bold"
          :class="
            !beersStore.isSimulationActive
              ? 'btn-success text-neutral-950 shadow-sm'
              : 'btn-ghost border border-base-content/15'
          "
          :title="t('simulator.liveTitle')"
          @click="beersStore.resetSimulation()"
        >
          {{ t('simulator.live') }}
        </button>
        <button
          v-for="preset in presets"
          :key="preset.value"
          class="btn btn-xs join-item font-bold"
          :class="
            beersStore.simulatedDate === preset.value && beersStore.isSimulationActive
              ? 'btn-warning text-neutral-950'
              : 'btn-ghost border border-base-content/15'
          "
          @click="setPreset(preset.value)"
        >
          {{ preset.label }}
        </button>
      </div>

      <input
        type="date"
        :value="beersStore.simulatedDate"
        :min="`${simulatorYear}-12-01`"
        :max="`${simulatorYear}-12-25`"
        class="input input-xs input-bordered bg-base-100 border-warning/40 text-warning w-32 focus:border-warning font-bold rounded-lg ml-1"
        @change="handleDateChange"
      />

      <template v-if="isDev && brandConfig.wrapped">
        <div class="divider divider-horizontal mx-0 hidden sm:flex"></div>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            class="btn btn-xs font-bold gap-1 rounded-lg transition-all"
            :class="
              beersStore.forceWrapped
                ? 'btn-warning text-neutral-950 shadow-sm'
                : 'btn-ghost border border-base-content/15 text-base-content/80'
            "
            :title="t('simulator.forceWrappedTitle')"
            @click="beersStore.toggleForceWrapped()"
          >
            <SparklesIcon class="w-3.5 h-3.5" />
            <span>{{ t('simulator.forceWrappedLabel') }}</span>
            <span
              class="badge badge-xs font-black"
              :class="beersStore.forceWrapped ? 'badge-neutral text-amber-400' : 'badge-ghost'"
            >
              {{ beersStore.forceWrapped ? t('common.on') : t('common.off') }}
            </span>
          </button>

          <router-link
            v-if="beersStore.forceWrapped && route.path !== '/wrapped'"
            to="/wrapped"
            class="btn btn-xs btn-outline btn-warning font-bold hidden sm:inline-flex gap-1"
          >
            {{ t('simulator.view') }} &rarr;
          </router-link>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import { useBeersStore } from '@/stores/beers';
import { getWrappedYear } from '@/services/dates';
import { brandConfig } from '@/services/brand';
import { getIntlLocale } from '@/i18n';
import { AdjustmentsHorizontalIcon, SparklesIcon } from '@heroicons/vue/24/outline';

const { t } = useI18n();
const route = useRoute();
const beersStore = useBeersStore();
const isDev = import.meta.env.DEV;

const simulatorYear = computed(() => getWrappedYear(beersStore.beers));

const presets = computed(() => {
  const y = simulatorYear.value;
  return [
    { label: '1 Nov', value: `${y}-11-01` },
    { label: '1 Dec', value: `${y}-12-01` },
    { label: '5 Dec', value: `${y}-12-05` },
    { label: '12 Dec', value: `${y}-12-12` },
    { label: '24 Dec', value: `${y}-12-24` },
    { label: '25 Dec', value: `${y}-12-25` },
  ];
});

const formattedEffectiveDate = computed(() => {
  const dateStr = beersStore.effectiveDate.toLocaleString(getIntlLocale(), {
    day: 'numeric',
    month: 'long',
  });
  return beersStore.isSimulationActive ? dateStr : t('simulator.liveDate', { date: dateStr });
});

const totalCount = computed(() => beersStore.beers.length);

const unlockedCount = computed(
  () => beersStore.beers.filter((b) => beersStore.isBeerRevealed(b)).length,
);

function setPreset(dateStr: string) {
  beersStore.setSimulatedDate(dateStr);
}

function handleDateChange(event: Event) {
  const value = (event.target as HTMLInputElement).value;
  if (value) beersStore.setSimulatedDate(value);
}
</script>
