import { describe, it, expect, vi, beforeEach } from 'vitest';
import router from '@/router';
import { useAuthStore } from '@/stores/auth';
import { authService } from '@/services/auth';
import { brandConfig } from '@/services/brand';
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

  it('redirects unauthenticated visitors from /wrapped to /login with redirect query', async () => {
    await router.push('/wrapped');
    expect(router.currentRoute.value.name).toBe('login');
    expect(router.currentRoute.value.path).toBe('/login');
    expect(router.currentRoute.value.query.redirect).toBe('/wrapped');
  });

  it('redirects unauthenticated visitors from /admin to /login', async () => {
    await router.push('/admin');
    expect(router.currentRoute.value.name).toBe('login');
    expect(router.currentRoute.value.path).toBe('/login');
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

  it('redirects /wrapped routes to home when wrapped is disabled in brandConfig', async () => {
    brandConfig.wrapped = false;
    try {
      await router.push('/wrapped');
      expect(router.currentRoute.value.name).toBe('home');

      const authStore = useAuthStore();
      authStore.user = mockUsers.user1;
      vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);

      await router.push('/wrapped/summary');
      expect(router.currentRoute.value.name).toBe('home');
    } finally {
      brandConfig.wrapped = true;
    }
  });

  it('guards /admin/beer/* routes, allows /beer/:day, and redirects legacy Dutch URLs to home', async () => {
    await router.push('/beer/5');
    expect(router.currentRoute.value.name).toBe('beer-detail');
    expect(router.currentRoute.value.params.day).toBe('5');

    for (const legacyPath of ['/inloggen', '/registreren', '/bier/5']) {
      await router.push(legacyPath);
      expect(router.currentRoute.value.name).toBe('home');
      expect(router.currentRoute.value.path).toBe('/');
    }

    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);
    await router.push('/admin/beer/new');
    expect(router.currentRoute.value.name).toBe('home');

    authStore.user = mockUsers.admin;
    await router.push('/admin/beer/beer_01');
    expect(router.currentRoute.value.name).toBe('admin-beer-edit');
    expect(router.currentRoute.value.params.id).toBe('beer_01');
  });
});
