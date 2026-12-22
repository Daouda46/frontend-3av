<template>
  <div class="pret-demande-page">
    <Loader :isLoading="isLoading" />

    <!-- En-tête -->
    <div class="pd-header">
      <div>
        <h2 class="pd-title">Demandes de prêt</h2>
        <p class="pd-subtitle">Enregistrez, suivez et modifiez les demandes de prêt des membres.</p>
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
          placeholder="Rechercher un nom, un matricule, un contact…"
        />
      </div>
      <select v-model="filtreStatut" class="form-select pd-filter" aria-label="Filtrer par statut">
        <option value="tous">Tous les statuts</option>
        <option value="acceptes">Acceptées (totalement ou partiellement)</option>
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
              <th class="text-end">Montant</th>
              <th class="text-end">À rembourser</th>
              <th class="text-center">Durée</th>
              <th>Paiement</th>
              <th>Date</th>
              <th class="text-center">Justificatif</th>
              <th class="text-center">Statut</th>
              <th class="text-center">Actions</th>
            </tr>
          </thead>
          <tbody v-if="pretsPagines.length">
            <tr v-for="(item, i) in pretsPagines" :key="item.id">
              <td class="text-center text-muted">{{ (page - 1) * parPage + i + 1 }}</td>
              <td>
                <div class="pd-member">
                  <span class="pd-avatar">{{ initiales(item) }}</span>
                  <div>
                    <strong>
                      <span v-if="matriculeDe(item)" class="pd-matricule">{{ matriculeDe(item) }}</span>
                      {{ nomComplet(item) }}
                    </strong>
                    <small>{{ item.contact || '—' }}</small>
                  </div>
                </div>
              </td>
              <td class="text-end fw-semibold">{{ formatFCFA(item.montant) }}</td>
              <td class="text-end text-primary fw-bold">{{ formatFCFA(item.montant_total) }}</td>
              <td class="text-center">{{ item.trimestre }} trim.</td>
              <td><span class="pd-pay">{{ item.mode_paiement || '—' }}</span></td>
              <td class="text-nowrap">{{ item.date_emprunt || '—' }}</td>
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
                    :disabled="item.statut !== 1"
                    :title="item.statut === 1 ? 'Modifier' : 'Seule une demande en cours peut être modifiée'"
                    @click="ouvrirModification(item)"
                  >
                    <i class="bi bi-pencil-square"></i>
                  </button>
                  <button
                    type="button"
                    class="pd-act delete"
                    :disabled="item.statut !== 1"
                    :title="item.statut === 1 ? 'Supprimer' : 'Seule une demande en cours peut être supprimée'"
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
              <td colspan="10" class="pd-empty">
                <span><i class="bi bi-cash-stack"></i></span>
                <p>{{ recherche || filtreStatut !== 'tous' ? 'Aucune demande ne correspond à votre recherche' : 'Aucune demande de prêt pour le moment' }}</p>
                <button v-if="!recherche && filtreStatut === 'tous'" class="btn btn-primary btn-sm" @click="ouvrirCreation">
                  <i class="bi bi-plus-lg"></i> Créer la première demande
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="pretsFiltres.length > parPage" class="pd-pagination">
        <small class="text-muted">
          {{ (page - 1) * parPage + 1 }}–{{ Math.min(page * parPage, pretsFiltres.length) }} sur {{ pretsFiltres.length }}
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
              <h5 class="modal-title">{{ editionId ? 'Modifier la demande de prêt' : 'Nouvelle demande de prêt' }}</h5>
              <small class="text-muted">Taux d’intérêt de {{ TAUX_POURCENT }} % · plafond de {{ formatFCFA(MONTANT_MAX) }}</small>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fermer"></button>
          </div>

          <form novalidate @submit.prevent="enregistrer">
            <div class="modal-body">
              <div class="row g-4">
                <!-- Membre -->
                <div class="col-12">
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

                <!-- Montant -->
                <div class="col-md-6">
                  <label class="form-label" for="pd-montant">Montant du prêt <span class="text-danger">*</span></label>
                  <div class="input-group">
                    <input
                      id="pd-montant"
                      v-model.number="form.montant"
                      type="number"
                      inputmode="numeric"
                      class="form-control"
                      :class="{ 'is-invalid': erreurs.montant }"
                      :min="MONTANT_MIN"
                      :max="MONTANT_MAX"
                      step="1000"
                      placeholder="Ex : 150 000"
                    />
                    <span class="input-group-text">FCFA</span>
                  </div>
                  <div v-if="erreurs.montant" class="pd-error">{{ erreurs.montant }}</div>
                  <div v-else class="form-text">Entre {{ formatFCFA(MONTANT_MIN) }} et {{ formatFCFA(MONTANT_MAX) }}.</div>
                </div>

                <!-- Récapitulatif -->
                <div class="col-md-6">
                  <div class="pd-recap">
                    <div><span>Intérêts ({{ TAUX_POURCENT }} %)</span><strong>{{ formatFCFA(interets) }}</strong></div>
                    <div class="total"><span>Total à rembourser</span><strong>{{ formatFCFA(montantTotal) }}</strong></div>
                    <div v-if="form.trimestre">
                      <span>Soit par trimestre</span><strong>{{ formatFCFA(Math.ceil(montantTotal / Number(form.trimestre))) }}</strong>
                    </div>
                  </div>
                </div>

                <!-- Durée -->
                <div class="col-12">
                  <label class="form-label">Durée de remboursement <span class="text-danger">*</span></label>
                  <div class="pd-choices two">
                    <label v-for="t in [1, 2]" :key="t" class="pd-choice" :class="{ selected: Number(form.trimestre) === t }">
                      <input v-model.number="form.trimestre" type="radio" name="pd-trimestre" :value="t" />
                      <i class="bi bi-calendar3"></i>
                      <span><strong>{{ t }} trimestre{{ t > 1 ? 's' : '' }}</strong><small>{{ t * 3 }} mois</small></span>
                    </label>
                  </div>
                  <div v-if="erreurs.trimestre" class="pd-error">{{ erreurs.trimestre }}</div>
                </div>

                <!-- Mode de paiement -->
                <div class="col-12">
                  <label class="form-label">Mode de paiement <span class="text-danger">*</span></label>
                  <div class="pd-choices">
                    <label
                      v-for="m in MODES"
                      :key="m.value"
                      class="pd-choice"
                      :class="{ selected: form.mode_paiement === m.value }"
                    >
                      <input v-model="form.mode_paiement" type="radio" name="pd-mode" :value="m.value" />
                      <i :class="m.icon" :style="{ color: m.color }"></i>
                      <span><strong>{{ m.label }}</strong></span>
                    </label>
                  </div>
                  <div v-if="erreurs.mode_paiement" class="pd-error">{{ erreurs.mode_paiement }}</div>
                </div>

                <!-- Contact -->
                <div class="col-md-6">
                  <label class="form-label" for="pd-contact">
                    {{ form.mode_paiement === 'CASH' ? 'Numéro de contact' : 'Numéro de paiement' }}
                    <span class="text-danger">*</span>
                  </label>
                  <div class="input-group">
                    <span class="input-group-text"><i class="bi bi-telephone"></i></span>
                    <input
                      id="pd-contact"
                      :value="form.contact"
                      type="tel"
                      inputmode="numeric"
                      maxlength="10"
                      class="form-control"
                      :class="{ 'is-invalid': erreurs.contact }"
                      :placeholder="modeChoisi?.prefixe ? `${modeChoisi.prefixe} XX XX XX XX` : '10 chiffres'"
                      @input="saisirContact"
                    />
                  </div>
                  <div v-if="erreurs.contact" class="pd-error">{{ erreurs.contact }}</div>
                  <div v-else-if="modeChoisi?.prefixe" class="form-text">Doit commencer par {{ modeChoisi.prefixe }} ({{ modeChoisi.label }}).</div>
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
import { usePret } from '../../stores/finance/pret'
import { usePersonnel } from '../../stores/auth/personnel'

