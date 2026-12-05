import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import { isAuthenticated } from './services/auth';
import AuthView from './views/AuthView.vue';
import DashboardView from './views/DashboardView.vue';
import LandingView from './views/LandingView.vue';
import ReportIssueView from './views/ReportIssueView.vue';
import TransitView from './views/TransitView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'landing', component: LandingView },
    { path: '/auth', name: 'auth', component: AuthView },
    {
      path: '/pulse',
      name: 'pulse',
      component: DashboardView,
      meta: { requiresAuth: true },
    },
    {
      path: '/transit',
      name: 'transit',
      component: TransitView,
      meta: { requiresAuth: true },
    },
    {
      path: '/report',
      name: 'report',
      component: ReportIssueView,
      meta: { requiresAuth: true },
    },
  ],
});

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !isAuthenticated.value) {
    return {
      path: '/auth',
      query: { redirect: to.fullPath },
    };
  }
  return true;
});

createApp(App).use(router).mount('#app');
