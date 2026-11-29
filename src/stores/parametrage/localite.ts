import {defineStore} from 'pinia';
import { toast } from "vue3-toastify";
import "vue3-toastify/dist/index.css";
import apiUrl from "@/config/axios";
import { authHeader } from "@/config/authHeader";

interface Localite {
  id?: number;
  code: string;
  libelle: string;
}
export const useLocalite = defineStore("localite",{
    
    state:()=>{
        return {
            stateLocalite: [] as Localite[]
        }
    },
    getters: {
            getterLocalite: (state) => state.stateLocalite,
    },
    actions:{
        
        //Localite de recupération des structures cadres logiques
        async getLocalite () {
            try {
                // on lance l'api de recuperation des données
                const response = await apiUrl.get(`/localite_index`, { headers: authHeader() }); 
                // on stocke les données dans le state
                this.stateLocalite = response.data || []; 
            } catch (error) {
                //ici on gère les erreurs
                console.log("Erreur survenue", error);
                toast.error("Une erreur est survenue lors de la récupération des Localites.");
                    }
            },
        
        async AjouterLocalite (localite: Localite) {
            try {
                // on lance l'api d'ajout des données
                await apiUrl.post(`/localite_store`, localite, { headers: authHeader() });
                // on recupère le getter avec les datas ajoutées
                this.getLocalite();
                //on notifie l'utilisateur du succès de l'opération
                toast.success("Enregistrement effectuée avec succès.");
            } catch (error) {
                //gestion des erreurs et de leur retour à l'utilisateur )
                console.log("Erreur survenue", error);
                toast.error("Une erreur est survenue lors de l'enregistrement.");
            }
        },
        async modifierLocalite(localite: Localite){
            try {
                // on lance l'api de modification des données
                const response = await apiUrl.put(`/localite_update/${localite.id}`, localite, { headers: authHeader() });
                //on recherche l'index ou lid = a ce que l'index que que l'user modifié
                const index = this.stateLocalite.findIndex((t) => t.id === localite.id);
                this.stateLocalite[index] = response.data; //on passe a l'index la modification
                // on recupère le getter avec les datas modifiées
                this.getLocalite();
                // on notifie l'utilisateur du succès de l'opération
                toast.success("Modification effectuée avec succès.");
            } catch (error) {
                //gestion des erreurs et de leur retour à l'utilisateur
                console.log("Erreur survenue", error);
                toast.error("Une erreur est survenue lors de la modification.");
            }
        },
        async supprimerLocalite(id: number){

            try {
                await apiUrl.delete(`/localite_delete/${id}`,{
                    headers: authHeader()
                });
                this.stateLocalite = this.stateLocalite.filter((item) => item.id !== id);
                this.getLocalite();
                toast.success("Suppression effectuée avec succès.");
            } catch (error) {
                console.error("Erreur de suppression: ", error);
                toast.error("Une erreur est survenue lors de la suppression");
            }
        },
    }
});