/* ---------- Règles métier (identiques à la demande côté adhérent) ---------- */
const TAUX_POURCENT = 7 // affiché tel quel (évite 7.000000000000001 dû aux flottants)
const TAUX = TAUX_POURCENT / 100
const MONTANT_MIN = 1000
const MONTANT_MAX = 500000
const TAILLE_MAX_FICHIER = 5 * 1024 * 1024 // 5 Mo, comme la validation Laravel

const MODES = [
  { value: 'Orange CI', label: 'Orange CI', prefixe: '07', icon: 'bi bi-phone', color: '#ff7900' },
  { value: 'MTN CI', label: 'MTN CI', prefixe: '05', icon: 'bi bi-phone', color: '#e5b800' },
  { value: 'MOOV CI', label: 'MOOV CI', prefixe: '01', icon: 'bi bi-phone', color: '#0066b3' },
  { value: 'WAVE CI', label: 'WAVE CI', prefixe: '', icon: 'bi bi-wallet2', color: '#1dc4ff' },
  { value: 'CASH', label: 'Espèces', prefixe: '', icon: 'bi bi-cash-coin', color: '#12b76a' },
] as const

const STATUTS: Record<number, { label: string; tone: string }> = {
  1: { label: 'En cours', tone: 'warning' },
  2: { label: 'Accepté', tone: 'success' },
  4: { label: 'Accepté partiellement', tone: 'info' },
  3: { label: 'Refusé', tone: 'danger' },
}

