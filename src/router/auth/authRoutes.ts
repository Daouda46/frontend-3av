import type { RouteRecordRaw } from 'vue-router'

const AuthRoutes: RouteRecordRaw[] = [
  { path: '/', redirect: '/Dashbord' },
  {
    path: '/connexion',
    name: 'Login',
    component: () => import('../../views/auth/Login.vue'),
    meta: { public: true, layout: 'blank', title: 'Connexion' },
  },
  {
    path: '/PageExpire',
    name: 'PageExpire',
    component: () => import('../../views/auth/PageExpire.vue'),
    meta: { public: true, layout: 'blank', title: 'Abonnement expiré' },
  },
  { path: '/Personnel', name: 'Personnel', component: () => import('../../views/auth/Personnel.vue') },
  {
    path: '/importMutualiste',
    name: 'importMutualiste',
    component: () => import('../../views/auth/importMutualiste.vue'),
    meta: { title: 'Import des mutualistes' },
  },
]

export default AuthRoutes
