<template>
  <header class="app-topbar">
    <div class="tb-left">
      <button class="tb-icon-btn" type="button" aria-label="Afficher / masquer le menu" @click="toggleSidebar">
        <i class="bi bi-list"></i>
      </button>

      <div class="tb-titles">
        <nav class="tb-breadcrumb" aria-label="Fil d’Ariane">
          <router-link :to="{ name: 'Dashbord' }"><i class="bi bi-house-door"></i></router-link>
          <template v-if="entry">
            <i class="bi bi-chevron-right sep"></i>
            <span>{{ entry.section.label }}</span>
          </template>
        </nav>
        <h1 class="tb-title">{{ pageTitle }}</h1>
      </div>
    </div>

    <div class="tb-right">
      <div class="tb-greeting d-none d-xl-flex">
        <span class="tb-greeting-hello">{{ greeting }}, <strong>{{ firstName }}</strong></span>
        <span class="tb-greeting-date">
          <i class="bi bi-calendar3"></i> {{ today }} · <span class="tb-clock">{{ clock }}</span>
        </span>
      </div>

      <!-- Notifications -->
      <div ref="notifRef" class="tb-dropdown">
        <button
          class="tb-icon-btn"
          type="button"
          :aria-expanded="openMenu === 'notif'"
          aria-label="Notifications"
          @click="toggle('notif')"
        >
          <i class="bi bi-bell"></i>
          <span v-if="totalEncours > 0" class="tb-dot">{{ totalEncours > 99 ? '99+' : totalEncours }}</span>
        </button>

        <transition name="pop">
          <div v-if="openMenu === 'notif'" class="tb-panel tb-panel-notif" role="menu">
            <div class="tb-panel-head">
              <div>
                <h6>Notifications</h6>
                <small>{{ totalEncours }} demande{{ totalEncours > 1 ? 's' : '' }} en attente</small>
              </div>
            </div>

            <div v-if="totalEncours === 0" class="tb-empty">
              <span class="tb-empty-icon"><i class="bi bi-check2-all"></i></span>
              <p>Tout est à jour</p>
              <small>Aucune demande en attente de traitement.</small>
            </div>

            <div v-else class="tb-panel-body">
              <button v-if="nombrePret > 0" type="button" class="tb-notif" @click="go('Pret')">
                <span class="tb-notif-icon is-blue"><iconify-icon icon="solar:hand-money-bold-duotone"></iconify-icon></span>
                <span class="tb-notif-text">
                  <strong>{{ nombrePret }} demande{{ nombrePret > 1 ? 's' : '' }} de prêt</strong>
                  <small>En attente de validation</small>
                </span>
                <i class="bi bi-arrow-right-short"></i>
              </button>
              <button v-if="nombrePrestation > 0" type="button" class="tb-notif" @click="go('DemandePrestation')">
                <span class="tb-notif-icon is-pink"><iconify-icon icon="solar:hand-heart-bold-duotone"></iconify-icon></span>
                <span class="tb-notif-text">
                  <strong>{{ nombrePrestation }} demande{{ nombrePrestation > 1 ? 's' : '' }} de prestation</strong>
                  <small>En attente de traitement</small>
                </span>
                <i class="bi bi-arrow-right-short"></i>
              </button>
            </div>
          </div>
        </transition>
      </div>

      <!-- Utilisateur -->
      <div ref="userRef" class="tb-dropdown">
        <button class="tb-user" type="button" :aria-expanded="openMenu === 'user'" @click="toggle('user')">
          <span class="tb-avatar">{{ initials }}</span>
          <span class="tb-user-text d-none d-md-flex">
            <strong>{{ fullName }}</strong>
            <small>{{ userSubtitle }}</small>
          </span>
          <i class="bi bi-chevron-down d-none d-md-inline tb-user-chevron"></i>
        </button>

        <transition name="pop">
          <div v-if="openMenu === 'user'" class="tb-panel tb-panel-user" role="menu">
            <div class="tb-user-card">
              <span class="tb-avatar lg">{{ initials }}</span>
              <div>
                <strong>{{ fullName }}</strong>
                <small>{{ userSubtitle }}</small>
              </div>
            </div>
            <button type="button" class="tb-menu-item" @click="go('Accueil')">
              <i class="bi bi-house-heart"></i> Accueil & actualités
            </button>
            <button type="button" class="tb-menu-item" @click="go('Dashbord')">
              <i class="bi bi-grid-1x2"></i> Tableau de bord
            </button>
            <div class="tb-sep"></div>
            <button type="button" class="tb-menu-item danger" :disabled="loggingOut" @click="logout">
              <i class="bi bi-box-arrow-right"></i> {{ loggingOut ? 'Déconnexion…' : 'Se déconnecter' }}
            </button>
          </div>
        </transition>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth/user'
