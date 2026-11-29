import type { RouteRecordRaw } from 'vue-router'

const rapportRoute: RouteRecordRaw[] = [
  { path: '/rapportCotisation', name: 'rapportCotisation', component: () => import('../../views/rapport/rapportCotisation.vue') },
  { path: '/rapportPrestation', name: 'rapportPrestation', component: () => import('../../views/rapport/rapportPrestation.vue') },
  { path: '/rapportTrimestriel', name: 'rapportTrimestriel', component: () => import('../../views/rapport/rapportTrimestriel.vue') },
]

export default rapportRoute
