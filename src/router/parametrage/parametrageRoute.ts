import type { RouteRecordRaw } from 'vue-router'

const parametrageRoute: RouteRecordRaw[] = [
  { path: '/exerciceBudgetaire', name: 'exerciceBudgetaire', component: () => import('../../views/parametrage/exerciceBudgetaire.vue') },
  { path: '/Trimestre', name: 'Trimestre', component: () => import('../../views/parametrage/Trimestre.vue') },
  { path: '/Caisse', name: 'Caisse', component: () => import('../../views/bureau/Caisse.vue') },
  { path: '/ParametrageCotisation', name: 'ParametrageCotisation', component: () => import('../../views/bureau/ParametrageCotisation.vue') },
  { path: '/StructureControlle', name: 'StructureControlle', component: () => import('../../views/parametrage/StructureControlle.vue') },
  { path: '/TheFonction', name: 'TheFonction', component: () => import('../../views/parametrage/TheFonction.vue') },
  { path: '/Actualite', name: 'Actualite', component: () => import('../../views/parametrage/Actualite.vue') },
  { path: '/Imagerie', name: 'Imagerie', component: () => import('../../views/parametrage/Imagerie.vue') },
  { path: '/Grade', name: 'Grade', component: () => import('../../views/parametrage/Grade.vue') },
  { path: '/Localite', name: 'Localite', component: () => import('../../views/parametrage/Localite.vue') },
  { path: '/NumeroVert', name: 'NumeroVert', component: () => import('../../views/parametrage/NumeroVert.vue') },
  { path: '/Service', name: 'Service', component: () => import('../../views/parametrage/Service.vue') },
  { path: '/Role', name: 'Role', component: () => import('../../views/parametrage/Role.vue') },
  { path: '/Emploi', name: 'Emploi', component: () => import('../../views/parametrage/Emploi.vue') },
]

export default parametrageRoute