import { usePret } from '../stores/finance/pret'
import { useDemandePrestation } from '../stores/prestation/demandePrestation'
import { findMenuEntry } from './menu'
import { useLayout } from './useLayout'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const pretStore = usePret()
const demandePrestationStore = useDemandePrestation()
const { toggleSidebar } = useLayout()

/* ---------- Titre / fil d'Ariane ---------- */
const entry = computed(() => findMenuEntry(route.name))
const pageTitle = computed(() => entry.value?.item.label ?? (route.meta.title as string) ?? 'Mutuelle 3AV')

/* ---------- Utilisateur ---------- */
const user = computed<any>(() => authStore.user ?? authStore.getUserFromStorage())
const firstName = computed(() => user.value?.prenom?.split(' ')[0] || user.value?.name || 'cher membre')
const fullName = computed(() => {
  const u = user.value
  if (!u) return 'Utilisateur'
  return [u.nom, u.prenom].filter(Boolean).join(' ') || u.name || 'Utilisateur'
})
const initials = computed(() => {
  const parts = fullName.value.split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'U'
})
const userSubtitle = computed(() => user.value?.matricule ? `Matricule ${user.value.matricule}` : user.value?.email || 'Membre 3AV')

/* ---------- Horloge & salutation ---------- */
const now = ref(new Date())
let timer: number | undefined
const clock = computed(() => now.value.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }))
const today = computed(() => now.value.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }))
const greeting = computed(() => {
  const h = now.value.getHours()
  return h >= 5 && h < 18 ? 'Bonjour' : 'Bonsoir'
})

/* ---------- Notifications ---------- */
const nombrePret = computed(() => pretStore.getterPret?.filter((p: any) => p.statut === 1).length || 0)
const nombrePrestation = computed(
  () => demandePrestationStore.getterDemandePrestation?.filter((p: any) => p.statut === 1).length || 0,
)
const totalEncours = computed(() => nombrePret.value + nombrePrestation.value)

/* ---------- Menus déroulants ---------- */
const openMenu = ref<null | 'notif' | 'user'>(null)
const notifRef = ref<HTMLElement | null>(null)
const userRef = ref<HTMLElement | null>(null)
const toggle = (m: 'notif' | 'user') => (openMenu.value = openMenu.value === m ? null : m)

const onDocClick = (e: MouseEvent) => {
  const t = e.target as Node
  if (notifRef.value?.contains(t) || userRef.value?.contains(t)) return
  openMenu.value = null
}
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') openMenu.value = null
}

const go = (name: string) => {
  openMenu.value = null
  router.push({ name })
}

const loggingOut = ref(false)
const logout = async () => {
  loggingOut.value = true
  try {
    await authStore.logout()
  } finally {
    // Même si l'API échoue, on nettoie la session locale
    localStorage.removeItem('accessToken')
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
    loggingOut.value = false
    openMenu.value = null
    router.replace('/connexion')
  }
}

onMounted(() => {
  timer = window.setInterval(() => (now.value = new Date()), 30_000)
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
  // Chargement des compteurs en arrière-plan (ne bloque pas l'affichage)
  Promise.allSettled([pretStore.getPret(), demandePrestationStore.getDemandePrestation()])
})

onUnmounted(() => {
  clearInterval(timer)
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
})
</script>

<style scoped>
.app-topbar {
  position: sticky;
  top: 0;
  z-index: 1030;
  height: var(--topbar-h);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 28px;
  background: rgba(244, 246, 251, 0.78);
  backdrop-filter: saturate(180%) blur(14px);
  -webkit-backdrop-filter: saturate(180%) blur(14px);
  border-bottom: 1px solid rgba(229, 233, 242, 0.8);
}
.tb-left,
.tb-right {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}
.tb-right {
  gap: 10px;
}

.tb-icon-btn {
  position: relative;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 1px solid var(--c-border);
  border-radius: 12px;
  background: #fff;
  color: var(--c-ink-2);
  font-size: 1.2rem;
  box-shadow: var(--shadow-xs);
  transition: border-color 0.18s, color 0.18s, box-shadow 0.18s;
}
.tb-icon-btn:hover,
.tb-icon-btn[aria-expanded='true'] {
  color: var(--c-primary);
  border-color: var(--c-primary-100);
  box-shadow: var(--ring);
}
.tb-dot {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--c-danger);
  color: #fff;
  font-size: 0.68rem;
  font-weight: 700;
  line-height: 20px;
  text-align: center;
  border: 2px solid #fff;
  animation: ping 2.4s var(--ease) infinite;
}
@keyframes ping {
  0%, 100% { box-shadow: 0 0 0 0 rgba(240, 68, 56, 0.45); }
  60% { box-shadow: 0 0 0 7px rgba(240, 68, 56, 0); }
}

