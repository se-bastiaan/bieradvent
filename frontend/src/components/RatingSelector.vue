<template>
  <div class="space-y-4">
    <!-- Big Score Display with DaisyUI Stats Component -->
    <div class="stats bg-base-100 shadow border border-base-content/10 w-full overflow-hidden">
      <div class="stat p-4 flex items-center justify-between">
        <div>
          <div class="stat-title text-xs font-bold uppercase tracking-wider text-base-content/60">
            {{ t('rating.yourScore') }}
          </div>
          <div class="stat-value text-warning text-3xl font-black flex items-baseline gap-1">
            {{ Number(modelValue).toFixed(1) }}
            <span class="text-xs font-normal text-base-content/50">/ 10</span>
          </div>
          <div class="stat-desc font-bold text-xs text-base-content/80 mt-0.5">
            <span aria-hidden="true">{{ scoreTier.emoji }}</span> {{ scoreTier.label }}
          </div>
        </div>

        <!-- DaisyUI Rating Component with mask-star-2 -->
        <div class="stat-figure hidden sm:block" aria-hidden="true">
          <div class="rating rating-md rating-half pointer-events-none">
            <template v-for="i in 10" :key="i">
              <input
                type="radio"
                name="rating-display"
                class="mask mask-star-2 bg-warning"
                :class="i % 2 !== 0 ? 'mask-half-1' : 'mask-half-2'"
                :checked="Math.round(modelValue) === i"
                disabled
              />
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- DaisyUI Range Slider (1 to 10 in steps of 0.5) -->
    <div class="px-1">
      <input
        id="beer-score-slider"
        type="range"
        min="1"
        max="10"
        step="0.5"
        :value="modelValue"
        :style="{ '--range-pct': scoreProgress }"
        :aria-label="t('rating.sliderAria')"
        :aria-valuetext="
          t('rating.sliderValueText', { score: Number(modelValue).toFixed(1), label: scoreTier.label })
        "
        class="range range-warning range-md w-full"
        @input="handleInput"
      />
      <div
        class="w-full hidden sm:flex justify-between text-[10px] px-1 text-base-content/50 mt-1 tabular-nums font-bold"
      >
        <span>{{ t('rating.scale1') }}</span>
        <span>{{ t('rating.scale4') }}</span>
        <span>{{ t('rating.scale7') }}</span>
        <span>{{ t('rating.scale10') }}</span>
      </div>
    </div>

    <!-- DaisyUI Join Component with Quick Score Buttons -->
    <div class="flex flex-wrap items-center gap-1.5 pt-1">
      <span class="text-xs text-base-content/60 font-semibold mr-1">{{
        t('rating.quickSelect')
      }}</span>
      <div class="join flex-wrap gap-1.5">
        <button
          v-for="btnScore in quickScores"
          :key="btnScore"
          type="button"
          class="btn btn-sm min-h-9 px-2.5 rounded-lg transition-all"
          :aria-pressed="modelValue === btnScore"
          :class="
            modelValue === btnScore
              ? 'btn-warning font-black text-neutral-950 shadow-md'
              : 'btn-ghost border border-base-content/20 text-base-content hover:border-warning'
          "
          @click="$emit('update:modelValue', btnScore)"
        >
          {{ btnScore }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const props = defineProps<{
  modelValue: number;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void;
}>();

const quickScores = [6.0, 7.0, 7.5, 8.0, 8.5, 9.0, 9.5, 10.0];

const SCORE_TIERS = [
  { min: 9.5, emoji: '👑', labelKey: 'rating.tiers.9_5' },
  { min: 9.0, emoji: '🏆', labelKey: 'rating.tiers.9_0' },
  { min: 8.5, emoji: '⭐', labelKey: 'rating.tiers.8_5' },
  { min: 8.0, emoji: '🔥', labelKey: 'rating.tiers.8_0' },
  { min: 7.5, emoji: '👍', labelKey: 'rating.tiers.7_5' },
  { min: 7.0, emoji: '👌', labelKey: 'rating.tiers.7_0' },
  { min: 6.5, emoji: '🍺', labelKey: 'rating.tiers.6_5' },
  { min: 6.0, emoji: '🙂', labelKey: 'rating.tiers.6_0' },
  { min: 5.5, emoji: '🤔', labelKey: 'rating.tiers.5_5' },
  { min: 5.0, emoji: '😐', labelKey: 'rating.tiers.5_0' },
  { min: 4.0, emoji: '🌾', labelKey: 'rating.tiers.4_0' },
  { min: 3.0, emoji: '👎', labelKey: 'rating.tiers.3_0' },
] as const;

const FALLBACK_TIER = { emoji: '🤮', labelKey: 'rating.tiers.fallback' } as const;

const scoreTier = computed(() => {
  const tier = SCORE_TIERS.find((item) => props.modelValue >= item.min) ?? FALLBACK_TIER;
  return { emoji: tier.emoji, label: t(tier.labelKey) };
});

const scoreProgress = computed(() => Math.min(1, Math.max(0, (props.modelValue - 1) / 9)));

function handleInput(event: Event) {
  const val = Number((event.target as HTMLInputElement).value);
  emit('update:modelValue', val);
}
</script>
