import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { pb } from '@/services/pocketbase';
import { nowZonedDateTime } from '@/services/dates';
import { mockBeers } from '../mocks/testData';

describe('useBeersStore', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('initializes with default empty beers list and dev date simulation', () => {
    const store = useBeersStore();
    expect(store.beers).toEqual([]);
    expect(store.loading).toBe(false);
    expect(store.error).toBeNull();
    expect(store.forceWrapped).toBe(false);
  });

  describe('forceWrapped evaluation controls', () => {
    it('toggles forceWrapped state', () => {
      const store = useBeersStore();
      expect(store.forceWrapped).toBe(false);
      store.toggleForceWrapped();
      expect(store.forceWrapped).toBe(true);
      store.toggleForceWrapped();
      expect(store.forceWrapped).toBe(false);
    });

    it('sets forceWrapped state explicitly', () => {
      const store = useBeersStore();
      store.setForceWrapped(true);
      expect(store.forceWrapped).toBe(true);
      store.setForceWrapped(false);
      expect(store.forceWrapped).toBe(false);
    });

    it('guards forceWrapped in production environment', () => {
      const store = useBeersStore();
      const originalDev = import.meta.env.DEV;
      try {
        (import.meta.env as unknown as { DEV: boolean }).DEV = false;
        store.setForceWrapped(true);
        expect(store.forceWrapped).toBe(false);
        store.toggleForceWrapped();
        expect(store.forceWrapped).toBe(false);
      } finally {
        (import.meta.env as unknown as { DEV: boolean }).DEV = originalDev;
      }
    });
  });

  describe('simulation controls', () => {
    it('activates simulation when setSimulatedDate is called and deactivates with resetSimulation', () => {
      const store = useBeersStore();
      store.setSimulatedDate('2026-12-10');
      expect(store.isSimulationActive).toBe(true);
      expect(store.simulatedDate).toBe('2026-12-10');
      expect(store.effectiveDate.day).toBe(10);
      expect(store.effectiveDate.month).toBe(12);

      store.resetSimulation();
      expect(store.isSimulationActive).toBe(false);
      // effectiveDate is now real-world time
      const now = nowZonedDateTime();
      expect(store.effectiveDate.day).toBe(now.day);
      expect(store.effectiveDate.month).toBe(now.month);
    });
  });

  describe('isBeerUnlocked logic', () => {
    it('accurately determines unlocked vs locked beers based on simulated date', () => {
      const store = useBeersStore();
      // Set simulated date to December 5th, 2026
      store.setSimulatedDate('2026-12-05');

      const beerDay1 = mockBeers[0]; // 2026-12-01
      const beerDay5 = mockBeers[4]; // 2026-12-05
      const beerDay6 = mockBeers[5]; // 2026-12-06
      const beerDay24 = mockBeers[23]; // 2026-12-24

      expect(store.isBeerUnlocked(beerDay1)).toBe(true);
      expect(store.isBeerUnlocked(beerDay5)).toBe(true);
      expect(store.isBeerUnlocked(beerDay6)).toBe(false);
      expect(store.isBeerUnlocked(beerDay24)).toBe(false);
    });

    it('unlocks all 24 beers when simulated date is Christmas Eve or later', () => {
      const store = useBeersStore();
      store.setSimulatedDate('2026-12-24');

      mockBeers.forEach((beer) => {
        expect(store.isBeerUnlocked(beer)).toBe(true);
      });
    });

    it('locks all beers before December 1st', () => {
      const store = useBeersStore();
      store.setSimulatedDate('2026-11-30');

      mockBeers.forEach((beer) => {
        expect(store.isBeerUnlocked(beer)).toBe(false);
      });
    });

    it('correctly handles UTC midnight timestamps in Europe/Amsterdam (e.g. 23:00Z on previous day)', () => {
      const store = useBeersStore();
      const beerDay1Utc = {
        ...mockBeers[0],
        unlock_date: '2026-11-30 23:00:00.000Z', // 00:00:00 Dec 1 in Amsterdam
      };

      store.setSimulatedDate('2026-11-30');
      expect(store.isBeerUnlocked(beerDay1Utc)).toBe(false);

      store.setSimulatedDate('2026-12-01');
      expect(store.isBeerUnlocked(beerDay1Utc)).toBe(true);
    });
  });

  describe('fetchBeers', () => {
    it('loads beers and combines with secret-beers endpoint', async () => {
      const store = useBeersStore();
      const getFullListSpy = vi.fn().mockResolvedValue(mockBeers.slice(0, 20));
      const sendSpy = vi.fn().mockResolvedValue(mockBeers.slice(20, 24));

      pb.collection = vi.fn().mockReturnValue({ getFullList: getFullListSpy });
      pb.send = sendSpy;

      await store.fetchBeers();

      expect(getFullListSpy).toHaveBeenCalledWith({ sort: 'unlock_date' });
      expect(sendSpy).toHaveBeenCalledWith('/api/custom/secret-beers', {});
      expect(store.beers.length).toBe(24);
      expect(store.loading).toBe(false);
    });

    it('always sorts beers chronologically by unlock_date ascending', async () => {
      const store = useBeersStore();
      const records = [mockBeers[5], mockBeers[1], mockBeers[10]];
      const secretRecords = [mockBeers[0], mockBeers[2]];

      pb.collection = vi.fn().mockReturnValue({
        getFullList: vi.fn().mockResolvedValue(records),
      });
      pb.send = vi.fn().mockResolvedValue(secretRecords);

      await store.fetchBeers();

      expect(store.beers.map((b) => b.id)).toEqual([
        'beer_01',
        'beer_02',
        'beer_03',
        'beer_06',
        'beer_11',
      ]);
    });

    it('deduplicates concurrent in-flight fetchBeers calls into a single request', async () => {
      const store = useBeersStore();
      const getFullListSpy = vi.fn().mockResolvedValue(mockBeers);
      pb.collection = vi.fn().mockReturnValue({ getFullList: getFullListSpy });
      pb.send = vi.fn().mockResolvedValue([]);

      const p1 = store.fetchBeers();
      const p2 = store.fetchBeers();
      const p3 = store.fetchBeers();

      await Promise.all([p1, p2, p3]);

      expect(getFullListSpy).toHaveBeenCalledTimes(1);
    });

    it('sets error and does not commit unlocked-only list if secret-beers fails with no cached stubs', async () => {
      const store = useBeersStore();
      const getFullListSpy = vi.fn().mockResolvedValue(mockBeers.slice(0, 5));
      pb.collection = vi.fn().mockReturnValue({ getFullList: getFullListSpy });
      pb.send = vi.fn().mockRejectedValue(new Error('Endpoint not found'));

      await store.fetchBeers();

      expect(store.beers.length).toBe(0);
      expect(store.error).toBe('Endpoint not found');
    });

    it('preserves cached locked stubs and sets error if secret-beers fails on refresh', async () => {
      const store = useBeersStore();
      store.beers = [mockBeers[0], { id: 'locked_24', unlock_date: '2026-12-24' } as never];
      pb.collection = vi.fn().mockReturnValue({
        getFullList: vi.fn().mockResolvedValue(mockBeers.slice(0, 2)),
      });
      pb.send = vi.fn().mockRejectedValue(new Error('Timeout'));

      await store.fetchBeers();

      expect(store.beers.some((b) => b.id === 'locked_24')).toBe(true);
      expect(store.error).toBe('Timeout');
    });

    it('sets error on fetch failure', async () => {
      const store = useBeersStore();
      pb.collection = vi.fn().mockReturnValue({
        getFullList: vi.fn().mockRejectedValue(new Error('PocketBase disconnected')),
      });

      await store.fetchBeers();

      expect(store.error).toBe('PocketBase disconnected');
      expect(store.loading).toBe(false);
    });

    it('deduplicates locked stubs by date to avoid revealing multiple secret beers', async () => {
      const store = useBeersStore();
      pb.collection = vi.fn().mockReturnValue({
        getFullList: vi.fn().mockResolvedValue([mockBeers[0]]),
      });
      pb.send = vi.fn().mockResolvedValue([
        { id: 'stub_5a', unlock_date: '2026-12-05T00:00:00.000Z' },
        { id: 'stub_5b', unlock_date: '2026-12-05T00:00:00.000Z' },
      ]);

      await store.fetchBeers();

      expect(store.beers.length).toBe(2);
      expect(store.beers[1].id).toBe('stub_5a');
    });
  });

  describe('getBeersByDay', () => {
    it('returns all beers matching the calendar day', () => {
      const store = useBeersStore();
      const beerA = { ...mockBeers[4], id: 'beer_05_a', name: 'Beer A' };
      const beerB = { ...mockBeers[4], id: 'beer_05_b', name: 'Beer B' };
      store.beers = [mockBeers[0], beerA, beerB];

      const day5Beers = store.getBeersByDay(5);
      expect(day5Beers).toHaveLength(2);
      expect(day5Beers.map((b) => b.name)).toEqual(['Beer A', 'Beer B']);
    });

    it('returns empty array when day has no beers', () => {
      const store = useBeersStore();
      store.beers = [mockBeers[0]];

      const day10Beers = store.getBeersByDay(10);
      expect(day10Beers).toEqual([]);
    });

    it('retrieves beers with UTC timestamps crossing midnight for the correct local day', () => {
      const store = useBeersStore();
      const beerDay1Utc = {
        ...mockBeers[0],
        id: 'beer_utc_01',
        unlock_date: '2026-11-30 23:00:00.000Z', // Dec 1 in Amsterdam
      };
      store.beers = [beerDay1Utc];

      const day1Beers = store.getBeersByDay(1);
      expect(day1Beers).toHaveLength(1);
      expect(day1Beers[0].id).toBe('beer_utc_01');

      // Should not match day 30 of November
      expect(store.getBeersByDay(30)).toEqual([]);
    });
  });

  describe('getBeerByDay & getBeerById', () => {
    it('retrieves beer by day index', async () => {
      const store = useBeersStore();
      store.beers = [...mockBeers];

      const beer = await store.getBeerByDay(3);
      expect(beer).not.toBeNull();
      expect(beer?.id).toBe('beer_03');
    });

    it('retrieves beer by matching calendar day number even when list is partially unlocked', async () => {
      const store = useBeersStore();
      // Only day 1 and day 5 are present
      store.beers = [mockBeers[0], mockBeers[4]];

      const beer = await store.getBeerByDay(5);
      expect(beer).not.toBeNull();
      expect(beer?.id).toBe('beer_05');
    });

    it('retrieves beer from cache by ID', async () => {
      const store = useBeersStore();
      store.beers = [...mockBeers];

      const beer = await store.getBeerById('beer_05');
      expect(beer?.id).toBe('beer_05');
    });

    it('fetches beer by ID from backend if not in cache', async () => {
      const store = useBeersStore();
      store.beers = [];

      const getOneSpy = vi.fn().mockResolvedValue(mockBeers[0]);
      pb.collection = vi.fn().mockReturnValue({ getOne: getOneSpy });

      const beer = await store.getBeerById('beer_01');
      expect(getOneSpy).toHaveBeenCalledWith('beer_01');
      expect(beer?.id).toBe('beer_01');
    });

    it('fetches beer by ID from backend if cached beer is only a stub without name', async () => {
      const store = useBeersStore();
      // Stub in cache with only id and unlock_date (no name)
      store.beers = [{ id: 'beer_01', unlock_date: '2026-12-01' } as any];

      const getOneSpy = vi.fn().mockResolvedValue(mockBeers[0]);
      pb.collection = vi.fn().mockReturnValue({ getOne: getOneSpy });

      const beer = await store.getBeerById('beer_01');
      expect(getOneSpy).toHaveBeenCalledWith('beer_01');
      expect(beer?.name).toBe(mockBeers[0].name);
    });
  });

  describe('createBeer', () => {
    it('creates beer in backend and adds it sorted to store list', async () => {
      const store = useBeersStore();
      store.beers = [{ ...mockBeers[0] }, { ...mockBeers[2] }]; // day 1 and day 3

      const newBeer = {
        id: 'beer_new_02',
        name: 'Tussendoor Blond',
        unlock_date: '2026-12-02T00:00:00Z',
        brewery: 'Egel Brouwerij',
        style: 'Blond',
        abv: 6.5,
      };

      const createSpy = vi.fn().mockResolvedValue(newBeer);
      pb.collection = vi.fn().mockReturnValue({ create: createSpy });

      const result = await store.createBeer(newBeer);
      expect(createSpy).toHaveBeenCalledWith(newBeer);
      expect(result.id).toBe('beer_new_02');
      expect(store.beers.length).toBe(3);
      // Ensure sorted chronologically: day 1, day 2, day 3
      expect(store.beers[1].id).toBe('beer_new_02');
    });
  });

  describe('updateBeer', () => {
    it('updates beer in backend and local store list', async () => {
      const store = useBeersStore();
      store.beers = [{ ...mockBeers[0] }];

      const updatedData = { ...mockBeers[0], name: 'Nieuwe Egel Tripel' };
      const updateSpy = vi.fn().mockResolvedValue(updatedData);
      pb.collection = vi.fn().mockReturnValue({ update: updateSpy });

      const result = await store.updateBeer('beer_01', { name: 'Nieuwe Egel Tripel' });
      expect(updateSpy).toHaveBeenCalledWith('beer_01', { name: 'Nieuwe Egel Tripel' });
      expect(result.name).toBe('Nieuwe Egel Tripel');
      expect(store.beers[0].name).toBe('Nieuwe Egel Tripel');
    });
  });

  describe('deleteBeer', () => {
    it('deletes beer in backend, removes it from store, and cleans up reviews', async () => {
      const beersStore = useBeersStore();
      const reviewsStore = useReviewsStore();

      beersStore.beers = [{ ...mockBeers[0] }, { ...mockBeers[1] }];
      reviewsStore.reviewsByBeer['beer_01'] = [{ id: 'rev_1', beer: 'beer_01' } as any];
      reviewsStore.userReviewsByBeer['beer_01'] = { id: 'rev_1', beer: 'beer_01' } as any;

      const deleteSpy = vi.fn().mockResolvedValue(true);
      pb.collection = vi.fn().mockReturnValue({ delete: deleteSpy });

      const ok = await beersStore.deleteBeer('beer_01');
      expect(ok).toBe(true);
      expect(deleteSpy).toHaveBeenCalledWith('beer_01');
      expect(beersStore.beers.length).toBe(1);
      expect(beersStore.beers[0].id).toBe('beer_02');
      expect(reviewsStore.reviewsByBeer['beer_01']).toBeUndefined();
      expect(reviewsStore.userReviewsByBeer['beer_01']).toBeUndefined();
    });
  });

  describe('getBeersByDateKey & midnight rollover retry', () => {
    it('separates beers with the same day number in different months', () => {
      const store = useBeersStore();
      const dec1 = { ...mockBeers[0], id: 'dec_1', unlock_date: '2026-12-01T00:00:00.000Z' };
      const jan1 = { ...mockBeers[0], id: 'jan_1', unlock_date: '2027-01-01T00:00:00.000Z' };
      store.beers = [dec1, jan1];

      expect(store.getBeersByDateKey('2026-12-01').map((b) => b.id)).toEqual(['dec_1']);
      expect(store.getBeersByDateKey('2027-01-01').map((b) => b.id)).toEqual(['jan_1']);
      expect(store.getBeersByDateKey('')).toEqual([]);
    });

    it('retries fetchBeers with backoff after midnight if an unlocked stub lacks name', async () => {
      vi.useFakeTimers();
      try {
        vi.setSystemTime(new Date('2026-11-30T22:59:59.500Z')); // 0.5s before Dec 1 CET
        const { createPinia, setActivePinia } = await import('pinia');
        setActivePinia(createPinia());

        const store = useBeersStore();
        store.resetSimulation();
        store.beers = [{ id: 'beer_01', unlock_date: '2026-12-01T00:00:00.000Z' } as never];

        const getFullListSpy = vi
          .fn()
          .mockResolvedValueOnce([])
          .mockResolvedValueOnce([mockBeers[0]]);
        pb.collection = vi.fn().mockReturnValue({ getFullList: getFullListSpy });
        pb.send = vi
          .fn()
          .mockResolvedValue([{ id: 'beer_01', unlock_date: '2026-12-01T00:00:00.000Z' }]);

        await vi.advanceTimersByTimeAsync(1000);
        expect(getFullListSpy).toHaveBeenCalledTimes(1);
        expect(store.beers[0].name).toBeUndefined();

        await vi.advanceTimersByTimeAsync(2000);
        expect(getFullListSpy).toHaveBeenCalledTimes(2);
        expect(store.beers[0].name).toBe(mockBeers[0].name);
      } finally {
        vi.useRealTimers();
      }
    });
  });
});
