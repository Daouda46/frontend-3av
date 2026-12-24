import { defineStore } from 'pinia'
import { toast } from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'
import apiUrl from '@/config/axios'
import { authHeader } from '@/config/authHeader'
import { messageErreurApi } from '@/config/apiForm'

export interface NumeroVert {
  id: number
  name: string
  numero: string
  localite: string
}
export type NumeroVertForm = Omit<NumeroVert, 'id'>

export const useNumeroVert = defineStore('numeroVert', {
  state: () => ({
    stateNumeroVert: [] as NumeroVert[],
  }),
  getters: {
    getterNumeroVert: (state) => state.stateNumeroVert,
  },
  // Ajout, modification et suppression renvoient true si l'opération a réussi
  actions: {
    async getNumeroVert() {
      try {
        const response = await apiUrl.get('/numero_vert_index', { headers: authHeader() })
        this.stateNumeroVert = response.data || []
      } catch (error) {
        console.error('Erreur survenue', error)
        toast.error('Une erreur est survenue lors de la récupération des numéros verts.')
      }
    },

    async ajouterNumeroVert(data: NumeroVertForm): Promise<boolean> {
      try {
        await apiUrl.post('/numero_vert_store', data, { headers: authHeader() })
        await this.getNumeroVert()
        toast.success('Numéro vert enregistré avec succès.')
        return true
      } catch (error) {
        console.error('Erreur survenue', error)
        toast.error(messageErreurApi(error, "Une erreur est survenue lors de l'enregistrement."))
        return false
      }
    },

    async modifierNumeroVert(id: number, data: NumeroVertForm): Promise<boolean> {
      try {
        await apiUrl.put(`/numero_vert_update/${id}`, data, { headers: authHeader() })
        await this.getNumeroVert()
        toast.success('Numéro vert modifié avec succès.')
        return true
      } catch (error) {
        console.error('Erreur survenue', error)
        toast.error(messageErreurApi(error, 'Une erreur est survenue lors de la modification.'))
        return false
      }
    },

    async supprimerNumeroVert(id: number): Promise<boolean> {
      try {
        await apiUrl.delete(`/numero_vert_delete/${id}`, { headers: authHeader() })
        await this.getNumeroVert()
        toast.success('Numéro vert supprimé avec succès.')
        return true
      } catch (error) {
        console.error('Erreur de suppression', error)
        toast.error(messageErreurApi(error, 'Une erreur est survenue lors de la suppression.'))
        return false
      }
    },
  },
})