/* Titres */
.tb-titles {
  min-width: 0;
}
.tb-breadcrumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  color: var(--c-muted);
  line-height: 1;
  margin-bottom: 4px;
}
.tb-breadcrumb a {
  color: var(--c-muted);
}
.tb-breadcrumb a:hover {
  color: var(--c-primary);
}
.tb-breadcrumb .sep {
  font-size: 0.6rem;
  opacity: 0.6;
}
.tb-title {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--c-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Salutation */
.tb-greeting {
  flex-direction: column;
  align-items: flex-end;
  line-height: 1.25;
  padding-right: 8px;
  margin-right: 4px;
  border-right: 1px solid var(--c-border);
}
.tb-greeting-hello {
  font-size: 0.85rem;
  color: var(--c-ink-2);
}
.tb-greeting-hello strong {
  color: var(--c-ink);
}
.tb-greeting-date {
  font-size: 0.75rem;
  color: var(--c-muted);
  text-transform: capitalize;
}
.tb-clock {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: var(--c-primary);
}

/* Utilisateur */
.tb-user {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 10px 4px 4px;
  border: 1px solid var(--c-border);
  border-radius: 14px;
  background: #fff;
  box-shadow: var(--shadow-xs);
  transition: box-shadow 0.18s, border-color 0.18s;
  max-width: 260px;
}
.tb-user:hover,
.tb-user[aria-expanded='true'] {
  border-color: var(--c-primary-100);
  box-shadow: var(--ring);
}
.tb-avatar {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--c-primary) 0%, #7c5cff 100%);
  color: #fff;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.03em;
}
.tb-avatar.lg {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  font-size: 0.95rem;
}
.tb-user-text {
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.2;
  min-width: 0;
}
.tb-user-text strong,
.tb-user-card strong {
  font-size: 0.82rem;
  color: var(--c-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 160px;
}
.tb-user-text small,
.tb-user-card small {
  font-size: 0.72rem;
  color: var(--c-muted);
}
.tb-user-chevron {
  font-size: 0.7rem;
  color: var(--c-muted);
}

/* Panneaux */
.tb-dropdown {
  position: relative;
}
.tb-panel {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  background: #fff;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  transform-origin: top right;
}
.tb-panel-notif {
  width: 360px;
  max-width: calc(100vw - 32px);
}
.tb-panel-user {
  width: 260px;
  padding: 8px;
}
.tb-panel-head {
  padding: 16px 18px 12px;
  border-bottom: 1px solid var(--c-border);
}
.tb-panel-head h6 {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 700;
}
.tb-panel-head small {
  color: var(--c-muted);
  font-size: 0.78rem;
}
.tb-panel-body {
  padding: 8px;
}
.tb-notif {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  text-align: left;
  color: var(--c-ink-2);
  transition: background 0.15s;
}
.tb-notif:hover {
  background: var(--c-bg-soft);
}
.tb-notif-icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 12px;
  font-size: 1.25rem;
}
.tb-notif-icon.is-blue {
  background: var(--c-primary-50);
  color: var(--c-primary);
}
.tb-notif-icon.is-pink {
  background: #fdf0f6;
  color: #dd2590;
}
.tb-notif-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}
.tb-notif-text strong {
  font-size: 0.85rem;
  color: var(--c-ink);
}
.tb-notif-text small {
  font-size: 0.75rem;
  color: var(--c-muted);
}
.tb-notif .bi {
  font-size: 1.3rem;
  color: var(--c-subtle);
}
.tb-empty {
  padding: 28px 20px;
  text-align: center;
}
.tb-empty-icon {
  display: inline-grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: var(--c-success-50);
  color: var(--c-success);
  font-size: 1.4rem;
  margin-bottom: 10px;
}
.tb-empty p {
  margin: 0;
  font-weight: 700;
  color: var(--c-ink);
}
.tb-empty small {
  color: var(--c-muted);
}
.tb-user-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 10px 14px;
  margin-bottom: 6px;
  border-bottom: 1px solid var(--c-border);
}
.tb-user-card > div {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.tb-menu-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--c-ink-2);
  font-size: 0.85rem;
  font-weight: 500;
  text-align: left;
}
.tb-menu-item:hover {
  background: var(--c-bg-soft);
  color: var(--c-ink);
}
.tb-menu-item.danger {
  color: var(--c-danger);
}
.tb-menu-item.danger:hover {
  background: var(--c-danger-50);
}
.tb-sep {
  height: 1px;
  background: var(--c-border);
  margin: 6px 4px;
}

.pop-enter-active,
.pop-leave-active {
  transition: opacity 0.18s var(--ease), transform 0.18s var(--ease);
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.97);
}

@media (max-width: 767.98px) {
  .app-topbar {
    padding: 0 14px;
    gap: 10px;
  }
  .tb-title {
    font-size: 1rem;
  }
  .tb-user {
    padding: 3px;
  }
}
</style>
