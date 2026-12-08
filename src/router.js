import { createRouter, createWebHistory } from 'vue-router'

const VehicleView = () => import('./views/VehicleView.vue')

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/vehicle' },
    { path: '/vehicle', component: VehicleView },
    { path: '/discover', component: () => import('./views/DiscoverView.vue') },
    { path: '/profile', component: () => import('./views/ProfileView.vue') },
    { path: '/charger', component: () => import('./views/ChargerView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/vehicle' }
  ],
  scrollBehavior: () => ({ top: 0 })
})

export default router
