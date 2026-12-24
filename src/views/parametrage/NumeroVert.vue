<template>
  <div class="numero-vert-page">
    <Loader :isLoading="isLoading" />

    <!-- En-tête -->
    <div class="pd-header">
      <div>
        <h2 class="pd-title">Numéros verts</h2>
        <p class="pd-subtitle">Gérez les numéros verts de chaque localité.</p>
      </div>
      <button type="button" class="btn btn-primary btn-lg" @click="ouvrirCreation">
        <i class="bi bi-plus-lg"></i> Nouveau numéro
      </button>
    </div>

    <!-- Recherche -->
    <div class="pd-toolbar surface">
      <div class="pd-search">
        <i class="bi bi-search"></i>
        <input
          v-model="recherche"
          type="search"
          class="form-control"
          placeholder="Rechercher un nom, un numéro, une localité…"
        />
      </div>
    </div>

    <!-- Tableau -->
    <div class="surface pd-table-wrap">
      <div class="table-responsive">
        <table class="table table-hover align-middle">
          <thead>
            <tr>
              <th class="text-center">N°</th>
              <th>Nom</th>
              <th>Numéro</th>
              <th>Localité</th>
              <th class="text-center">Actions</th>
            </tr>
          </thead>
          <tbody v-if="numerosPagines.length">
            <tr v-for="(item, i) in numerosPagines" :key="item.id">
              <td class="text-center text-muted">{{ (page - 1) * parPage + i + 1 }}</td>
              <td class="fw-semibold">{{ item.name }}</td>
              <td class="text-nowrap text-primary fw-bold">{{ item.numero }}</td>
              <td><span class="pd-pay">{{ item.localite }}</span></td>
              <td class="text-center">
                <div class="pd-actions">
                  <button type="button" class="pd-act edit" title="Modifier" @click="ouvrirModification(item)">
                    <i class="bi bi-pencil-square"></i>
                  </button>
                  <button type="button" class="pd-act delete" title="Supprimer" @click="supprimer(item)">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr>
              <td colspan="5" class="pd-empty">
                <span><i class="bi bi-telephone"></i></span>
                <p>{{ recherche ? 'Aucun numéro ne correspond à votre recherche' : 'Aucun numéro vert pour le moment' }}</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="numerosFiltres.length > parPage" class="pd-pagination">
        <small class="text-muted">
          {{ (page - 1) * parPage + 1 }}–{{ Math.min(page * parPage, numerosFiltres.length) }} sur {{ numerosFiltres.length }}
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
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editionId ? 'Modifier le numéro vert' : 'Nouveau numéro vert' }}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fermer"></button>
          </div>

          <form novalidate @submit.prevent="enregistrer">
            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label" for="nv-name">Nom <span class="text-danger">*</span></label>
                <input
                  id="nv-name"
                  v-model="form.name"
                  type="text"
                  maxlength="255"
                  class="form-control"
                  :class="{ 'is-invalid': erreurs.name }"
                  placeholder="Ex : Assistance 3AV"
                />
                <div v-if="erreurs.name" class="pd-error">{{ erreurs.name }}</div>
              </div>

              <div class="mb-3">
                <label class="form-label" for="nv-numero">Numéro <span class="text-danger">*</span></label>
                <input
                  id="nv-numero"
                  v-model="form.numero"
                  type="tel"
                  maxlength="30"
                  class="form-control"
                  :class="{ 'is-invalid': erreurs.numero }"
                  placeholder="Ex : 800 00 000"
                />
                <div v-if="erreurs.numero" class="pd-error">{{ erreurs.numero }}</div>
              </div>

              <div>
                <label class="form-label">Localité <span class="text-danger">*</span></label>
                <div class="pd-member-select" :class="{ 'is-invalid': erreurs.localite }">
                  <model-list-select
                    v-model="form.localite"
                    :list="localites"
                    option-value="libelle"
                    option-text="libelle"
                    placeholder="Rechercher une localité…"
                  />
                </div>
                <div v-if="erreurs.localite" class="pd-error">{{ erreurs.localite }}</div>
              </div>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Annuler</button>
              <button type="submit" class="btn btn-primary" :disabled="enregistrement">
                <span v-if="enregistrement" class="spinner-border spinner-border-sm"></span>
                <i v-else class="bi bi-check-lg"></i>
                Enregistrer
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
import { useNumeroVert, type NumeroVert } from '../../stores/parametrage/numeroVert'
import { useLocalite } from '../../stores/parametrage/localite'

