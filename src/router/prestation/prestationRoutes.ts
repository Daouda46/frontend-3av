import type { RouteRecordRaw } from 'vue-router'

const prestationRoutes: RouteRecordRaw[] = [
  { path: '/TypePrestation', name: 'TypePrestation', component: () => import('../../views/prestation/TypePrestation.vue') },
  { path: '/PretDemande', name: 'PretDemande', component: () => import('../../views/prestation/PretDemande.vue') },
  { path: '/PrestationDemande', name: 'PrestationDemande', component: () => import('../../views/prestation/PrestationDemande.vue') },
  { path: '/DemandePrestation', name: 'DemandePrestation', component: () => import('../../views/prestation/DemandePrestation.vue') },
  { path: '/SuiviPrestation', name: 'SuiviPrestation', component: () => import('../../views/prestation/SuiviPrestation.vue'), meta: { title: 'Suivi des prestations' } },
]

export default prestationRoutes
