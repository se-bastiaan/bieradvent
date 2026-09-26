import { pb } from '@/services/pocketbase';
import { getTokenPayload } from 'pocketbase';
import type { User } from '@/types/user';

let refreshPromise: Promise<boolean> | null = null;

// Refresh token if within 15 days of expiration (token lasts 30 days)
export const DEFAULT_REFRESH_THRESHOLD_SECONDS = 15 * 24 * 60 * 60;

export function mapUser(rec: Record<string, unknown>): User {
  const email = (rec['email'] as string) || '';
  return {
    id: (rec['id'] as string) || '',
    email,
    name: (rec['name'] as string) || (email ? email.split('@')[0] : 'Gebruiker'),
    avatar: rec['avatar'] as string | undefined,
    role: rec['role'] === 'admin' ? 'admin' : 'user',
    created: rec['created'] as string | undefined,
    updated: rec['updated'] as string | undefined,
  };
}

function generateUnusablePassword(length: number = 32): string {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~';
  const array = new Uint8Array(length);
  window.crypto.getRandomValues(array);
  let password = '';
  for (let i = 0; i < length; i++) {
    password += charset[array[i] % charset.length];
  }
  return password;
}

export const authService = {
  getCurrentUser(): User | null {
    const record = pb.authStore.record as Record<string, unknown> | null;
    return record && pb.authStore.isValid ? mapUser(record) : null;
  },

  isAuthenticated(): boolean {
    return pb.authStore.isValid;
  },

  async requestOTP(email: string): Promise<string> {
    const result = await pb.collection('users').requestOTP(email);
    return result.otpId;
  },

  async verifyOTP(otpId: string, otp: string): Promise<User | null> {
    await pb.collection('users').authWithOTP(otpId, otp);
    return this.getCurrentUser();
  },

  /**
   * Refreshes the active auth token if it is valid and within the threshold.
   * Multiple concurrent calls are deduplicated into a single in-flight request.
   */
  async refreshAuthIfNeeded(
    thresholdSecs: number = DEFAULT_REFRESH_THRESHOLD_SECONDS,
    force = false,
  ): Promise<boolean> {
    if (!pb.authStore.isValid || !pb.authStore.token) {
      return false;
    }

    if (!force) {
      const payload = getTokenPayload(pb.authStore.token);
      if (!payload || typeof payload.exp !== 'number') {
        return false;
      }
      const now = Math.floor(Date.now() / 1000);
      const remainingSeconds = payload.exp - now;
      if (remainingSeconds > thresholdSecs) {
        return false;
      }
    }

    if (refreshPromise) {
      return refreshPromise;
    }

    refreshPromise = (async () => {
      try {
        await pb.collection('users').authRefresh();
        return true;
      } catch (err: unknown) {
        const status = (err as { status?: number })?.status;
        if (status === 401 || status === 404) {
          pb.authStore.clear();
        }
        return false;
      } finally {
        refreshPromise = null;
      }
    })();

    return refreshPromise;
  },

  logout(): void {
    pb.authStore.clear();
  },

  // Admin functions
  async createParticipant(data: {
    email: string;
    name: string;
    role?: 'admin' | 'user';
  }): Promise<User> {
    const unusablePassword = generateUnusablePassword();
    const created = await pb.collection('users').create<User>({
      email: data.email,
      password: unusablePassword,
      passwordConfirm: unusablePassword,
      name: data.name,
      role: data.role || 'user',
    });
    return created;
  },

  async fetchParticipants(): Promise<User[]> {
    const records = await pb.collection('users').getFullList<User>({
      sort: '-created',
    });
    return records;
  },

  async deleteParticipant(id: string): Promise<boolean> {
    try {
      await pb.collection('users').delete(id);
      return true;
    } catch (err) {
      console.error('Error deleting participant:', err);
      return false;
    }
  },
};
