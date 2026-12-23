<template>
  <div class="space-y-6">
    <!-- Countdown Hero -->
    <section
      class="relative overflow-hidden rounded-3xl glass-panel border border-amber-500/30 shadow-2xl p-6 sm:p-10 gold-glow"
    >
      <!-- Ambient glows -->
      <div
        class="absolute -top-20 -right-20 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"
      ></div>
      <div
        class="absolute -bottom-20 -left-20 w-72 h-72 bg-amber-700/10 rounded-full blur-3xl pointer-events-none"
      ></div>
      <!-- Subtle star field -->
      <div class="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <span
          v-for="star in stars"
          :key="star.id"
          class="star-twinkle absolute rounded-full bg-amber-300/40"
          :style="{
            width: star.size + 'px',
            height: star.size + 'px',
            top: star.top + '%',
            left: star.left + '%',
            '--delay': star.delay + 's',
            '--dur': star.duration + 's',
          }"
        ></span>
      </div>

      <div class="relative z-10 flex flex-col items-center text-center gap-6">
        <!-- Badge -->
        <div
          class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-black uppercase tracking-widest"
        >
          <CalendarIcon class="w-4 h-4" />
          {{ t('countdown.startsOn', { year: adventYear, date: formattedStartDate }) }}
        </div>

        <div class="relative mt-3">
          <div
            class="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-300 flex items-center justify-center shadow-2xl shadow-amber-500/40"
          >
            <BrandMascot pose="advent-box" class="w-14 h-14 sm:w-18 sm:h-18" />
          </div>
          <span
            class="absolute inset-0 rounded-3xl border-2 border-amber-400/50 animate-ping"
            style="animation-duration: 2.5s"
          ></span>
        </div>

        <!-- Title -->
        <div class="space-y-2">
          <h2 class="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            {{ t('countdown.titleLead') }}
            <span
              class="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500"
              >{{ t('countdown.titleHighlight') }}</span
            >
          </h2>
          <p class="text-sm sm:text-base text-neutral-content/70 max-w-md mx-auto leading-relaxed">
            {{ subtitleLine1 }}<br />{{
              t('countdown.subtitleLine2', { date: formattedStartDate })
            }}
          </p>
        </div>

        <!-- Countdown tiles -->
        <div
          class="grid grid-cols-4 gap-3 sm:gap-5 w-full max-w-sm sm:max-w-md"
          role="timer"
          :aria-label="t('countdown.timerAria')"
        >
          <div
            v-for="unit in countdownUnits"
            :key="unit.label"
            class="flex flex-col items-center gap-1.5"
          >
            <div
              class="w-full aspect-square rounded-2xl bg-neutral border border-amber-500/30 shadow-xl flex items-center justify-center relative overflow-hidden"
            >
              <!-- Shine overlay -->
              <div
                class="absolute inset-0 bg-gradient-to-br from-amber-400/8 via-transparent to-transparent pointer-events-none"
              ></div>
              <transition name="flip" mode="out-in">
                <span
                  :key="unit.value"
                  class="text-3xl sm:text-4xl font-display font-black tabular-nums text-white"
                  >{{ unit.value }}</span
                >
              </transition>
            </div>
            <span
              class="text-[10px] sm:text-xs font-black uppercase tracking-widest text-amber-400"
              >{{ unit.label }}</span
            >
          </div>
        </div>

        <div class="flex flex-wrap justify-center gap-2 pt-2">
          <span
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-base-200/80 border border-primary/20 text-xs font-bold text-primary"
          >
            🍺 {{ pillBeers }}
          </span>
          <span
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-base-200/80 border border-primary/20 text-xs font-bold text-primary"
          >
            🎁 {{ t('countdown.pillSurprise') }}
          </span>
        </div>
      </div>
    </section>

    <!-- Locked doors preview grid -->
    <section v-if="doors.length > 0">
      <div class="flex items-center gap-2 mb-4 px-1">
        <LockClosedIcon class="w-4 h-4 text-amber-500/60" />
        <h3 class="text-sm font-black uppercase tracking-wider text-amber-500/60">
          {{ lockedHeader }}
        </h3>
      </div>

      <div class="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 sm:gap-3">
        <div
          v-for="door in doors"
          :key="door.key"
          class="aspect-square rounded-2xl door-locked border border-amber-500/25 flex flex-col items-center justify-center gap-1 relative overflow-hidden"
        >
          <!-- Random auto shimmer sweep -->
          <div
            class="door-shimmer-track absolute inset-0 pointer-events-none bg-gradient-to-r from-transparent via-amber-400/18 to-transparent"
            :style="{ '--dur': door.duration, '--delay': door.delay }"
          ></div>
          <span class="text-base font-black text-amber-500/50 tabular-nums">{{ door.n }}</span>
          <LockClosedIcon class="w-3 h-3 text-amber-500/30" />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useBeersStore } from '@/stores/beers';
import { CalendarIcon, LockClosedIcon } from '@heroicons/vue/24/outline';
import BrandMascot from '@/components/BrandMascot.vue';
import {
  APP_TIMEZONE,
  getBeerDayNumber,
  nowZonedDateTime,
  parseToZonedDateTime,
} from '@/services/dates';
import { getIntlLocale } from '@/i18n';

const { t } = useI18n();
const beersStore = useBeersStore();

// ─── Countdown logic ─────────────────────────────────────────────────────────

