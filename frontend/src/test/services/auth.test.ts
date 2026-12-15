import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authService, mapUser, DEFAULT_REFRESH_THRESHOLD_SECONDS } from '@/services/auth';
import { pb } from '@/services/pocketbase';
import type { RecordModel } from 'pocketbase';

function makeMockToken(expSeconds: number): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({ id: 'u1', exp: expSeconds }));
  return `${header}.${payload}.mock-sig`;
}

describe('authService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    pb.authStore.clear();
  });

  describe('mapUser', () => {
    it('maps record fields properly and falls back to email prefix when name is missing', () => {
      const user = mapUser({
        id: 'u123',
        email: 'brouwer@example.com',
        role: 'user',
        created: '2026-11-01',
      });

      expect(user.id).toBe('u123');
      expect(user.email).toBe('brouwer@example.com');
      expect(user.name).toBe('brouwer');
      expect(user.role).toBe('user');
    });

    it('preserves custom name and admin role', () => {
      const user = mapUser({
        id: 'u_admin',
        name: 'Bierista Admin',
        email: 'chris@example.com',
        role: 'admin',
      });

      expect(user.name).toBe('Bierista Admin');
      expect(user.role).toBe('admin');
    });
  });

  describe('getCurrentUser & isAuthenticated', () => {
    it('returns null and false when not authenticated', () => {
      expect(authService.getCurrentUser()).toBeNull();
      expect(authService.isAuthenticated()).toBe(false);
    });

    it('returns user and true when authenticated with valid token', () => {
      const validToken = makeMockToken(Math.floor(Date.now() / 1000) + 3600);
      pb.authStore.save(validToken, {
        id: 'u1',
        email: 'test@example.com',
        name: 'Tester',
        role: 'user',
      } as unknown as RecordModel);

      expect(authService.isAuthenticated()).toBe(true);
      const user = authService.getCurrentUser();
      expect(user).not.toBeNull();
      expect(user?.email).toBe('test@example.com');
      expect(user?.name).toBe('Tester');
    });
  });

  describe('requestOTP', () => {
    it('requests OTP for the given email and returns otpId', async () => {
      const requestOTP = vi.fn().mockResolvedValue({ otpId: 'otp-abc-123' });
      pb.collection = vi.fn().mockReturnValue({ requestOTP });

      const otpId = await authService.requestOTP('tom@example.com');

      expect(pb.collection).toHaveBeenCalledWith('users');
      expect(requestOTP).toHaveBeenCalledWith('tom@example.com');
      expect(otpId).toBe('otp-abc-123');
    });
  });

  describe('verifyOTP', () => {
    it('authenticates with OTP and returns current user', async () => {
      const validToken = makeMockToken(Math.floor(Date.now() / 1000) + 3600);
      const authWithOTP = vi.fn().mockImplementation(async () => {
        pb.authStore.save(validToken, {
          id: 'u_tom',
          email: 'tom@example.com',
          name: 'Tom Proever',
          role: 'user',
        } as unknown as RecordModel);
      });
      pb.collection = vi.fn().mockReturnValue({ authWithOTP });

      const user = await authService.verifyOTP('otp-abc-123', '123456');

      expect(authWithOTP).toHaveBeenCalledWith('otp-abc-123', '123456');
      expect(user).not.toBeNull();
      expect(user?.name).toBe('Tom Proever');
    });
  });

  describe('refreshAuthIfNeeded', () => {
    it('returns false when authStore is invalid or empty', async () => {
      expect(await authService.refreshAuthIfNeeded()).toBe(false);
    });

    it('does not refresh when remaining lifetime exceeds threshold', async () => {
      const farFuture = Math.floor(Date.now() / 1000) + 25 * 86400; // 25 days left (> 15 days)
      pb.authStore.save(makeMockToken(farFuture), { id: 'u1' } as unknown as RecordModel);
      const authRefresh = vi.fn();
      pb.collection = vi.fn().mockReturnValue({ authRefresh });

      const result = await authService.refreshAuthIfNeeded(DEFAULT_REFRESH_THRESHOLD_SECONDS);
      expect(result).toBe(false);
      expect(authRefresh).not.toHaveBeenCalled();
    });

    it('refreshes auth when remaining lifetime is within threshold', async () => {
      const nearFuture = Math.floor(Date.now() / 1000) + 5 * 86400; // 5 days left (< 15 days)
      pb.authStore.save(makeMockToken(nearFuture), { id: 'u1' } as unknown as RecordModel);
      const authRefresh = vi.fn().mockResolvedValue({ token: 'new-token' });
      pb.collection = vi.fn().mockReturnValue({ authRefresh });

      const result = await authService.refreshAuthIfNeeded(DEFAULT_REFRESH_THRESHOLD_SECONDS);
      expect(result).toBe(true);
      expect(authRefresh).toHaveBeenCalled();
    });

    it('refreshes when force is true even if token is fresh', async () => {
      const farFuture = Math.floor(Date.now() / 1000) + 28 * 86400;
      pb.authStore.save(makeMockToken(farFuture), { id: 'u1' } as unknown as RecordModel);
      const authRefresh = vi.fn().mockResolvedValue({ token: 'new-token' });
      pb.collection = vi.fn().mockReturnValue({ authRefresh });

      const result = await authService.refreshAuthIfNeeded(DEFAULT_REFRESH_THRESHOLD_SECONDS, true);
      expect(result).toBe(true);
      expect(authRefresh).toHaveBeenCalled();
    });

    it('deduplicates concurrent refresh calls into one in-flight promise', async () => {
      const nearFuture = Math.floor(Date.now() / 1000) + 5 * 86400;
      pb.authStore.save(makeMockToken(nearFuture), { id: 'u1' } as unknown as RecordModel);

      let finishRefresh!: () => void;
      const inFlight = new Promise<void>((resolve) => {
        finishRefresh = resolve;
      });
      const authRefresh = vi.fn().mockImplementation(() => inFlight);
      pb.collection = vi.fn().mockReturnValue({ authRefresh });

      const p1 = authService.refreshAuthIfNeeded();
      const p2 = authService.refreshAuthIfNeeded();

      finishRefresh();
      const [r1, r2] = await Promise.all([p1, p2]);

      expect(authRefresh).toHaveBeenCalledTimes(1);
      expect(r1).toBe(true);
      expect(r2).toBe(true);
    });

    it('clears authStore when server returns 401 or 404', async () => {
      const nearFuture = Math.floor(Date.now() / 1000) + 5 * 86400;
      pb.authStore.save(makeMockToken(nearFuture), { id: 'u1' } as unknown as RecordModel);
      const clearSpy = vi.spyOn(pb.authStore, 'clear');

      const err = Object.assign(new Error('Unauthorized'), { status: 401 });
      const authRefresh = vi.fn().mockRejectedValue(err);
      pb.collection = vi.fn().mockReturnValue({ authRefresh });

      const result = await authService.refreshAuthIfNeeded();
      expect(result).toBe(false);
      expect(clearSpy).toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('clears pb.authStore', () => {
      pb.authStore.save('token', { id: 'u1' } as unknown as RecordModel);
      authService.logout();
      expect(pb.authStore.isValid).toBe(false);
    });
  });

  describe('Admin Participant Management', () => {
    it('creates participant with unusable random password and role', async () => {
      const create = vi.fn().mockResolvedValue({
        id: 'usr_new',
        email: 'proever2@example.com',
        name: 'Klaas',
        role: 'user',
      });
      pb.collection = vi.fn().mockReturnValue({ create });

      const user = await authService.createParticipant({
        email: 'proever2@example.com',
        name: 'Klaas',
      });

      expect(pb.collection).toHaveBeenCalledWith('users');
      expect(create).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'proever2@example.com',
          name: 'Klaas',
          role: 'user',
          password: expect.any(String),
          passwordConfirm: expect.any(String),
        }),
      );
      expect(user.id).toBe('usr_new');
    });

    it('fetches participants sorted by creation date', async () => {
      const getFullList = vi.fn().mockResolvedValue([
        { id: 'u1', name: 'Chris' },
        { id: 'u2', name: 'Tom' },
      ]);
      pb.collection = vi.fn().mockReturnValue({ getFullList });

      const participants = await authService.fetchParticipants();
      expect(getFullList).toHaveBeenCalledWith({ sort: '-created' });
      expect(participants.length).toBe(2);
    });

    it('deletes participant by id', async () => {
      const del = vi.fn().mockResolvedValue(true);
      pb.collection = vi.fn().mockReturnValue({ delete: del });

      const ok = await authService.deleteParticipant('u2');
      expect(del).toHaveBeenCalledWith('u2');
      expect(ok).toBe(true);
    });
  });
});
