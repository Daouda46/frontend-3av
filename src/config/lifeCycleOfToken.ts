// Gestion de l'expiration de session (réponse 401 de l'API)
import apiClient from './axios'
import Swal from 'sweetalert2'
import type { Router } from 'vue-router'

let installed = false
let handling = false

export function useAuth(router: Router) {
  if (installed) return
  installed = true

  const expireSession = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')

    // Déjà sur la page de connexion (ex : identifiants invalides) : rien à faire
    if (handling || router.currentRoute.value.meta.public) return
    handling = true

    Swal.fire({
      icon: 'warning',
      title: 'Session expirée',
      text: 'Veuillez vous reconnecter.',
      timer: 1500,
      showConfirmButton: false,
    }).then(() => {
      handling = false
      router.replace({ path: '/connexion', query: { redirect: router.currentRoute.value.fullPath } })
    })
  }

  apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) expireSession()
      return Promise.reject(error)
    },
  )
}
