import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import DashboardView from './views/DashboardView.vue';
import ReportIssueView from './views/ReportIssueView.vue';
import ArchitectureView from './views/ArchitectureView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'dashboard', component: DashboardView },
    { path: '/report', name: 'report', component: ReportIssueView },
    { path: '/system', name: 'system', component: ArchitectureView },
  ],
});

createApp(App).use(router).mount('#app');
