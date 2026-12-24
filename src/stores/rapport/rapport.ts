import { defineStore } from 'pinia'
import { toast } from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'
import apiUrl from '@/config/axios'
// import { type Role} from '../../shared/interfaces/index'
import { authHeader } from '@/config/authHeader'

interface CotisationRapportCredentiel {
  id?: number
  total?: number
  cotisation?: number
  nom_prenom?: string
  matricule?: string
  section?: string
  telephone: string
  libelle_service: string
  total_montant: number
  montant_total_avec_interet: number
  montant_rembourser: number
  reste_a_payer: number
  montant_trimestre_encours: number
  montant_trimestre_encours_divise: number
  cotisation_trimestre: number
}

export interface RapportPrestation {
  // null : pas de filtre sur ce critère
  trimestre_id: number | null
  trimestre: string | null
  annee: number | string | null
  lignes: {
    ordre: number
    date: string | null
    nom_prenom: string
    matricule: string | null
    service: string | null
    contact: string | null
    objet: string | null
    observation: string | null
    montant: number
    frais: number
  }[]
  totaux: { montant: number; frais: number }
}

export const useRapportCotisation = defineStore('rapportCotisation', {
  state: () => {
    return {
      stateRapportCotisation: [] as CotisationRapportCredentiel[],
      stateRapportPrestation: null as RapportPrestation | null,
    }
  },
  getters: {
    getterRapportRapportCotisation: (state) => state.stateRapportCotisation,
  },
  actions: {
    // recupération des données
    async getRapportCotisation() {
      try {
        // on lance l'api de recuperation des données
        const response = await apiUrl.get(`/rapportCotisation`, { headers: authHeader() })
        // on stocke les données dans le state
        this.stateRapportCotisation = response.data || []
      } catch (error) {
        //ici on gère les erreurs
        console.log('Erreur survenue', error)
        toast.error('Une erreur est survenue lors de la donnée.')
      }
    },

    /** Prestations acceptées, filtres facultatifs ('' = tout) ; renvoie true si le chargement a réussi */
    async getRapportPrestation(annee: string, trimestreId: number | ''): Promise<boolean> {
      try {
        const response = await apiUrl.get(`/rapportAssistances`, {
          headers: authHeader(),
          params: { annee: annee || undefined, trimestre_id: trimestreId || undefined },
        })
        // Une ancienne version de l'API renverrait une autre période que celle demandée
        const { trimestre_id, annee: anneeRecue } = response.data ?? {}
        if (
          trimestre_id === undefined ||
          String(trimestre_id ?? '') !== String(trimestreId) ||
          String(anneeRecue ?? '') !== String(annee)
        ) {
          throw new Error("L'API rapportAssistances n'a pas appliqué les filtres demandés")
        }
        this.stateRapportPrestation = response.data
        return true
      } catch (error) {
        console.error('Erreur survenue', error)
        // on n'affiche pas les données d'une autre période
        this.stateRapportPrestation = null
        toast.error('Une erreur est survenue lors du chargement du rapport.')
        return false
      }
    },
  },
})
