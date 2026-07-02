import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  { path: '/',          name: 'landing',    component: () => import('@/views/LandingView.vue'),   meta: { public: true } },
  { path: '/login',     name: 'login',      component: () => import('@/views/LoginView.vue'),     meta: { public: true } },
  { path: '/register',  name: 'register',   component: () => import('@/views/RegisterView.vue'),  meta: { public: true } },
  { path: '/dashboard', name: 'dashboard',  component: () => import('@/views/DashboardView.vue'), meta: { auth: true } },
  { path: '/circles',   name: 'circles',    component: () => import('@/views/CirclesView.vue'),   meta: { auth: true } },
  { path: '/circles/:id/room', name: 'circle-room', component: () => import('@/views/CircleRoomView.vue'), meta: { auth: true } },
  { path: '/calendar',  name: 'calendar',   component: () => import('@/views/CalendarView.vue'),  meta: { auth: true } },
  { path: '/admin',     name: 'admin',      component: () => import('@/views/AdminView.vue'),     meta: { auth: true, role: 'admin' } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.auth && !auth.isLoggedIn) return { name: 'login' }
  if (to.meta.role === 'admin' && !auth.isAdmin) return { name: 'dashboard' }
  if (to.meta.public && auth.isLoggedIn && (to.name === 'login' || to.name === 'register')) {
    return { name: 'dashboard' }
  }
})

export default router
