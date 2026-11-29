import type { RouteRecordRaw } from 'vue-router'

const financeRoute: RouteRecordRaw[] = [
  { path: '/pret', name: 'Pret', component: () => import('../../views/finance/Pret.vue') },
  { path: '/Remboursement', name: 'Remboursement', component: () => import('../../views/finance/Remboursement.vue') },
  { path: '/Dashbord', name: 'Dashbord', component: () => import('../../views/finance/Dashbord.vue') },
]

export default financeRoute
