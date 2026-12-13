import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { prefersReducedMotion } from '@/services/motion';

const DEFAULT_TITLE = 'Egel Bier Adventbox | 24 Dagen Handgekozen Biergenot';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
      meta: { title: DEFAULT_TITLE },
    },
    {
      path: '/bier/:day',
      name: 'beer-detail',
      component: () => import('@/views/BeerDetailView.vue'),
      props: true,
      meta: { title: 'Bier details | Egel Bier Adventbox' },
    },
    {
      path: '/inloggen',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { title: 'Inloggen | Egel Bier Adventbox' },
    },
    {
      path: '/registreren',
      redirect: '/inloggen',
    },
    {
      path: '/admin',
      name: 'admin-dashboard',
      component: () => import('@/views/AdminDashboardView.vue'),
      meta: { requiresAdmin: true, title: 'Beheer | Egel Bier Adventbox' },
    },
    {
      path: '/admin/bier/nieuw',
      name: 'admin-beer-create',
      component: () => import('@/views/AdminBeerEditView.vue'),
      meta: { requiresAdmin: true, title: 'Nieuw bier | Egel Bier Adventbox' },
    },
    {
      path: '/admin/bier/:id',
      name: 'admin-beer-edit',
      component: () => import('@/views/AdminBeerEditView.vue'),
      meta: { requiresAdmin: true, title: 'Bier bewerken | Egel Bier Adventbox' },
    },
    {
      path: '/wrapped/:slide?',
      name: 'wrapped',
      component: () => import('@/views/WrappedView.vue'),
      meta: { requiresAuth: true, title: 'Advent Wrapped | Egel Bier Adventbox' },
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
    const title = typeof to.meta.title === 'string' ? to.meta.title : DEFAULT_TITLE;
    document.title = title;
  }
});

export default router;