const pretStore = usePret()
const personnelStore = usePersonnel()
const fileUrl = import.meta.env.VITE_FILE_URL

const isLoading = ref(false)
const enregistrement = ref(false)

/* ---------- Liste, recherche, filtres, pagination ---------- */
const recherche = ref('')
const filtreStatut = ref<string>('tous')
const page = ref(1)
const parPage = 10

const prets = computed<any[]>(() => pretStore.getterPret || [])

const normaliser = (s: unknown) =>
  String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const pretsFiltres = computed(() => {
  const q = normaliser(recherche.value.trim())
  return prets.value.filter((p) => {
    if (filtreStatut.value === 'acceptes') {
      if (![2, 4].includes(Number(p.statut))) return false
    } else if (filtreStatut.value !== 'tous' && String(p.statut) !== filtreStatut.value) return false
    if (!q) return true
    return [p.nom, p.prenom, p.nom_prenom, matriculeDe(p), p.contact, p.mode_paiement, p.montant].some((v) =>
      normaliser(v).includes(q),
    )
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(pretsFiltres.value.length / parPage)))
const pretsPagines = computed(() => pretsFiltres.value.slice((page.value - 1) * parPage, page.value * parPage))
watch([recherche, filtreStatut], () => (page.value = 1))
watch(totalPages, (t) => {
  if (page.value > t) page.value = t
})

const stats = computed(() => {
  const groupe = (codes: number[]) => prets.value.filter((p) => codes.includes(Number(p.statut)))
  const somme = (l: any[]) => l.reduce((t, p) => t + Number(p.montant || 0), 0)
  const enCours = groupe([1])
  const acceptes = groupe([2, 4])
  const refuses = groupe([3])
  return [
    { key: 'tous', label: 'Toutes les demandes', icon: 'bi bi-collection', tone: 'primary', count: prets.value.length, montant: somme(prets.value) },
    { key: '1', label: 'En cours', icon: 'bi bi-hourglass-split', tone: 'warning', count: enCours.length, montant: somme(enCours) },
    { key: 'acceptes', label: 'Acceptées', icon: 'bi bi-check2-circle', tone: 'success', count: acceptes.length, montant: somme(acceptes) },
    { key: '3', label: 'Refusées', icon: 'bi bi-x-circle', tone: 'danger', count: refuses.length, montant: somme(refuses) },
  ]
})

/* ---------- Affichage ---------- */
const formatFCFA = (n: unknown) => `${new Intl.NumberFormat('fr-FR').format(Number(n) || 0)} FCFA`
const statutInfo = (s: unknown) => STATUTS[Number(s)] ?? { label: 'Inconnu', tone: 'muted' }
const nomComplet = (p: any) => p.nom_prenom || [p.nom, p.prenom].filter(Boolean).join(' ') || 'Membre'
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
  montant: null as number | null,
  trimestre: 1 as number,
  mode_paiement: '' as string,
  contact: '',
})
const erreurs = reactive<Record<string, string>>({})

