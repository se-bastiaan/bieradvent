import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { prefersReducedMotion } from '@/services/motion';
import { brandConfig } from '@/services/brand';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
      meta: { titleSuffix: '' },
    },
    {
      path: '/bier/:day',
      name: 'beer-detail',
      component: () => import('@/views/BeerDetailView.vue'),
      props: true,
      meta: { titlePrefix: 'Bier details' },
    },
    {
      path: '/inloggen',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { titlePrefix: 'Inloggen' },
    },
    {
      path: '/registreren',
      redirect: '/inloggen',
    },
    {
      path: '/admin',
      name: 'admin-dashboard',
      component: () => import('@/views/AdminDashboardView.vue'),
      meta: { requiresAdmin: true, titlePrefix: 'Beheer' },
    },
    {
      path: '/admin/bier/nieuw',
      name: 'admin-beer-create',
      component: () => import('@/views/AdminBeerEditView.vue'),
      meta: { requiresAdmin: true, titlePrefix: 'Nieuw bier' },
    },
    {
      path: '/admin/bier/:id',
      name: 'admin-beer-edit',
      component: () => import('@/views/AdminBeerEditView.vue'),
      meta: { requiresAdmin: true, titlePrefix: 'Bier bewerken' },
    },
    {
      path: '/wrapped/:slide?',
      name: 'wrapped',
      component: () => import('@/views/WrappedView.vue'),
      meta: { requiresAuth: true, titlePrefix: 'Advent Wrapped' },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    return { top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' };
  },
});

router.beforeEach((to) => {
  const authStore = useAuthStore();
  if (to.meta.requiresAdmin) {
    if (!authStore.isAuthenticated) {
      return { name: 'login', query: { redirect: to.fullPath } };
    }
    if (!authStore.isAdmin) {
      return { name: 'home' };
    }
  } else if (to.meta.requiresAuth) {
    if (!authStore.isAuthenticated) {
      return { name: 'login', query: { redirect: to.fullPath } };
    }
  }
  return true;
});

router.afterEach((to) => {
  if (typeof document !== 'undefined') {
    const prefix = typeof to.meta.titlePrefix === 'string' ? to.meta.titlePrefix : '';
    document.title = prefix
      ? `${prefix} | ${brandConfig.name}`
      : `${brandConfig.name} | ${brandConfig.tagline}`;
  }
});

export default router;
