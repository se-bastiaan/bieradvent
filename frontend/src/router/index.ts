import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { prefersReducedMotion } from '@/services/motion';
import { brandConfig } from '@/services/brand';
import { t } from '@/i18n';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/bier/:day',
      name: 'beer-detail',
      component: () => import('@/views/BeerDetailView.vue'),
      props: true,
      meta: { titleKey: 'routes.beerDetail' },
    },
    {
      path: '/inloggen',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { titleKey: 'routes.login' },
    },
    {
      path: '/registreren',
      redirect: '/inloggen',
    },
    {
      path: '/admin',
      name: 'admin-dashboard',
      component: () => import('@/views/AdminDashboardView.vue'),
      meta: { requiresAdmin: true, titleKey: 'routes.adminDashboard' },
    },
    {
      path: '/admin/bier/nieuw',
      name: 'admin-beer-create',
      component: () => import('@/views/AdminBeerEditView.vue'),
      meta: { requiresAdmin: true, titleKey: 'routes.adminBeerCreate' },
    },
    {
      path: '/admin/bier/:id',
      name: 'admin-beer-edit',
      component: () => import('@/views/AdminBeerEditView.vue'),
      meta: { requiresAdmin: true, titleKey: 'routes.adminBeerEdit' },
    },
    {
      path: '/wrapped/:slide?',
      name: 'wrapped',
      component: () => import('@/views/WrappedView.vue'),
      meta: { requiresAuth: true, titleKey: 'routes.wrapped' },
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
    const titleKey = typeof to.meta.titleKey === 'string' ? to.meta.titleKey : '';
    const prefix = titleKey ? t(titleKey) : '';
    document.title = prefix
      ? `${prefix} | ${brandConfig.name}`
      : `${brandConfig.name} | ${brandConfig.tagline}`;
  }
});

export default router;
