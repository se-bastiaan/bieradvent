import { vi } from 'vitest';
import { mockUsers } from './testData';

export function createMockPocketBase() {
  const authStore = {
    isValid: false,
    token: '',
    record: null as Record<string, unknown> | null,
    save: vi.fn((token: string, record: Record<string, unknown>) => {
      authStore.token = token;
      authStore.record = record;
      authStore.isValid = !!token && !!record;
    }),
    clear: vi.fn(() => {
      authStore.token = '';
      authStore.record = null;
      authStore.isValid = false;
    }),
  };

  const usersCollection = {
    requestOTP: vi.fn(async (_email: string) => ({
      otpId: 'mock_otp_12345',
    })),
    authWithOTP: vi.fn(async (_otpId: string, code: string) => {
      if (code === '000000') {
        throw new Error('Invalid OTP code');
      }
      const record = {
        id: mockUsers.user1.id,
        email: mockUsers.user1.email,
        name: mockUsers.user1.name,
        role: mockUsers.user1.role,
        created: mockUsers.user1.created,
        updated: mockUsers.user1.updated,
      };
      const token = 'mock_jwt_token_user';
      authStore.save(token, record);
      return { token, record };
    }),
    authRefresh: vi.fn(async () => {
      if (!authStore.record) {
        throw new Error('No auth record to refresh');
      }
      return {
        token: authStore.token,
        record: authStore.record,
      };
    }),
    getFullList: vi.fn(async () => Object.values(mockUsers)),
    create: vi.fn(async (data: Record<string, unknown>) => ({
      id: `usr_${Date.now()}`,
      role: 'user',
      ...data,
    })),
    delete: vi.fn(async (_id: string) => true),
    update: vi.fn(async (id: string, data: Record<string, unknown>) => ({
      id,
      ...data,
    })),
  };

  const beersCollection = {
    getFullList: vi.fn(async () => []),
    getOne: vi.fn(async (id: string) => ({ id })),
    update: vi.fn(async (id: string, data: Record<string, unknown>) => ({ id, ...data })),
  };

  const reviewsCollection = {
    getFullList: vi.fn(async () => []),
    create: vi.fn(async (data: Record<string, unknown>) => ({
      id: `rev_${Date.now()}`,
      ...data,
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
    })),
    update: vi.fn(async (id: string, data: Record<string, unknown>) => ({
      id,
      ...data,
      updated: new Date().toISOString(),
    })),
    delete: vi.fn(async (_id: string) => true),
  };

  const files = {
    getURL: vi.fn((record: { id: string }, filename: string, options?: { thumb?: string }) => {
      const thumbQuery = options?.thumb ? `?thumb=${options.thumb}` : '';
      return `http://127.0.0.1:8090/api/files/beers/${record.id}/${filename}${thumbQuery}`;
    }),
  };

  const send = vi.fn(async (_path: string, _options?: Record<string, unknown>) => {
    return [];
  });

  const collection = vi.fn((name: string) => {
    switch (name) {
      case 'users':
        return usersCollection;
      case 'beers':
        return beersCollection;
      case 'reviews':
        return reviewsCollection;
      default:
        return {
          getFullList: vi.fn(async () => []),
          getOne: vi.fn(async (id: string) => ({ id })),
          create: vi.fn(async (data: Record<string, unknown>) => ({ id: 'mock_id', ...data })),
          update: vi.fn(async (id: string, data: Record<string, unknown>) => ({ id, ...data })),
          delete: vi.fn(async () => true),
        };
    }
  });

  return {
    authStore,
    collection,
    usersCollection,
    beersCollection,
    reviewsCollection,
    files,
    send,
    baseURL: 'http://127.0.0.1:8090',
  };
}
