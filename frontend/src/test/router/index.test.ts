import { describe, it, expect, vi, beforeEach } from 'vitest';
import router from '@/router';
import { useAuthStore } from '@/stores/auth';
import { authService } from '@/services/auth';
import { mockUsers } from '../mocks/testData';

describe('Vue Router Guards & Titles', () => {
  beforeEach(async () => {
    vi.restoreAllMocks();
    const authStore = useAuthStore();
    authStore.user = null;
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(false);
    await router.push('/');
    await router.isReady();
  });

  it('redirects unauthenticated visitors from /wrapped to /inloggen with redirect query', async () => {
    await router.push('/wrapped');
    expect(router.currentRoute.value.name).toBe('login');
    expect(router.currentRoute.value.query.redirect).toBe('/wrapped');
  });

  it('redirects unauthenticated visitors from /admin to /inloggen', async () => {
    await router.push('/admin');
    expect(router.currentRoute.value.name).toBe('login');
    expect(router.currentRoute.value.query.redirect).toBe('/admin');
  });

  it('redirects regular authenticated users away from /admin to home', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);

    await router.push('/admin');
    expect(router.currentRoute.value.name).toBe('home');
  });

  it('allows admin users to access /admin and updates document.title', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.admin;
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);

    await router.push('/admin');
    expect(router.currentRoute.value.name).toBe('admin-dashboard');
    expect(document.title).toContain('Beheer');
  });

  it('allows authenticated users to access /wrapped/:slide?', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);

    await router.push('/wrapped/top-5');
    expect(router.currentRoute.value.name).toBe('wrapped');
    expect(router.currentRoute.value.params.slide).toBe('top-5');
    expect(document.title).toContain('Advent Wrapped');
  });
});
