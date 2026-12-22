<template>
  <div class="prestation-demande-page">
    <Loader :isLoading="isLoading" />

    <!-- En-tête -->
    <div class="pd-header">
      <div>
        <h2 class="pd-title">Demandes de prestation</h2>
        <p class="pd-subtitle">Enregistrez, suivez et modifiez les demandes de prestation des membres.</p>
      </div>
      <button type="button" class="btn btn-primary btn-lg" @click="ouvrirCreation">
        <i class="bi bi-plus-lg"></i> Nouvelle demande
      </button>
    </div>

    <!-- Indicateurs -->
    <div class="pd-stats">
      <button
        v-for="s in stats"
        :key="s.key"
        type="button"
        class="pd-stat"
        :class="[s.tone, { active: filtreStatut === s.key }]"
        @click="filtreStatut = filtreStatut === s.key ? 'tous' : s.key"
      >
        <span class="pd-stat-icon"><i :class="s.icon"></i></span>
        <span class="pd-stat-body">
          <span class="pd-stat-label">{{ s.label }}</span>
          <span class="pd-stat-value">{{ s.count }}</span>
          <span class="pd-stat-amount">{{ formatFCFA(s.montant) }}</span>
        </span>
      </button>
    </div>

    <!-- Barre d'outils -->
    <div class="pd-toolbar surface">
      <div class="pd-search">
        <i class="bi bi-search"></i>
        <input
          v-model="recherche"
          type="search"
          class="form-control"
          placeholder="Rechercher un nom, un matricule, une prestation…"
        />
      </div>
      <select v-model="filtreStatut" class="form-select pd-filter" aria-label="Filtrer par statut">
        <option value="tous">Tous les statuts</option>
        <option v-for="(s, code) in STATUTS" :key="code" :value="String(code)">{{ s.label }}</option>
      </select>
    </div>

    <!-- Tableau -->
    <div class="surface pd-table-wrap">
      <div class="table-responsive">
        <table class="table table-hover align-middle">
          <thead>
            <tr>
              <th class="text-center">N°</th>
              <th>Membre</th>
              <th>Prestation</th>
              <th class="text-end">Montant</th>
              <th>Date</th>
              <th class="text-center">Justificatif</th>
              <th class="text-center">Statut</th>
              <th class="text-center">Actions</th>
            </tr>
          </thead>
          <tbody v-if="demandesPaginees.length">
            <tr v-for="(item, i) in demandesPaginees" :key="item.id">
              <td class="text-center text-muted">{{ (page - 1) * parPage + i + 1 }}</td>
              <td>
                <div class="pd-member">
                  <span class="pd-avatar">{{ initiales(item) }}</span>
                  <div>
                    <strong>
                      <span v-if="matriculeDe(item)" class="pd-matricule">{{ matriculeDe(item) }}</span>
                      {{ nomComplet(item) }}
                    </strong>
                    <small>{{ item.telephone || '—' }}</small>
                  </div>
                </div>
              </td>
              <td><span class="pd-pay">{{ item.libelle || '—' }}</span></td>
              <td class="text-end text-primary fw-bold">{{ formatFCFA(item.montant) }}</td>
              <td class="text-nowrap">{{ item.date_demande || '—' }}</td>
              <td class="text-center">
                <a
                  v-if="item.fichier"
                  :href="`${fileUrl}/${item.fichier}`"
                  target="_blank"
                  rel="noopener"
                  class="pd-file"
                  title="Voir le justificatif"
                >
                  <i :class="estPdf(item.fichier) ? 'bi bi-file-earmark-pdf' : 'bi bi-file-earmark-image'"></i>
                </a>
                <span v-else class="text-muted">—</span>
              </td>
              <td class="text-center">
                <span class="pd-badge" :class="statutInfo(item.statut).tone">
                  {{ statutInfo(item.statut).label }}
                </span>
              </td>
              <td class="text-center">
                <div class="pd-actions">
                  <button
                    type="button"
                    class="pd-act edit"
                    :disabled="Number(item.statut) !== 1"
                    :title="Number(item.statut) === 1 ? 'Modifier' : 'Seule une demande en cours peut être modifiée'"
                    @click="ouvrirModification(item)"
                  >
                    <i class="bi bi-pencil-square"></i>
                  </button>
                  <button
                    type="button"
                    class="pd-act delete"
                    :disabled="Number(item.statut) !== 1"
                    :title="Number(item.statut) === 1 ? 'Supprimer' : 'Seule une demande en cours peut être supprimée'"
                    @click="supprimer(item)"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr>
              <td colspan="8" class="pd-empty">
                <span><i class="bi bi-file-earmark-text"></i></span>
                <p>{{ recherche || filtreStatut !== 'tous' ? 'Aucune demande ne correspond à votre recherche' : 'Aucune demande de prestation pour le moment' }}</p>
                <button v-if="!recherche && filtreStatut === 'tous'" class="btn btn-primary btn-sm" @click="ouvrirCreation">
                  <i class="bi bi-plus-lg"></i> Créer la première demande
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="demandesFiltrees.length > parPage" class="pd-pagination">
        <small class="text-muted">
          {{ (page - 1) * parPage + 1 }}–{{ Math.min(page * parPage, demandesFiltrees.length) }} sur {{ demandesFiltrees.length }}
        </small>
        <div class="btn-group">
          <button class="btn btn-light btn-sm" :disabled="page === 1" @click="page--">
            <i class="bi bi-chevron-left"></i>
          </button>
          <button class="btn btn-light btn-sm" disabled>{{ page }} / {{ totalPages }}</button>
          <button class="btn btn-light btn-sm" :disabled="page === totalPages" @click="page++">
            <i class="bi bi-chevron-right"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Modale création / modification -->
    <div ref="modalRef" class="modal fade" tabindex="-1" data-bs-backdrop="static" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <div>
              <h5 class="modal-title">{{ editionId ? 'Modifier la demande de prestation' : 'Nouvelle demande de prestation' }}</h5>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fermer"></button>
          </div>

          <form novalidate @submit.prevent="enregistrer">
            <div class="modal-body">
              <div class="row g-4">
                <!-- Membre -->
                <div v-if="estAdmin" class="col-12">
                  <label class="form-label">Membre demandeur <span class="text-danger">*</span></label>
                  <div class="pd-member-select" :class="{ 'is-invalid': erreurs.user_id }">
                    <model-list-select
                      v-model="form.user_id"
                      :list="membresOptions"
                      option-value="id"
                      option-text="label"
                      placeholder="Rechercher par matricule, nom ou prénom…"
                    />
                  </div>
                  <div v-if="erreurs.user_id" class="pd-error">{{ erreurs.user_id }}</div>
                  <div v-else-if="membreChoisi" class="pd-member-info">
                    <span class="pd-avatar">{{ initiales(membreChoisi) }}</span>
                    <span>
                      <strong>{{ [membreChoisi.matricule, membreChoisi.nom, membreChoisi.prenom].filter(Boolean).join(' - ') }}</strong>
                      <small v-if="membreChoisi.telephone"><i class="bi bi-telephone"></i> {{ membreChoisi.telephone }}</small>
                    </span>
                  </div>
                </div>

                <div v-else class="col-12">
                  <div class="form-text m-0"><i class="bi bi-info-circle"></i> La demande sera enregistrée à votre nom.</div>
                </div>

                <!-- Type de prestation -->
                <div class="col-md-6">
                  <label class="form-label" for="pd-type">Type de prestation <span class="text-danger">*</span></label>
                  <select
                    id="pd-type"
                    v-model="form.type_prestation_id"
                    class="form-select"
                    :class="{ 'is-invalid': erreurs.type_prestation_id }"
                  >
                    <option value="">Sélectionnez un type</option>
                    <option v-for="t in typeStore.getterTypePrestation" :key="t.id" :value="t.id">{{ t.libelle }}</option>
                  </select>
                  <div v-if="erreurs.type_prestation_id" class="pd-error">{{ erreurs.type_prestation_id }}</div>
                </div>

                <!-- Montant du type choisi -->
                <div class="col-md-6">
                  <div class="pd-recap">
                    <div><span>Montant de la prestation</span><strong>{{ typeChoisi ? formatFCFA(typeChoisi.montant) : '—' }}</strong></div>
                  </div>
                </div>

                <!-- Observation -->
                <div class="col-md-6">
                  <label class="form-label" for="pd-observation">Observation <span class="text-muted fw-normal">(facultatif)</span></label>
                  <textarea
                    id="pd-observation"
                    v-model="form.observation"
                    class="form-control"
                    rows="3"
                    maxlength="255"
                    placeholder="Précisions sur la demande…"
                  ></textarea>
                </div>

                <!-- Justificatif -->
                <div class="col-md-6">
                  <label class="form-label">Justificatif <span class="text-muted fw-normal">(facultatif)</span></label>
                  <label class="pd-upload" :class="{ 'has-file': fichier, 'is-invalid': erreurs.fichier }">
                    <input ref="fileRef" type="file" accept=".jpg,.jpeg,.png,.pdf" @change="choisirFichier" />
                    <i :class="fichier ? 'bi bi-file-earmark-check' : 'bi bi-cloud-arrow-up'"></i>
                    <span v-if="fichier" class="pd-upload-name">{{ fichier.name }}</span>
                    <span v-else-if="fichierExistant" class="pd-upload-name">Fichier actuel conservé · cliquer pour remplacer</span>
                    <span v-else>JPG, PNG ou PDF · 5 Mo max</span>
                  </label>
                  <button v-if="fichier" type="button" class="btn btn-link btn-sm px-0" @click="retirerFichier">
                    <i class="bi bi-x-circle"></i> Retirer le fichier
                  </button>
                  <div v-if="erreurs.fichier" class="pd-error">{{ erreurs.fichier }}</div>
                </div>
              </div>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Annuler</button>
              <button type="submit" class="btn btn-primary" :disabled="enregistrement">
                <span v-if="enregistrement" class="spinner-border spinner-border-sm"></span>
                <i v-else class="bi bi-check-lg"></i>
                {{ editionId ? 'Enregistrer les modifications' : 'Enregistrer la demande' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { Modal } from 'bootstrap'
import Swal from 'sweetalert2'
import { ModelListSelect } from 'vue-search-select'
import Loader from '../../components/Loader.vue'
import { useDemandePrestation } from '../../stores/prestation/demandePrestation'
import { useTypePrestation } from '../../stores/prestation/typePrestation'
import { useAuthStore } from '../../stores/auth/user'
import { usePersonnel } from '../../stores/auth/personnel'

const TAILLE_MAX_FICHIER = 5 * 1024 * 1024 // 5 Mo, comme la validation Laravel

const STATUTS: Record<number, { label: string; tone: string }> = {
  1: { label: 'En cours', tone: 'warning' },
  2: { label: 'Accepté', tone: 'success' },
  3: { label: 'Refusé', tone: 'danger' },
}

const demandeStore = useDemandePrestation()
const typeStore = useTypePrestation()
const authStore = useAuthStore()
const personnelStore = usePersonnel()
const fileUrl = import.meta.env.VITE_FILE_URL

// Même règle que l'API : seul le rôle 0 choisit le membre rattaché à la demande
const estAdmin = computed(() => {
  const role = authStore.currentUser?.role_id
  return role !== null && role !== undefined && Number(role) === 0
})

const isLoading = ref(false)
const enregistrement = ref(false)

/* ---------- Liste, recherche, filtres, pagination ---------- */
const recherche = ref('')
const filtreStatut = ref<string>('tous')
const page = ref(1)
const parPage = 10

const demandes = computed<any[]>(() => demandeStore.getterDemandePrestation || [])

const normaliser = (s: unknown) =>
  String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const demandesFiltrees = computed(() => {
  const q = normaliser(recherche.value.trim())
  return demandes.value.filter((p) => {
    if (filtreStatut.value !== 'tous' && String(p.statut) !== filtreStatut.value) return false
    if (!q) return true
    return [p.nom, p.prenom, matriculeDe(p), p.telephone, p.libelle, p.montant].some((v) =>
      normaliser(v).includes(q),
    )
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(demandesFiltrees.value.length / parPage)))
const demandesPaginees = computed(() => demandesFiltrees.value.slice((page.value - 1) * parPage, page.value * parPage))
watch([recherche, filtreStatut], () => (page.value = 1))
watch(totalPages, (t) => {
  if (page.value > t) page.value = t
})

const stats = computed(() => {
  const groupe = (codes: number[]) => demandes.value.filter((p) => codes.includes(Number(p.statut)))
  const somme = (l: any[]) => l.reduce((t, p) => t + Number(p.montant || 0), 0)
  const enCours = groupe([1])
  const acceptes = groupe([2])
  const refuses = groupe([3])
  return [
    { key: 'tous', label: 'Toutes les demandes', icon: 'bi bi-collection', tone: 'primary', count: demandes.value.length, montant: somme(demandes.value) },
    { key: '1', label: 'En cours', icon: 'bi bi-hourglass-split', tone: 'warning', count: enCours.length, montant: somme(enCours) },
    { key: '2', label: 'Acceptées', icon: 'bi bi-check2-circle', tone: 'success', count: acceptes.length, montant: somme(acceptes) },
    { key: '3', label: 'Refusées', icon: 'bi bi-x-circle', tone: 'danger', count: refuses.length, montant: somme(refuses) },
  ]
})

/* ---------- Affichage ---------- */
const formatFCFA = (n: unknown) => `${new Intl.NumberFormat('fr-FR').format(Number(n) || 0)} FCFA`
const statutInfo = (s: unknown) => STATUTS[Number(s)] ?? { label: 'Inconnu', tone: 'muted' }
const nomComplet = (p: any) => [p.nom, p.prenom].filter(Boolean).join(' ') || 'Membre'
const initiales = (p: any) =>
  nomComplet(p).split(/\s+/).slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()
const estPdf = (f: string) => /\.pdf$/i.test(f)

/* ---------- Formulaire ---------- */
const modalRef = ref<HTMLElement | null>(null)
const fileRef = ref<HTMLInputElement | null>(null)
let modal: Modal | null = null

const editionId = ref<number | null>(null)
const fichier = ref<File | null>(null)
const fichierExistant = ref(false)

const form = reactive({
  user_id: '' as number | string,
  type_prestation_id: '' as number | string,
  observation: '',
})
const erreurs = reactive<Record<string, string>>({})

const typeChoisi = computed(() =>
  typeStore.getterTypePrestation.find((t) => Number(t.id) === Number(form.type_prestation_id)),
)

/* ---------- Membres ---------- */
const membres = computed<any[]>(() => personnelStore.getterPersonnel || [])
// Libellé de recherche : « NOM Prénom — matricule »
const membresOptions = computed(() =>
  membres.value
    .map((m) => ({
      id: m.id,
      // Libellé « matricule - nom - prénom »
      label: [m.matricule, m.nom, m.prenom].filter(Boolean).join(' - '),
      tri: [m.nom, m.prenom].filter(Boolean).join(' '),
    }))
    .sort((a, b) => a.tri.localeCompare(b.tri, 'fr')),
)
const membreChoisi = computed(() => membres.value.find((m) => m.id === Number(form.user_id)))

// Membre d'une demande existante : par user_id, sinon par nom + prénom
const retrouverMembre = (item: any): number | '' => {
  if (item.user_id) return Number(item.user_id)
  const nom = normaliser(item.nom)
  const prenom = normaliser(item.prenom)
  if (!nom) return ''
  const m = membres.value.find((x) => normaliser(x.nom) === nom && normaliser(x.prenom) === prenom)
  return m ? Number(m.id) : ''
}

// Matricule affiché dans le tableau : fourni par l'API, sinon pris dans la fiche du membre
const matriculeDe = (item: any): string => {
  if (item.matricule) return String(item.matricule)
  const id = retrouverMembre(item)
  return id ? String(membres.value.find((m) => Number(m.id) === id)?.matricule ?? '') : ''
}

const viderErreurs = () => Object.keys(erreurs).forEach((k) => delete erreurs[k])

const reinitialiser = () => {
  Object.assign(form, { user_id: '', type_prestation_id: '', observation: '' })
  fichier.value = null
  fichierExistant.value = false
  editionId.value = null
  if (fileRef.value) fileRef.value.value = ''
  viderErreurs()
}

const choisirFichier = (e: Event) => {
  const f = (e.target as HTMLInputElement).files?.[0] ?? null
  delete erreurs.fichier
  if (!f) return
  if (!/\.(jpe?g|png|pdf)$/i.test(f.name)) {
    erreurs.fichier = 'Formats acceptés : JPG, PNG ou PDF.'
  } else if (f.size > TAILLE_MAX_FICHIER) {
    erreurs.fichier = 'Le fichier ne doit pas dépasser 5 Mo.'
  }
  fichier.value = erreurs.fichier ? null : f
  if (erreurs.fichier && fileRef.value) fileRef.value.value = ''
}

const retirerFichier = () => {
  fichier.value = null
  if (fileRef.value) fileRef.value.value = ''
}

const valider = () => {
  viderErreurs()
  if (estAdmin.value && !form.user_id) erreurs.user_id = 'Choisissez le membre qui fait la demande.'
  if (!form.type_prestation_id) erreurs.type_prestation_id = 'Choisissez un type de prestation.'

  return Object.keys(erreurs).length === 0
}

// Revalide en direct une fois qu'une première tentative a échoué
const tentative = ref(false)
watch(form, () => tentative.value && valider(), { deep: true })

const ouvrirCreation = () => {
  reinitialiser()
  tentative.value = false
  modal?.show()
}

const ouvrirModification = (item: any) => {
  if (Number(item.statut) !== 1) return
  reinitialiser()
  tentative.value = false
  editionId.value = item.id
  Object.assign(form, {
    user_id: retrouverMembre(item),
    type_prestation_id: Number(item.type_prestation_id) || '',
    observation: item.observation || '',
  })
  fichierExistant.value = !!item.fichier
  modal?.show()
}

const construireFormData = () => {
  const data = new FormData()
  if (estAdmin.value) data.append('user_id', String(form.user_id))
  data.append('type_prestation_id', String(form.type_prestation_id))
  data.append('observation', form.observation.trim())
  if (fichier.value) data.append('fichier', fichier.value)
  return data
}

const enregistrer = async () => {
  tentative.value = true
  if (!valider()) return
  enregistrement.value = true
  try {
    const ok = editionId.value
      ? await demandeStore.modifierDemande(editionId.value, construireFormData())
      : await demandeStore.creerDemande(construireFormData())
    if (ok) modal?.hide()
  } finally {
    enregistrement.value = false
  }
}

const echapper = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

const supprimer = async (item: any) => {
  if (Number(item.statut) !== 1) return
  const res = await Swal.fire({
    icon: 'warning',
    title: 'Supprimer cette demande ?',
    html: `Demande « ${echapper(item.libelle)} » de ${echapper(nomComplet(item))}.<br>Cette action est irréversible.`,
    showCancelButton: true,
    confirmButtonText: 'Oui, supprimer',
    cancelButtonText: 'Annuler',
    confirmButtonColor: '#f04438',
    cancelButtonColor: '#64748b',
    reverseButtons: true,
  })
  if (!res.isConfirmed) return
  isLoading.value = true
  try {
    await demandeStore.supprimerDemandePrestation(item.id)
  } finally {
    isLoading.value = false
  }
}

onMounted(async () => {
  if (modalRef.value) {
    modal = new Modal(modalRef.value)
    modalRef.value.addEventListener('hidden.bs.modal', reinitialiser)
  }
  isLoading.value = true
  try {
    await Promise.all([demandeStore.getDemandePrestation(), typeStore.getTypePrestation(), personnelStore.getPersonnel()])
  } finally {
    isLoading.value = false
  }
})

onBeforeUnmount(() => {
  modalRef.value?.removeEventListener('hidden.bs.modal', reinitialiser)
  modal?.dispose()
})
</script>

<style scoped src="../../assets/demandes.css"></style>