/** Derive the advent year from the first beer's unlock_date, fallback to next Dec 1 */
const adventTarget = computed<Temporal.ZonedDateTime>(() => {
  if (beersStore.beers.length > 0 && beersStore.beers[0].unlock_date) {
    const firstUnlock = parseToZonedDateTime(beersStore.beers[0].unlock_date);
    if (firstUnlock) {
      return firstUnlock.with({
        hour: 0,
        minute: 0,
        second: 0,
        millisecond: 0,
        microsecond: 0,
        nanosecond: 0,
      });
    }
  }
  // Fallback: next December 1st
  const now = nowZonedDateTime();
  const year = now.month >= 12 ? now.year + 1 : now.year;
  return Temporal.PlainDate.from({ year, month: 12, day: 1 }).toZonedDateTime({
    plainTime: '00:00',
    timeZone: APP_TIMEZONE,
  });
});

const adventYear = computed(() => adventTarget.value.year);

const formattedStartDate = computed(() =>
  adventTarget.value.toLocaleString(getIntlLocale(), { day: 'numeric', month: 'long' }),
);

function getRemainingDuration(): Temporal.Duration | null {
  const now = beersStore.isSimulationActive ? beersStore.effectiveDate : nowZonedDateTime();
  const target = adventTarget.value;
  if (Temporal.ZonedDateTime.compare(now, target) >= 0) {
    return null;
  }
  return now.until(target, { largestUnit: 'days' });
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

const remaining = ref(getRemainingDuration());

watch([adventTarget, () => beersStore.effectiveDate, () => beersStore.isSimulationActive], () => {
  remaining.value = getRemainingDuration();
});

const countdownUnits = computed(() => {
  const d = remaining.value;
  if (!d) {
    return [
      { label: t('countdown.days'), value: '00' },
      { label: t('countdown.hours'), value: '00' },
      { label: t('countdown.minutes'), value: '00' },
      { label: t('countdown.seconds'), value: '00' },
    ];
  }
  return [
    { label: t('countdown.days'), value: pad(d.days) },
    { label: t('countdown.hours'), value: pad(d.hours) },
    { label: t('countdown.minutes'), value: pad(d.minutes) },
    { label: t('countdown.seconds'), value: pad(d.seconds) },
  ];
});

let interval: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  interval = setInterval(() => {
    remaining.value = getRemainingDuration();
  }, 1000);
});

onUnmounted(() => {
  if (interval) clearInterval(interval);
});

// ─── Decorative stars ────────────────────────────────────────────────────────

const stars = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  size: Math.random() * 2.5 + 1,
  top: Math.random() * 100,
  left: Math.random() * 100,
  delay: Math.random() * 4,
  duration: Math.random() * 3 + 2.5,
}));

// ─── Dynamic beer counts & door shimmer data ─────────────────────────────────

const knownBeersCount = computed(() => beersStore.beers.length);

const subtitleLine1 = computed(() => {
  if (knownBeersCount.value === 0) return t('countdown.subtitleLine1');
  if (knownBeersCount.value === 1) return t('countdown.subtitleLine1One');
  return t('countdown.subtitleLine1Many', { count: knownBeersCount.value });
});

const pillBeers = computed(() => {
  if (knownBeersCount.value === 0) return t('countdown.pillBeers');
  if (knownBeersCount.value === 1) return t('countdown.pillBeersOne');
  return t('countdown.pillBeersMany', { count: knownBeersCount.value });
});

/** Deterministic per-index shimmer timings so reactive list updates don't reset animations. */
const doors = computed(() =>
  beersStore.beers.map((beer, i) => {
    const seedA = ((i + 1) * 2654435761) >>> 0;
    const seedB = ((i + 1) * 2246822519) >>> 0;
    return {
      key: beer.id,
      n: getBeerDayNumber(beer.unlock_date, i + 1),
      duration: (5 + (seedA % 1000) / 100).toFixed(2) + 's',
      delay: '-' + ((seedB % 1000) / 100).toFixed(2) + 's',
    };
  }),
);

const lockedHeader = computed(() =>
  doors.value.length === 1
    ? t('countdown.lockedHeaderOne')
    : t('countdown.lockedHeaderMany', { count: doors.value.length }),
);
</script>

<style scoped>
/* Flip transition for the countdown digits */
.flip-enter-active,
.flip-leave-active {
  transition: all 0.2s ease;
}
.flip-enter-from {
  opacity: 0;
  transform: translateY(-12px) scale(0.85);
}
.flip-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.85);
}
</style>

<!-- Non-scoped block: @keyframes must NOT be inside <style scoped> or Vue/Vite
     will hash the name, breaking the reference from JS inline styles. -->
<style>
/* Drive timing via CSS custom properties so each tile is independently timed. */
.door-shimmer-track {
  animation: door-shimmer var(--dur, 8s) linear var(--delay, 0s) infinite;
}

/* Star field twinkle — also global for the same keyframe-hashing reason */
.star-twinkle {
  animation: twinkle var(--dur, 3s) ease-in-out var(--delay, 0s) infinite;
}

@keyframes twinkle {
  0%,
  100% {
    opacity: 0.15;
    transform: scale(0.7);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.4);
  }
}

@keyframes door-shimmer {
  0% {
    transform: translateX(-150%);
  }
  18% {
    transform: translateX(250%);
  }
  18.001%,
  100% {
    transform: translateX(-150%);
  }
}
</style>
