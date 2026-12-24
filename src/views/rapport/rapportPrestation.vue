<template>
  <div class="p-6 w-full">
    <Loader :isLoading="isLoading" />

    <!-- Période et exports -->
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <div class="d-flex gap-2">
        <div>
          <label for="rp-annee" class="form-label mb-1">Année</label>
          <select id="rp-annee" v-model="annee" class="form-select filtre-annee" :disabled="isLoading" @change="changerAnnee">
            <option value="">Toutes</option>
            <option v-for="a in annees" :key="a" :value="a">{{ a }}</option>
          </select>
        </div>
        <div>
          <label for="rp-trimestre" class="form-label mb-1">Trimestre</label>
          <select id="rp-trimestre" v-model="trimestreId" class="form-select filtre-trimestre" :disabled="isLoading || !trimestres.length" @change="charger">
            <option value="">Tous</option>
            <option v-for="t in trimestres" :key="t.id" :value="t.id">{{ t.trimestre }}</option>
          </select>
        </div>
      </div>
      <div class="d-flex gap-2">
        <button type="button" class="btn btn-primary" :disabled="!lignes.length" @click="exportPDF">Exporter PDF</button>
        <button type="button" class="btn btn-secondary" :disabled="!lignes.length" @click="exportExcel">Exporter Excel</button>
      </div>
    </div>

    <h2 class="text-xl font-bold mb-4 text-center">{{ titre }}</h2>

    <!-- Tableau -->
    <div class="table-responsive">
      <table class="w-full border-collapse border border-black text-sm text-center" style="width:100%">
        <thead>
          <tr>
            <th
              v-for="(c, i) in COLONNES"
              :key="c.cle"
              class="border border-black p-2 header-bg"
              :class="{ 'header-montant': i >= PREMIERE_COL_MONTANT }"
            >{{ c.titre }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in lignes" :key="row.ordre">
            <td v-for="(c, i) in COLONNES" :key="c.cle" class="border border-black p-2">
              {{ i >= PREMIERE_COL_MONTANT ? formatMontant(row[c.cle]) : texte(row, c.cle) }}
            </td>
          </tr>
          <tr v-if="!lignes.length && !isLoading">
            <td :colspan="COLONNES.length" class="border border-black p-4">
              {{ messageVide }}
            </td>
          </tr>
        </tbody>
        <tfoot v-if="lignes.length" class="footer-bg">
          <tr>
            <td :colspan="PREMIERE_COL_MONTANT" class="border border-black p-2 font-bold text-right">TOTAUX</td>
            <td class="border border-black p-2 font-bold">{{ formatMontant(totaux.montant) }}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import Loader from '../../components/Loader.vue'
import { useRapportCotisation } from '../../stores/rapport/rapport'
import { useExerciceBudgetaireStore } from '../../stores/parametrage/exerciceBudgetaire'
import { useTrimestreStore } from '../../stores/parametrage/trimestre'

const COLONNES = [
  { cle: 'ordre', titre: 'ORDRE', largeur: 8 },
  { cle: 'date', titre: 'DATE DE DEMANDE', largeur: 20 },
  { cle: 'nom_prenom', titre: 'NOM ET PRENOMS', largeur: 35 },
  { cle: 'matricule', titre: 'MATRICULE', largeur: 15 },
  { cle: 'service', titre: 'SERVICE', largeur: 30 },
  { cle: 'contact', titre: 'CONTACT', largeur: 18 },
  { cle: 'objet', titre: 'OBJET', largeur: 25 },
  { cle: 'observation', titre: 'OBSERVATION', largeur: 40 },
  { cle: 'montant', titre: 'MONTANTS(FCFA)', largeur: 18 },
]
const PREMIERE_COL_MONTANT = 8 // à partir de cet index : montants (magenta)

const rapportStore = useRapportCotisation()
const exerciceStore = useExerciceBudgetaireStore()
const trimestreStore = useTrimestreStore()
const isLoading = ref(false)
const erreur = ref(false)

// Filtres : exercices et trimestres définis dans le paramétrage
const annee = ref('')
const trimestreId = ref('')

const annees = computed(() =>
  [...new Set(exerciceStore.getterExerciceBudgetaire.map((e) => String(e.annee)))].sort().reverse(),
)
const trimestres = computed(() =>
  trimestreStore.getterTrimestre
    .filter((t) => String(t.annee) === annee.value)
    .sort((a, b) => String(a.date_debut).localeCompare(String(b.date_debut))),
)

const rapport = computed(() => rapportStore.stateRapportPrestation)
const lignes = computed(() => rapport.value?.lignes ?? [])
const totaux = computed(() => rapport.value?.totaux ?? { montant: 0 })

// La période affichée est celle renvoyée par le serveur, donc celle des données
const periode = computed(() => {
  if (!rapport.value) return ''
  const libelle = String(rapport.value.trimestre ?? '')
  const an = String(rapport.value.annee ?? '')
  if (!libelle) return an && `année ${an}`
  return libelle.includes(an) ? libelle : `${libelle} ${an}`.trim()
})
const messageVide = computed(() => {
  if (erreur.value) return 'Le rapport n’a pas pu être chargé.'
  return annee.value ? 'Aucune prestation acceptée sur cette période.' : 'Aucune prestation acceptée.'
})
const titre = computed(() =>
  ['SITUATION DES ASSISTANCES', periode.value.toUpperCase()].filter(Boolean).join(' : '),
)
const nomFichier = computed(() => ['prestations', periode.value].filter(Boolean).join(' ').replace(/[^\p{L}\p{N}]+/gu, '_'))

// L'observation est facultative : un tiret suffit quand elle est vide
const texte = (row, cle) => row[cle] || (cle === 'observation' ? '-' : 'Non renseigné')
const formatMontant = (val) => new Intl.NumberFormat('fr-FR').format(Number(val) || 0)
// jsPDF n'affiche pas les espaces insécables utilisés par le format français
const formatMontantPdf = (val) => formatMontant(val).replace(/[\u202F\u00A0]/g, ' ')

const charger = async () => {
  isLoading.value = true
  try {
    erreur.value = !(await rapportStore.getRapportPrestation(annee.value, trimestreId.value))
  } finally {
    isLoading.value = false
  }
}

// Les trimestres dépendent de l'année : on repart sur « Tous »
const changerAnnee = () => {
  trimestreId.value = ''
  return charger()
}

// Au départ, aucun filtre : toutes les assistances sont affichées
const initialiser = () =>
  Promise.all([exerciceStore.getExerciceBudgetaire(), trimestreStore.getTrimestre(), charger()])

// Export Excel : mêmes colonnes et mêmes couleurs que le tableau affiché
const exportExcel = async () => {
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet('Prestations')
  const nbCols = COLONNES.length
  const trait = { style: 'thin' }

  COLONNES.forEach((c, i) => (sheet.getColumn(i + 1).width = c.largeur))

  sheet.addRow([titre.value])
  sheet.mergeCells(1, 1, 1, nbCols)
  sheet.getCell(1, 1).font = { bold: true, size: 14 }
  sheet.getCell(1, 1).alignment = { horizontal: 'center' }

  const entete = sheet.addRow(COLONNES.map((c) => c.titre))
  lignes.value.forEach((row) =>
    sheet.addRow(
      COLONNES.map((c, i) => (i >= PREMIERE_COL_MONTANT ? Number(row[c.cle]) || 0 : texte(row, c.cle))),
    ),
  )
  const total = sheet.addRow(['TOTAUX', ...Array(PREMIERE_COL_MONTANT - 1).fill(''), Number(totaux.value.montant)])
  sheet.mergeCells(total.number, 1, total.number, PREMIERE_COL_MONTANT)

  for (let l = entete.number; l <= total.number; l++) {
    for (let col = 1; col <= nbCols; col++) {
      const cell = sheet.getCell(l, col)
      cell.border = { top: trait, bottom: trait, left: trait, right: trait }
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
      if (col > PREMIERE_COL_MONTANT) cell.numFmt = '#,##0'
      if (l === entete.number || l === total.number) cell.font = { bold: true, color: { argb: 'FF000000' } }
      if (l === entete.number) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: col > PREMIERE_COL_MONTANT ? 'FFFF00FF' : 'FF00C0F0' },
        }
      }
    }
  }

  const buffer = await workbook.xlsx.writeBuffer()
  saveAs(new Blob([buffer]), `${nomFichier.value}.xlsx`)
}

