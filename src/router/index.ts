import { createRouter, createWebHistory } from 'vue-router'
import AuthRoutes from './auth/authRoutes'
import parametrageRoute from './parametrage/parametrageRoute'
import financeRoute from './finance/financeRoute'
import adherentRoute from './adherent/adherentRoutes'
import rapportRoute from './rapport/rapportRoutes'
import prestationRoutes from './prestation/prestationRoutes'
import { findMenuEntry } from '../layout/menu'

declare module 'vue-router' {
  interface RouteMeta {
    /** Page accessible sans être connecté */
    public?: boolean
    /** 'blank' = plein écran, sans sidebar ni topbar */
    layout?: 'default' | 'blank'
    title?: string
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...AuthRoutes,
    ...financeRoute,
    ...parametrageRoute,
    ...adherentRoute,
    ...rapportRoute,
    ...prestationRoutes,
    { path: '/:pathMatch(.*)*', redirect: '/Dashbord' },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.path !== from.path) return { top: 0 }
  },
})

const isLoggedIn = () => !!localStorage.getItem('authToken')

// Garde globale d'authentification
router.beforeEach((to) => {
  if (!to.meta.public && !isLoggedIn()) {
    return { path: '/connexion', query: to.fullPath !== '/' && to.fullPath !== '/Dashbord' ? { redirect: to.fullPath } : {} }
  }
  if (to.name === 'Login' && isLoggedIn()) {
    return { name: 'Dashbord' }
  }
})

// Titre de l'onglet
router.afterEach((to) => {
  const label = findMenuEntry(to.name)?.item.label ?? to.meta.title
  document.title = label ? `${label} · Mutuelle 3AV` : 'Mutuelle 3AV'
})

export default router
