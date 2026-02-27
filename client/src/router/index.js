import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { guest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Register.vue'),
    meta: { guest: true }
  },
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/group/:id',
    name: 'Group',
    component: () => import('../views/Group.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/create-group',
    name: 'CreateGroup',
    component: () => import('../views/CreateGroup.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/join-group',
    name: 'JoinGroup',
    component: () => import('../views/JoinGroup.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/bills/:groupId',
    name: 'Bills',
    component: () => import('../views/Bills.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/create-bill/:groupId',
    name: 'CreateBill',
    component: () => import('../views/CreateBill.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/bill-detail/:billId',
    name: 'BillDetail',
    component: () => import('../views/BillDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/approvals/:groupId',
    name: 'Approvals',
    component: () => import('../views/Approvals.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('../views/Profile.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/invite/:code',
    name: 'Invite',
    component: () => import('../views/Invite.vue'),
    meta: { guest: true }
  },
  {
    path: '/announcements/:groupId',
    name: 'Announcements',
    component: () => import('../views/Announcements.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/polls/:groupId',
    name: 'Polls',
    component: () => import('../views/Polls.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/poll-detail/:pollId',
    name: 'PollDetail',
    component: () => import('../views/PollDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/members/:groupId',
    name: 'Members',
    component: () => import('../views/Members.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (to.meta.requiresAuth && !userStore.token) {
    next('/login')
  } else if (to.meta.guest && userStore.token) {
    next('/')
  } else {
    next()
  }
})

export default router
