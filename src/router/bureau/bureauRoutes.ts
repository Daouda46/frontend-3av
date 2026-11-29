import type { RouteRecordRaw } from 'vue-router'

const bureauRoute: RouteRecordRaw[] = [
  { path: '/Caisse', name: 'Caisse', component: () => import('../../views/bureau/Caisse.vue') },
]

export default bureauRoute
