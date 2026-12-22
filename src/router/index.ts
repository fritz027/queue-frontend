import { createRouter, createWebHistory } from 'vue-router';
import StaffLayout from '@/layouts/StaffLayout.vue';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: StaffLayout,
      children: [
        {
          path: '',
          name: 'issue',
          component: () => import('@/modules/queue/views/IssueView.vue'),
          meta: { title: 'Get a number' },
        },
        {
          path: 'teller',
          name: 'teller',
          component: () => import('@/modules/auth/views/TellerPage.vue'),
          meta: { title: 'Teller' },
        },
        {
          path: 'maintenance',
          name: 'maintenance',
          component: () => import('@/modules/transactions/views/MaintenanceView.vue'),
          meta: { title: 'Maintenance' },
        },
      ],
    },
    {
      path: '/display',
      name: 'display',
      component: () => import('@/modules/display/views/DisplayView.vue'),
      meta: { title: 'Now serving' },
    },
    {
      path: '/teller-mini',
      component: () => import('@/layouts/MiniLayout.vue'),
      children: [
        {
          path: '',
          name: 'teller-mini',
          component: () => import('@/modules/auth/views/TellerPage.vue'),
          props: { compact: true },
          meta: { title: 'Teller' },
        },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});

router.afterEach((to) => {
  document.title = `${String(to.meta.title ?? 'Queue')} | Teachers' Coop`;
});
