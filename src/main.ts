import 'bootstrap/dist/css/bootstrap.min.css'
import 'sweetalert2/dist/sweetalert2.min.css'
import 'vue-search-select/dist/VueSearchSelect.css'
import './assets/main.css'

// Une seule instance de Bootstrap JS (modales, dropdowns, tooltips)
import 'bootstrap'

import { createApp, defineAsyncComponent } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { useAuth } from './config/lifeCycleOfToken'
import { useAuthStore } from './stores/auth/user'

const app = createApp(App)
app.use(createPinia())
// ApexCharts chargé à la demande (uniquement sur les pages avec graphiques)
app.component('apexchart', defineAsyncComponent(() => import('vue3-apexcharts')))
app.use(router)
useAuth(router)

// Restaure l'état utilisateur avant le premier rendu
useAuthStore().initializeAuth()

// Attend la résolution de la 1re route (évite un flash du mauvais layout)
router.isReady().then(() => app.mount('#app'))