const interets = computed(() => Math.round(Number(form.montant || 0) * TAUX))
const montantTotal = computed(() => Number(form.montant || 0) + interets.value)
const modeChoisi = computed(() => MODES.find((m) => m.value === form.mode_paiement))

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

// Pré-remplit le numéro avec celui du membre choisi (si le champ est encore vide)
watch(membreChoisi, (m) => {
  if (m?.telephone && !form.contact) {
    form.contact = String(m.telephone).replace(/\D/g, '').slice(-10)
  }
})

const viderErreurs = () => Object.keys(erreurs).forEach((k) => delete erreurs[k])

const reinitialiser = () => {
  Object.assign(form, { user_id: '', montant: null, trimestre: 1, mode_paiement: '', contact: '' })
  fichier.value = null
  fichierExistant.value = false
  editionId.value = null
  if (fileRef.value) fileRef.value.value = ''
  viderErreurs()
}

const saisirContact = (e: Event) => {
  const input = e.target as HTMLInputElement
  form.contact = input.value.replace(/\D/g, '').slice(0, 10)
  input.value = form.contact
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

// Validation stricte côté front : l'API renvoie ses erreurs de validation en 401,
// ce qui déclencherait la déconnexion automatique.
const valider = () => {
  viderErreurs()
  if (!form.user_id) erreurs.user_id = 'Choisissez le membre qui fait la demande.'
  const m = Number(form.montant)
  if (!form.montant) erreurs.montant = 'Le montant est requis.'
  else if (m < MONTANT_MIN) erreurs.montant = `Le montant minimum est de ${formatFCFA(MONTANT_MIN)}.`
  else if (m > MONTANT_MAX) erreurs.montant = `Le montant ne peut pas dépasser ${formatFCFA(MONTANT_MAX)}.`

  if (![1, 2].includes(Number(form.trimestre))) erreurs.trimestre = 'Choisissez une durée.'
  if (!form.mode_paiement) erreurs.mode_paiement = 'Choisissez un mode de paiement.'

  if (!form.contact) erreurs.contact = 'Le numéro est requis.'
  else if (form.contact.length !== 10) erreurs.contact = 'Le numéro doit comporter 10 chiffres.'
  else if (modeChoisi.value?.prefixe && !form.contact.startsWith(modeChoisi.value.prefixe))
    erreurs.contact = `Un numéro ${modeChoisi.value.label} commence par ${modeChoisi.value.prefixe}.`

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
  if (item.statut !== 1) return
  reinitialiser()
  tentative.value = false
  editionId.value = item.id
  Object.assign(form, {
    user_id: retrouverMembre(item),
    montant: Number(item.montant) || null,
    trimestre: Number(item.trimestre) || 1,
    mode_paiement: item.mode_paiement || '',
    contact: String(item.contact || '').replace(/\D/g, '').slice(-10),
  })
  fichierExistant.value = !!item.fichier
  modal?.show()
}

const construireFormData = () => {
  const data = new FormData()
  data.append('user_id', String(form.user_id))
  data.append('montant', String(form.montant))
  data.append('montant_total', String(montantTotal.value))
  data.append('trimestre', String(form.trimestre))
  data.append('mode_paiement', form.mode_paiement)
  data.append('contact', form.contact)
  if (fichier.value) data.append('fichier', fichier.value)
  return data
}

const enregistrer = async () => {
  tentative.value = true
  if (!valider()) return
  enregistrement.value = true
  try {
    const ok = editionId.value
      ? await pretStore.modifierDemandePret(editionId.value, construireFormData())
      : await pretStore.creerDemandePret(construireFormData())
    if (ok) modal?.hide()
  } finally {
    enregistrement.value = false
  }
}

const supprimer = async (item: any) => {
  if (item.statut !== 1) return
  const res = await Swal.fire({
    icon: 'warning',
    title: 'Supprimer cette demande ?',
    html: `Demande de <b>${formatFCFA(item.montant)}</b> de ${nomComplet(item)}.<br>Cette action est irréversible.`,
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
    await pretStore.supprimerPret(item.id)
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
    await Promise.all([pretStore.getPret(), personnelStore.getPersonnel()])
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
