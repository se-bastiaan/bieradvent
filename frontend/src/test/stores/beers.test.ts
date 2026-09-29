import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useBeersStore } from '@/stores/beers';
import { pb } from '@/services/pocketbase';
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

    it('gracefully keeps unlocked records if secret-beers endpoint throws', async () => {
      const store = useBeersStore();
      const getFullListSpy = vi.fn().mockResolvedValue(mockBeers.slice(0, 5));
      pb.collection = vi.fn().mockReturnValue({ getFullList: getFullListSpy });
      pb.send = vi.fn().mockRejectedValue(new Error('Endpoint not found'));

      await store.fetchBeers();

      expect(store.beers.length).toBe(5);
      expect(store.error).toBeNull();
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
});