const numeroVertStore = useNumeroVert()
const localiteStore = useLocalite()

const isLoading = ref(false)
const enregistrement = ref(false)

/* ---------- Liste, recherche, pagination ---------- */
const recherche = ref('')
const page = ref(1)
const parPage = 10

const normaliser = (s: unknown) =>
  String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const sansEspaces = (s: string) => s.replace(/\s/g, '')

const numerosFiltres = computed(() => {
  const q = normaliser(recherche.value.trim())
  if (!q) return numeroVertStore.getterNumeroVert
  return numeroVertStore.getterNumeroVert.filter(
    (n) =>
      [n.name, n.numero, n.localite].some((v) => normaliser(v).includes(q)) ||
      sansEspaces(n.numero).includes(sansEspaces(q)),
  )
})
const totalPages = computed(() => Math.max(1, Math.ceil(numerosFiltres.value.length / parPage)))
const numerosPagines = computed(() => numerosFiltres.value.slice((page.value - 1) * parPage, page.value * parPage))
watch(recherche, () => (page.value = 1))
watch(totalPages, (t) => {
  if (page.value > t) page.value = t
})

/* ---------- Formulaire ---------- */
const modalRef = ref<HTMLElement | null>(null)
let modal: Modal | null = null

const editionId = ref<number | null>(null)
const form = reactive({ name: '', numero: '', localite: '' })
const erreurs = reactive<Record<string, string>>({})
const tentative = ref(false)

// Localités du paramétrage, plus celle déjà enregistrée si elle n'y figure plus
const localites = computed(() => {
  const noms = new Set(localiteStore.getterLocalite.map((l) => l.libelle).filter(Boolean))
  if (form.localite) noms.add(form.localite)
  return [...noms].sort((a, b) => a.localeCompare(b, 'fr')).map((libelle) => ({ libelle }))
})

const viderErreurs = () => Object.keys(erreurs).forEach((k) => delete erreurs[k])

const valider = () => {
  viderErreurs()
  if (!form.name.trim()) erreurs.name = 'Le nom est requis.'
  if (!form.numero.trim()) erreurs.numero = 'Le numéro est requis.'
  else if (!/^\+?[0-9][0-9 ]*$/.test(form.numero.trim()))
    erreurs.numero = 'Le numéro ne doit contenir que des chiffres et des espaces.'
  if (!form.localite) erreurs.localite = 'Choisissez une localité.'
  return Object.keys(erreurs).length === 0
}
// Revalide en direct une fois qu'une première tentative a échoué
watch(form, () => tentative.value && valider(), { deep: true })

const ouvrir = (item?: NumeroVert) => {
  tentative.value = false
  viderErreurs()
  editionId.value = item?.id ?? null
  Object.assign(form, { name: item?.name ?? '', numero: item?.numero ?? '', localite: item?.localite ?? '' })
  modal?.show()
}
const ouvrirCreation = () => ouvrir()
const ouvrirModification = (item: NumeroVert) => ouvrir(item)

const enregistrer = async () => {
  tentative.value = true
  if (enregistrement.value || !valider()) return
  enregistrement.value = true
  try {
    const data = { name: form.name.trim(), numero: form.numero.trim(), localite: form.localite }
    const ok = editionId.value
      ? await numeroVertStore.modifierNumeroVert(editionId.value, data)
      : await numeroVertStore.ajouterNumeroVert(data)
    if (ok) modal?.hide()
  } finally {
    enregistrement.value = false
  }
}

const supprimer = async (item: NumeroVert) => {
  const res = await Swal.fire({
    icon: 'warning',
    title: 'Supprimer ce numéro vert ?',
    text: `${item.name} — ${item.numero} (${item.localite}). Cette action est irréversible.`,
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
    await numeroVertStore.supprimerNumeroVert(item.id)
  } finally {
    isLoading.value = false
  }
}

onMounted(async () => {
  if (modalRef.value) modal = new Modal(modalRef.value)
  isLoading.value = true
  try {
    await Promise.all([numeroVertStore.getNumeroVert(), localiteStore.getLocalite()])
  } finally {
    isLoading.value = false
  }
})

onBeforeUnmount(() => modal?.dispose())
</script>

<style scoped src="../../assets/demandes.css"></style>
