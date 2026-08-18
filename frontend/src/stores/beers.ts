import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { pb } from '@/services/pocketbase';
import type { Beer } from '@/services/types';

export const useBeersStore = defineStore('beers', () => {
  const beers = ref<Beer[]>([]);
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);

  // Simulated date for testing advent experience outside of Dec 1-24
  // Default to Dec 5th 2026 so days 1-5 are open, 6-24 are locked for demonstration
  const simulatedDate = ref<string>('2026-12-05');
  const isSimulationActive = ref<boolean>(true);
  const unlockAllOverride = ref<boolean>(false);

  const sortedBeers = computed(() => {
    return [...beers.value].sort((a, b) => a.day - b.day);
  });

  // Returns effective current date as Date object
  const effectiveDate = computed(() => {
    if (isSimulationActive.value && simulatedDate.value) {
      return new Date(simulatedDate.value + 'T00:00:00');
    }
    return new Date();
  });

  // Determines if a specific day is unlocked
  function isBeerUnlocked(beer: Beer): boolean {
    if (unlockAllOverride.value) return true;
    
    const targetDate = new Date(beer.unlock_date + 'T00:00:00');
    const currDate = effectiveDate.value;
    
    // Unlocked if current simulated/real date is on or after the unlock date
    return currDate >= targetDate;
  }

  // Returns days remaining until a locked beer opens
  function daysUntilBeer(beer: Beer): number {
    const targetDate = new Date(beer.unlock_date + 'T00:00:00');
    const currDate = effectiveDate.value;
    const diffTime = targetDate.getTime() - currDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  }

  // Fetch all 24 beers from PocketBase
  async function fetchBeers() {
    loading.value = true;
    error.value = null;
    try {
      const records = await pb.collection('beers').getFullList<Beer>({
        sort: 'day',
      });
      beers.value = records;
    } catch (err: any) {
      console.error('Error fetching beers:', err);
      error.value = err.message || 'Kon bieren niet laden van de server.';
    } finally {
      loading.value = false;
    }
  }

  async function getBeerByDay(day: number): Promise<Beer | null> {
    const cached = beers.value.find((b) => b.day === Number(day));
    if (cached) return cached;

    try {
      const record = await pb.collection('beers').getFirstListItem<Beer>(`day=${day}`);
      return record;
    } catch (err) {
      console.error(`Beer for day ${day} not found:`, err);
      return null;
    }
  }

  async function getBeerById(id: string): Promise<Beer | null> {
    const cached = beers.value.find((b) => b.id === id);
    if (cached) return cached;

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
    }
    return updated;
  }

  async function createBeer(data: Partial<Beer> | FormData): Promise<Beer> {
    const created = await pb.collection('beers').create<Beer>(data);
    beers.value.push(created);
    return created;
  }

  function setSimulatedDate(dateStr: string) {
    simulatedDate.value = dateStr;
    isSimulationActive.value = true;
  }

  function useRealTime() {
    isSimulationActive.value = false;
  }

  function toggleUnlockAll() {
    unlockAllOverride.value = !unlockAllOverride.value;
  }

  return {
    beers,
    sortedBeers,
    loading,
    error,
    simulatedDate,
    isSimulationActive,
    unlockAllOverride,
    effectiveDate,
    isBeerUnlocked,
    daysUntilBeer,
    fetchBeers,
    getBeerByDay,
    getBeerById,
    updateBeer,
    createBeer,
    setSimulatedDate,
    useRealTime,
    toggleUnlockAll,
  };
});
