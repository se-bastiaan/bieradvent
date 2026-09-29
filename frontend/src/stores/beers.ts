import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { pb } from '@/services/pocketbase';
import type { Beer } from '@/types';

let inFlightFetchBeers: Promise<void> | null = null;

export const useBeersStore = defineStore('beers', () => {
  const beers = ref<Beer[]>([]);
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);

  // Development-only controls are rendered only by the Vite dev build.
  const simulatedDate = ref<string>('2026-12-05');
  const isSimulationActive = ref<boolean>(import.meta.env.DEV);
  const forceWrapped = ref<boolean>(false);

  const effectiveDate = computed(() => {
    if (isSimulationActive.value && simulatedDate.value) {
      return Temporal.ZonedDateTime.from(simulatedDate.value + 'T00:00:00[Europe/Amsterdam]');
    }
    return Temporal.Now.zonedDateTimeISO();
  });

  // Determines if a specific day is unlocked
  function isBeerUnlocked(beer: Beer): boolean {
    const targetPlainDate = Temporal.PlainDate.from(beer.unlock_date.slice(0, 10));
    const currPlainDate = effectiveDate.value.toPlainDate();

    // Unlocked if current simulated/real date is on or after the unlock date
    return Temporal.PlainDate.compare(currPlainDate, targetPlainDate) >= 0;
  }

  // Fetch all 24 beers from PocketBase
  async function fetchBeers(): Promise<void> {
    if (inFlightFetchBeers) {
      return inFlightFetchBeers;
    }

    inFlightFetchBeers = (async () => {
      loading.value = true;
      error.value = null;
      try {
        const records = await pb.collection('beers').getFullList<Beer>({
          sort: 'unlock_date',
        });

        let secretRecords: Beer[] = [];
        try {
          secretRecords = await pb.send<Beer[]>('/api/custom/secret-beers', {});
        } catch {
          // Gracefully continue with unlocked records if secret-beers endpoint fails or in mocked test env
        }

        const combined = [
          ...records,
          ...secretRecords.filter(
            (secretRecord: Beer) => !records.find((record) => record.id === secretRecord.id),
          ),
        ].sort((a, b) => (a.unlock_date || '').localeCompare(b.unlock_date || ''));

        beers.value = combined;
      } catch (err: unknown) {
        console.error('Error fetching beers:', err);
        error.value = err instanceof Error ? err.message : 'Kon bieren niet laden van de server.';
      } finally {
        loading.value = false;
        inFlightFetchBeers = null;
      }
    })();

    return inFlightFetchBeers;
  }

  async function getBeerByDay(day: number): Promise<Beer | null> {
    if (beers.value.length < 1) {
      await fetchBeers();
    }

    const byDate = beers.value.find((b) => {
      if (!b.unlock_date) return false;
      try {
        return Temporal.PlainDate.from(b.unlock_date.slice(0, 10)).day === day;
      } catch {
        return false;
      }
    });

    return byDate ?? beers.value[day - 1] ?? null;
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

  async function updateBeer(id: string, data: Partial<Beer> | FormData): Promise<Beer> {
    const updated = await pb.collection('beers').update<Beer>(id, data);
    const index = beers.value.findIndex((b) => b.id === id);
    if (index !== -1) {
      beers.value[index] = updated;
    } else {
      beers.value.push(updated);
    }
    beers.value.sort((a, b) => (a.unlock_date || '').localeCompare(b.unlock_date || ''));
    return updated;
  }

  function setSimulatedDate(dateStr: string) {
    simulatedDate.value = dateStr;
    isSimulationActive.value = true;
  }

  function setForceWrapped(val: boolean) {
    forceWrapped.value = val;
  }

  function toggleForceWrapped() {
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
    fetchBeers,
    getBeerByDay,
    getBeerById,
    updateBeer,
    setSimulatedDate,
    setForceWrapped,
    toggleForceWrapped,
  };
});
