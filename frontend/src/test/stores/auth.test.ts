import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useAuthStore } from '@/stores/auth';
import { useReviewsStore } from '@/stores/reviews';
import { authService } from '@/services/auth';
import { pb } from '@/services/pocketbase';
import { mockUsers, mockReviews } from '../mocks/testData';

describe('useAuthStore', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    pb.authStore.clear();
  });

  it('initializes with unauthenticated default state', () => {
    const store = useAuthStore();
    expect(store.user).toBeNull();
    expect(store.isAuthenticated).toBe(false);
    expect(store.isAdmin).toBe(false);
    expect(store.loading).toBe(false);
    expect(store.error).toBeNull();
  });

  describe('sendOTP', () => {
    it('calls authService.requestOTP and manages loading state', async () => {
      const spy = vi.spyOn(authService, 'requestOTP').mockResolvedValue('otp-999');
      const store = useAuthStore();

      const otpPromise = store.sendOTP('test@egelbier.nl');
      expect(store.loading).toBe(true);

      const otpId = await otpPromise;
      expect(store.loading).toBe(false);
      expect(otpId).toBe('otp-999');
      expect(spy).toHaveBeenCalledWith('test@egelbier.nl');
      expect(store.error).toBeNull();
    });

    it('sets error and throws when requestOTP fails', async () => {
      vi.spyOn(authService, 'requestOTP').mockRejectedValue(new Error('Network error'));
      const store = useAuthStore();

      await expect(store.sendOTP('bad@egelbier.nl')).rejects.toThrow('Network error');
      expect(store.loading).toBe(false);
      expect(store.error).toBe('Network error');
    });
  });

  describe('verifyOTP', () => {
    it('authenticates user and updates reactive store state', async () => {
      vi.spyOn(authService, 'verifyOTP').mockResolvedValue(mockUsers.user1);
      vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);

      const store = useAuthStore();
      const success = await store.verifyOTP('otp-999', '123456');

      expect(success).toBe(true);
      expect(store.user).toEqual(mockUsers.user1);
      expect(store.isAuthenticated).toBe(true);
      expect(store.isAdmin).toBe(false);
      expect(store.loading).toBe(false);
    });

    it('sets error and returns false on invalid OTP', async () => {
      vi.spyOn(authService, 'verifyOTP').mockRejectedValue(new Error('Ongeldige code'));

      const store = useAuthStore();
      const success = await store.verifyOTP('otp-999', '000000');

      expect(success).toBe(false);
      expect(store.user).toBeNull();
      expect(store.error).toBe('Ongeldige code');
    });
  });

  describe('logout', () => {
    it('clears user state and resets error', () => {
      const store = useAuthStore();
      store.user = mockUsers.user1;
      store.error = 'Previous error';

      const logoutSpy = vi.spyOn(authService, 'logout');
      store.logout();

      expect(logoutSpy).toHaveBeenCalled();
      expect(store.user).toBeNull();
      expect(store.error).toBeNull();
      expect(store.isAuthenticated).toBe(false);
    });

    it('resets reviewsStore and clears participants list', () => {
      const authStore = useAuthStore();
      const reviewsStore = useReviewsStore();

      authStore.user = mockUsers.user1;
      authStore.participants = [mockUsers.user2];
      reviewsStore.userReviewsByBeer['beer_01'] = mockReviews[0];
      reviewsStore.reviewsByBeer['beer_01'] = [mockReviews[0]];

      authStore.logout();

      expect(authStore.participants).toEqual([]);
      expect(reviewsStore.userReviewsByBeer).toEqual({});
      expect(reviewsStore.reviewsByBeer).toEqual({});
      expect(reviewsStore.hasUserReviewed('beer_01')).toBe(false);
    });
  });

  describe('Admin participant management', () => {
    it('refuses creating participant when current user is not admin', async () => {
      const store = useAuthStore();
      store.user = mockUsers.user1; // regular user

      await expect(
        store.createParticipant({ email: 'new@egelbier.nl', name: 'Newbie' }),
      ).rejects.toThrow('Alleen beheerders kunnen deelnemers toevoegen.');
    });

    it('allows admin to create participant and appends to participants list', async () => {
      const store = useAuthStore();
      store.user = mockUsers.admin; // admin

      const newParticipant = {
        id: 'usr_created',
        email: 'new@egelbier.nl',
        name: 'Newbie',
        role: 'user' as const,
      };
      vi.spyOn(authService, 'createParticipant').mockResolvedValue(newParticipant);

      const result = await store.createParticipant({
        email: 'new@egelbier.nl',
        name: 'Newbie',
      });

      expect(result).toEqual(newParticipant);
      expect(store.participants).toContainEqual(newParticipant);
    });

    it('allows admin to fetch and delete participants', async () => {
      const store = useAuthStore();
      store.user = mockUsers.admin;

      vi.spyOn(authService, 'fetchParticipants').mockResolvedValue([
        mockUsers.user1,
        mockUsers.user2,
      ]);
      vi.spyOn(authService, 'deleteParticipant').mockResolvedValue(true);

      await store.fetchParticipants();
      expect(store.participants.length).toBe(2);

      const deleted = await store.deleteParticipant(mockUsers.user1.id);
      expect(deleted).toBe(true);
      expect(store.participants.length).toBe(1);
      expect(store.participants[0].id).toBe(mockUsers.user2.id);
    });
  });
});
