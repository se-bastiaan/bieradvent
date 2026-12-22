import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { pb } from '@/services/pocketbase';
import { useReviewsStore } from '@/stores/reviews';
import { t } from '@/i18n';
import type { Beer } from '@/types';
import {
  parseToPlainDate,
  getBeerDayNumber,
  getBeerDateKey,
  compareBeerUnlockDates,
} from '@/services/dates';

let inFlightFetchBeers: Promise<void> | null = null;
let midnightTimer: ReturnType<typeof setTimeout> | null = null;

export const useBeersStore = defineStore('beers', () => {
  const beers = ref<Beer[]>([]);
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);

  // Development-only controls are rendered only by the Vite dev build.
  const defaultYear = Temporal.Now.zonedDateTimeISO('Europe/Amsterdam').year;
  const simulatedDate = ref<string>(`${defaultYear}-12-05`);
  const isSimulationActive = ref<boolean>(import.meta.env.DEV);
  const forceWrapped = ref<boolean>(false);
  const nowTick = ref<number>(0);

  function scheduleMidnightRollover() {
    if (midnightTimer) {
      clearTimeout(midnightTimer);
      midnightTimer = null;
    }
    const now = Temporal.Now.zonedDateTimeISO('Europe/Amsterdam');
    const nextMidnight = now.toPlainDate().add({ days: 1 }).toZonedDateTime('Europe/Amsterdam');
    const msUntilMidnight = Math.max(
      1000,
      nextMidnight.epochMilliseconds - now.epochMilliseconds + 250,
    );
    midnightTimer = setTimeout(() => {
      nowTick.value += 1;
      if (!isSimulationActive.value) {
        void fetchBeers();
      }
      scheduleMidnightRollover();
    }, msUntilMidnight);
  }

  scheduleMidnightRollover();

  const effectiveDate = computed(() => {
    if (isSimulationActive.value && simulatedDate.value) {
      return Temporal.ZonedDateTime.from(simulatedDate.value + 'T00:00:00[Europe/Amsterdam]');
    }
    void nowTick.value;
    return Temporal.Now.zonedDateTimeISO('Europe/Amsterdam');
  });

  // Determines if a specific day is unlocked
  function isBeerUnlocked(beer: Beer): boolean {
    if (!beer.unlock_date) return false;
    const targetPlainDate = parseToPlainDate(beer.unlock_date);
    if (!targetPlainDate) return false;
    const currPlainDate = effectiveDate.value.toPlainDate();

    // Unlocked if current simulated/real date is on or after the unlock date
    return Temporal.PlainDate.compare(currPlainDate, targetPlainDate) >= 0;
  }

  // Unlocked and hydrated with full beer details (not a locked secret-beers stub)
  function isBeerRevealed(beer: Beer): boolean {
    return isBeerUnlocked(beer) && Boolean(beer.name);
  }

  // Fetch all known beers from PocketBase
  async function fetchBeers(): Promise<void> {
    if (inFlightFetchBeers) {
      return inFlightFetchBeers;
    }

    inFlightFetchBeers = (async () => {
      loading.value = true;
      error.value = null;
      try {
        const [beersResult, secretResult] = await Promise.allSettled([
          pb.collection('beers').getFullList<Beer>({
            sort: 'unlock_date',
          }),
          pb.send<Beer[]>('/api/custom/secret-beers', {}),
        ]);

        if (beersResult.status === 'rejected') {
          throw beersResult.reason;
        }
        const records = beersResult.value;

        let secretRecords: Beer[] = [];
        if (secretResult.status === 'fulfilled') {
          secretRecords = Array.isArray(secretResult.value) ? secretResult.value : [];
        } else {
          // Preserve cached locked stubs if available; otherwise avoid committing an unlocked-only list
          const cachedStubs = beers.value.filter((b) => !b.name);
          error.value =
            secretResult.reason instanceof Error
              ? secretResult.reason.message
              : t('home.errors.lockedDoorsFailed');
          if (cachedStubs.length === 0) {
            return;
          }
          secretRecords = cachedStubs;
        }

        const existingIds = new Set(records.map((r) => r.id));
        const existingDates = new Set(
          records.map((r) => getBeerDateKey(r.unlock_date)).filter(Boolean),
        );
        const filteredSecretRecords: Beer[] = [];
        for (const secret of secretRecords) {
          if (existingIds.has(secret.id)) continue;
          const dateKey = getBeerDateKey(secret.unlock_date);
          // Only add at most one locked stub per future calendar day to hide secret extra beers before unlock
          if (dateKey && !existingDates.has(dateKey)) {
            existingDates.add(dateKey);
            filteredSecretRecords.push(secret);
          }
        }

        beers.value = [...records, ...filteredSecretRecords].sort(compareBeerUnlockDates);
      } catch (err: unknown) {
        console.error('Error fetching beers:', err);
        error.value = err instanceof Error ? err.message : t('home.errors.fetchBeersFailed');
      } finally {
        loading.value = false;
        inFlightFetchBeers = null;
      }
    })();

    return inFlightFetchBeers;
  }

  function getBeersByDay(day: number): Beer[] {
    return beers.value.filter((b) => {
      if (!b.unlock_date) return false;
      return getBeerDayNumber(b.unlock_date) === day;
    });
  }

  async function getBeerByDay(day: number): Promise<Beer | null> {
    if (beers.value.length < 1) {
      await fetchBeers();
    }

    const matching = getBeersByDay(day);
    return matching[0] ?? null;
  }

  async function getBeerById(id: string): Promise<Beer | null> {
    const cached = beers.value.find((b) => b.id === id);
    if (cached && cached.name) return cached;

    try {
      const record = await pb.collection('beers').getOne<Beer>(id);
      return record;
    } catch (err) {
      console.error(`Beer ${id} not found:`, err);
      return null;
    }
  }

  async function createBeer(
    data: Partial<Beer> | FormData | Record<string, unknown>,
  ): Promise<Beer> {
    const created = await pb.collection('beers').create<Beer>(data);
    beers.value.push(created);
    beers.value.sort(compareBeerUnlockDates);
    return created;
  }

  async function updateBeer(id: string, data: Partial<Beer> | FormData): Promise<Beer> {
    const updated = await pb.collection('beers').update<Beer>(id, data);
    const index = beers.value.findIndex((b) => b.id === id);
    if (index !== -1) {
      beers.value[index] = updated;
    } else {
      beers.value.push(updated);
    }
    beers.value.sort(compareBeerUnlockDates);
    return updated;
  }

  async function deleteBeer(id: string): Promise<boolean> {
    await pb.collection('beers').delete(id);
    beers.value = beers.value.filter((b) => b.id !== id);
    const reviewsStore = useReviewsStore();
    reviewsStore.removeBeerReviews(id);
    return true;
  }

  function setSimulatedDate(dateStr: string) {
    simulatedDate.value = dateStr;
    isSimulationActive.value = true;
  }

  function resetSimulation(): void {
    isSimulationActive.value = false;
  }

  function setForceWrapped(val: boolean) {
    if (!import.meta.env.DEV) return;
    forceWrapped.value = val;
  }

  function toggleForceWrapped() {
    if (!import.meta.env.DEV) return;
    forceWrapped.value = !forceWrapped.value;
  }

  return {
    beers,
    loading,
    error,
    simulatedDate,
    isSimulationActive,
    forceWrapped,
    effectiveDate,
    isBeerUnlocked,
    isBeerRevealed,
    fetchBeers,
    getBeerByDay,
    getBeersByDay,
    getBeerById,
    createBeer,
    updateBeer,
    deleteBeer,
    setSimulatedDate,
    resetSimulation,
    setForceWrapped,
    toggleForceWrapped,
  };
});
