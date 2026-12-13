import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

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
    },
    {
      path: '/inloggen',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
    },
    {
      path: '/registreren',
      redirect: '/inloggen',
    },
    {
      path: '/admin',
      name: 'admin-dashboard',
      component: () => import('@/views/AdminDashboardView.vue'),
      meta: { requiresAdmin: true },
    },
    {
      path: '/admin/bier/nieuw',
      name: 'admin-beer-create',
      component: () => import('@/views/AdminBeerEditView.vue'),
      meta: { requiresAdmin: true },
    },
    {
      path: '/admin/bier/:id',
      name: 'admin-beer-edit',
      component: () => import('@/views/AdminBeerEditView.vue'),
      meta: { requiresAdmin: true },
    },
    {
      path: '/wrapped/:slide?',
      name: 'wrapped',
      component: () => import('@/views/WrappedView.vue'),
      meta: { requiresAuth: true },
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
    return { top: 0, behavior: 'smooth' };
  },
});

router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore();
  if (to.meta.requiresAdmin) {
    if (!authStore.isAuthenticated) {
      return next({ name: 'login', query: { redirect: to.fullPath } });
    }
    if (!authStore.isAdmin) {
      return next({ name: 'home' });
    }
  } else if (to.meta.requiresAuth) {
    if (!authStore.isAuthenticated) {
      return next({ name: 'login', query: { redirect: to.fullPath } });
    }
  }
  next();
});

export default router;
