// Configuration unique de la navigation : utilisée par la sidebar,
// le fil d'Ariane et le titre de l'onglet.

export interface MenuItem {
  name: string // nom de la route
  label: string
  icon: string // icône Iconify (solar)
}

export interface MenuSection {
  key: string
  label: string
  icon: string
  items: MenuItem[]
}

export const menu: MenuSection[] = [
  {
    key: 'tableauBord',
    label: 'Tableau de bord',
    icon: 'solar:widget-5-bold-duotone',
    items: [{ name: 'Dashbord', label: 'Vue d’ensemble', icon: 'solar:chart-square-bold-duotone' }],
  },
  {
    key: 'membres',
    label: 'Membres',
    icon: 'solar:users-group-two-rounded-bold-duotone',
    items: [
      { name: 'Accueil', label: 'Accueil & actualités', icon: 'solar:home-smile-bold-duotone' },
      { name: 'Personnel', label: 'Membres', icon: 'solar:users-group-rounded-bold-duotone' },
      { name: 'Attestation', label: 'Attestations', icon: 'solar:diploma-bold-duotone' },
    ],
  },
  {
    key: 'finance',
    label: 'Finance',
    icon: 'solar:wallet-money-bold-duotone',
    items: [
      { name: 'PretDemande', label: 'Demandes de prêt', icon: 'solar:document-add-bold-duotone' },
      { name: 'Pret', label: 'Validation des prêts', icon: 'solar:hand-money-bold-duotone' },
      { name: 'Remboursement', label: 'Remboursements', icon: 'solar:card-recive-bold-duotone' },
    ],
  },
  {
    key: 'prestation',
    label: 'Prestations',
    icon: 'solar:hand-heart-bold-duotone',
    items: [
      { name: 'PrestationDemande', label: 'Demandes de prestation', icon: 'solar:document-add-bold-duotone' },
      { name: 'DemandePrestation', label: 'Valider les prestations', icon: 'solar:checklist-bold-duotone' },
    ],
  },
  {
    key: 'fonctionnement',
    label: 'Fonctionnement',
    icon: 'solar:safe-square-bold-duotone',
    items: [
      { name: 'Caisse', label: 'Caisse du bureau', icon: 'solar:wallet-bold-duotone' },
      { name: 'ParametrageCotisation', label: 'Cotisation trimestrielle', icon: 'solar:graph-up-bold-duotone' },
    ],
  },
  {
    key: 'etats',
    label: 'États & rapports',
    icon: 'solar:document-text-bold-duotone',
    items: [
      { name: 'rapportPrestation', label: 'États des assistances', icon: 'solar:file-text-bold-duotone' },
      { name: 'rapportTrimestriel', label: 'Rapport trimestriel', icon: 'solar:chart-bold-duotone' },
      { name: 'rapportCotisation', label: 'Rapport détaillé', icon: 'solar:chart-2-bold-duotone' },
    ],
  },
  {
    key: 'parametrage',
    label: 'Paramétrage',
    icon: 'solar:settings-bold-duotone',
    items: [
      { name: 'exerciceBudgetaire', label: 'Exercice budgétaire', icon: 'solar:calendar-bold-duotone' },
      { name: 'Trimestre', label: 'Trimestres', icon: 'solar:calendar-mark-bold-duotone' },
      { name: 'Actualite', label: 'Actualités', icon: 'solar:notes-bold-duotone' },
      { name: 'Imagerie', label: 'Imagerie', icon: 'solar:gallery-bold-duotone' },
      { name: 'Role', label: 'Rôles', icon: 'solar:user-id-bold-duotone' },
      { name: 'Service', label: 'Services', icon: 'solar:buildings-2-bold-duotone' },
      { name: 'TheFonction', label: 'Fonctions', icon: 'solar:user-speak-bold-duotone' },
      { name: 'Emploi', label: 'Emplois', icon: 'solar:case-round-bold-duotone' },
      { name: 'Grade', label: 'Grades', icon: 'solar:star-bold-duotone' },
      { name: 'StructureControlle', label: 'Structures', icon: 'solar:structure-bold-duotone' },
      { name: 'Localite', label: 'Localités', icon: 'solar:map-point-bold-duotone' },
      { name: 'NumeroVert', label: 'Numéros verts', icon: 'solar:phone-calling-bold-duotone' },
      { name: 'TypePrestation', label: 'Types de prestation', icon: 'solar:document-bold-duotone' },
    ],
  },
]

/** Retrouve la section + l'entrée de menu correspondant à un nom de route. */
export function findMenuEntry(routeName: unknown) {
  for (const section of menu) {
    const item = section.items.find((i) => i.name === routeName)
    if (item) return { section, item }
  }
  return null
}