// Export PDF
const exportPDF = () => {
  const doc = new jsPDF({ orientation: 'landscape' })
  doc.text(titre.value, doc.internal.pageSize.getWidth() / 2, 12, { align: 'center' })
  autoTable(doc, {
    startY: 18,
    theme: 'grid',
    head: [COLONNES.map((c) => c.titre)],
    body: lignes.value.map((row) =>
      COLONNES.map((c, i) => (i >= PREMIERE_COL_MONTANT ? formatMontantPdf(row[c.cle]) : texte(row, c.cle))),
    ),
    foot: [[
      { content: 'TOTAUX', colSpan: PREMIERE_COL_MONTANT },
      formatMontantPdf(totaux.value.montant),
    ]],
    showFoot: 'lastPage',
    styles: { fontSize: 8, halign: 'center', valign: 'middle' },
    headStyles: { fillColor: [0, 192, 240], textColor: 0 },
    footStyles: { fillColor: [178, 235, 242], textColor: 0 },
    didParseCell: ({ section, column, cell }) => {
      if (section === 'head' && column.index >= PREMIERE_COL_MONTANT) cell.styles.fillColor = [255, 0, 255]
    },
  })
  doc.save(`${nomFichier.value}.pdf`)
}

onMounted(initialiser)
</script>

<style scoped>
/* largeur suffisante pour que la flèche ne recouvre pas le texte */
.filtre-annee {
  min-width: 120px;
}
.filtre-trimestre {
  min-width: 210px;
}
table th,
table td {
  font-size: 12px;
}
/* Mêmes couleurs que les autres rapports. #app + !important : nécessaires pour passer
   devant la règle globale de main.css qui retire le fond des en-têtes. */
#app table > thead > tr > th.header-bg {
  background-color: #00c0f0 !important;
  border-bottom: 1px solid black !important;
}
#app table > thead > tr > th.header-montant {
  background-color: #ff00ff !important;
}
.footer-bg {
  background-color: #B2EBF2; /* Bleu clair Excel */
}
</style>
