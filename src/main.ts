import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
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
    { path: '/pulse', name: 'pulse', component: DashboardView },
    { path: '/transit', name: 'transit', component: TransitView },
    { path: '/report', name: 'report', component: ReportIssueView },
  ],
});

createApp(App).use(router).mount('#app');
