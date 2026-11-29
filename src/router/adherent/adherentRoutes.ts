import type { RouteRecordRaw } from 'vue-router'

const adherentRoute: RouteRecordRaw[] = [
  { path: '/impressionAttestation', name: 'impressionAttestation', component: () => import('../../views/adherent/impressionAttestation.vue'), meta: { title: 'Impression attestation' } },
  { path: '/attestationRedevance/:id/:numero', name: 'attestationRedevance', component: () => import('../../views/adherent/attestationRedevance.vue'), meta: { title: 'Attestation de redevance' } },
  { path: '/Attestation', name: 'Attestation', component: () => import('../../views/adherent/Attestation.vue') },
  { path: '/DemandePret', name: 'DemandePret', component: () => import('../../views/adherent/DemandePret.vue'), meta: { title: 'Demande de prêt' } },
  { path: '/SuiviPret', name: 'SuiviPret', component: () => import('../../views/adherent/SuiviPret.vue'), meta: { title: 'Suivi de prêt' } },
  { path: '/Accueil', name: 'Accueil', component: () => import('../../views/adherent/accueil/Accueil.vue') },
  { path: '/news/:id', name: 'news-detail', component: () => import('../../views/adherent/accueil/NewsDetail.vue'), props: true, meta: { title: 'Actualité' } },
]

export default adherentRoute
