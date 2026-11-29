<template>
  <aside
    class="app-sidebar"
    :class="{ 'is-collapsed': collapsed, 'is-open': mobileOpen }"
    aria-label="Navigation principale"
  >
    <!-- Marque -->
    <div class="sb-brand">
      <router-link :to="{ name: 'Dashbord' }" class="sb-logo" @click="closeMobile">
        <img src="/assets/images/logo.jpg" alt="3AV" width="40" height="40" />
        <span class="sb-brand-text">
          <strong>3AV</strong>
          <small>Amicale des Agents Vérificateurs</small>
        </span>
      </router-link>
      <button class="sb-close d-lg-none" type="button" aria-label="Fermer le menu" @click="closeMobile">
        <i class="bi bi-x-lg"></i>
      </button>
    </div>

    <!-- Recherche dans le menu -->
    <div class="sb-search">
      <i class="bi bi-search"></i>
      <input
        v-model="query"
        type="search"
        placeholder="Rechercher un menu…"
        aria-label="Rechercher un menu"
        @keydown.esc="query = ''"
      />
    </div>

    <!-- Navigation -->
    <nav class="sb-nav">
      <div v-for="section in filteredMenu" :key="section.key" class="sb-section" :class="{ 'has-active': isSectionActive(section) }">
        <button
          type="button"
          class="sb-section-btn"
          :aria-expanded="isOpen(section.key)"
          :title="collapsed ? section.label : undefined"
          @click="toggle(section.key)"
        >
          <span class="sb-icon"><iconify-icon :icon="section.icon"></iconify-icon></span>
          <span class="sb-label">{{ section.label }}</span>
          <i class="bi bi-chevron-down sb-chevron" :class="{ rotated: isOpen(section.key) }"></i>
        </button>

        <div class="sb-items-wrap" :class="{ open: isOpen(section.key) }">
          <ul class="sb-items">
            <li v-for="item in section.items" :key="item.name">
              <router-link
                :to="{ name: item.name }"
                class="sb-link"
                active-class="active"
                :title="item.label"
                @click="closeMobile"
              >
                <iconify-icon :icon="item.icon" class="sb-link-icon"></iconify-icon>
                <span class="sb-label">{{ item.label }}</span>
              </router-link>
            </li>
          </ul>
        </div>
      </div>

      <p v-if="filteredMenu.length === 0" class="sb-empty">Aucun menu ne correspond à « {{ query }} »</p>
    </nav>

    <!-- Pied de sidebar -->
    <div class="sb-footer">
      <button class="sb-collapse d-none d-lg-flex" type="button" @click="collapsed = !collapsed">
        <i class="bi" :class="collapsed ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar-inset-reverse'"></i>
        <span class="sb-label">Réduire le menu</span>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { menu, findMenuEntry, type MenuSection } from './menu'
import { useLayout } from './useLayout'

const route = useRoute()
const { collapsed, mobileOpen, closeMobile } = useLayout()

const query = ref('')
const openSections = ref<Set<string>>(new Set())

const normalize = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

const filteredMenu = computed<MenuSection[]>(() => {
  const q = normalize(query.value.trim())
  if (!q) return menu
  return menu
    .map((s) => ({
      ...s,
      items: normalize(s.label).includes(q) ? s.items : s.items.filter((i) => normalize(i.label).includes(q)),
    }))
    .filter((s) => s.items.length > 0)
})

const isOpen = (key: string) => !!query.value.trim() || openSections.value.has(key)

const toggle = (key: string) => {
  if (collapsed.value) {
    collapsed.value = false
    openSections.value.add(key)
    return
  }
  const next = new Set(openSections.value)
  next.has(key) ? next.delete(key) : next.add(key)
  openSections.value = next
}

const isSectionActive = (section: MenuSection) => section.items.some((i) => i.name === route.name)

// Ouvre automatiquement la section de la page courante
watch(
  () => route.name,
  (name) => {
    const entry = findMenuEntry(name)
    if (entry) openSections.value = new Set([...openSections.value, entry.section.key])
  },
  { immediate: true },
)
</script>

<style scoped>
.app-sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 1040;
  width: var(--sb-width);
  display: flex;
  flex-direction: column;
  background:
    radial-gradient(120% 60% at 0% 0%, rgba(47, 111, 237, 0.22) 0%, transparent 60%),
    linear-gradient(180deg, var(--sb-bg) 0%, var(--sb-bg-2) 100%);
  color: var(--sb-text);
  transition: width 0.28s var(--ease), transform 0.28s var(--ease);
  overflow: hidden;
}

/* Marque */
.sb-brand {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 18px 14px;
  min-height: var(--topbar-h);
}
.sb-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #fff;
  min-width: 0;
}
.sb-logo img {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  object-fit: cover;
  flex-shrink: 0;
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.12), 0 6px 16px rgba(0, 0, 0, 0.35);
}
.sb-brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
  min-width: 0;
}
.sb-brand-text strong {
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: 0.02em;
}
.sb-brand-text small {
  font-size: 0.7rem;
  color: var(--sb-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sb-close {
  border: 0;
  background: var(--sb-hover);
  color: #fff;
  width: 34px;
  height: 34px;
  border-radius: 10px;
}

/* Recherche */
.sb-search {
  position: relative;
  margin: 4px 16px 10px;
}
.sb-search i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.8rem;
  color: var(--sb-text);
  pointer-events: none;
}
.sb-search input {
  width: 100%;
  height: 38px;
  padding: 0 12px 0 34px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
  font-size: 0.82rem;
  outline: none;
  transition: border-color 0.2s, background 0.2s;
}
.sb-search input::placeholder {
  color: #7d89a6;
}
.sb-search input:focus {
  border-color: rgba(47, 111, 237, 0.7);
  background: rgba(255, 255, 255, 0.08);
}

/* Navigation */
.sb-nav {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 4px 12px 12px;
  scrollbar-color: rgba(255, 255, 255, 0.12) transparent;
}
.sb-nav::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.12);
}
.sb-section + .sb-section {
  margin-top: 2px;
}
.sb-section-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 10px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--sb-text);
  font-size: 0.86rem;
  font-weight: 600;
  text-align: left;
  transition: background 0.18s, color 0.18s;
}
.sb-section-btn:hover {
  background: var(--sb-hover);
  color: #fff;
}
.sb-section.has-active > .sb-section-btn {
  color: #fff;
}
.sb-icon {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.05);
  font-size: 1.15rem;
  transition: background 0.18s, color 0.18s;
}
.sb-section.has-active .sb-icon {
  background: var(--c-primary);
  color: #fff;
  box-shadow: 0 6px 14px -4px rgba(47, 111, 237, 0.8);
}
.sb-label {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: opacity 0.2s;
}
.sb-chevron {
  font-size: 0.7rem;
  transition: transform 0.25s var(--ease);
  opacity: 0.6;
}
.sb-chevron.rotated {
  transform: rotate(180deg);
}

/* Sous-menu animé (grid trick) */
.sb-items-wrap {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.28s var(--ease);
}
.sb-items-wrap.open {
  grid-template-rows: 1fr;
}
.sb-items {
  overflow: hidden;
  list-style: none;
  margin: 0;
  padding: 0 0 0 26px;
  position: relative;
}
.sb-items::before {
  content: '';
  position: absolute;
  left: 25px;
  top: 4px;
  bottom: 8px;
  width: 1px;
  background: rgba(255, 255, 255, 0.08);
}
.sb-items li:first-child {
  margin-top: 4px;
}
.sb-items li:last-child {
  margin-bottom: 6px;
}
.sb-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 10px 7px 14px;
  margin: 1px 0;
  border-radius: 9px;
  color: var(--sb-text);
  font-size: 0.83rem;
  font-weight: 500;
  position: relative;
  transition: background 0.18s, color 0.18s, padding 0.18s;
}
.sb-link-icon {
  font-size: 1rem;
  opacity: 0.75;
  flex-shrink: 0;
}
.sb-link:hover {
  color: #fff;
  background: var(--sb-hover);
}
.sb-link.active {
  color: #fff;
  background: var(--sb-active);
  font-weight: 600;
}
.sb-link.active::before {
  content: '';
  position: absolute;
  left: -1px;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 18px;
  border-radius: 3px;
  background: var(--c-primary);
  box-shadow: 0 0 10px rgba(47, 111, 237, 0.9);
}
.sb-link.active .sb-link-icon {
  opacity: 1;
  color: #7fa8ff;
}
.sb-empty {
  padding: 16px 10px;
  font-size: 0.8rem;
  color: #7d89a6;
  text-align: center;
}

/* Pied */
.sb-footer {
  padding: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}
.sb-collapse {
  width: 100%;
  align-items: center;
  gap: 12px;
  padding: 9px 10px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--sb-text);
  font-size: 0.82rem;
  font-weight: 500;
}
.sb-collapse i {
  width: 32px;
  font-size: 1.05rem;
  text-align: center;
}
.sb-collapse:hover {
  background: var(--sb-hover);
  color: #fff;
}

/* Mode réduit (desktop) */
@media (min-width: 992px) {
  .app-sidebar.is-collapsed {
    width: var(--sb-width-collapsed);
  }
  .is-collapsed .sb-brand {
    padding-inline: 20px;
  }
  .is-collapsed .sb-brand-text,
  .is-collapsed .sb-label,
  .is-collapsed .sb-chevron,
  .is-collapsed .sb-search {
    opacity: 0;
    pointer-events: none;
  }
  .is-collapsed .sb-search {
    height: 0;
    margin-block: 0;
  }
  .is-collapsed .sb-items-wrap {
    grid-template-rows: 0fr;
  }
  .is-collapsed .sb-section-btn {
    justify-content: center;
    padding-inline: 0;
  }
  .is-collapsed .sb-section-btn .sb-label,
  .is-collapsed .sb-section-btn .sb-chevron {
    display: none;
  }
  .is-collapsed .sb-collapse {
    justify-content: center;
  }
  .is-collapsed .sb-collapse .sb-label {
    display: none;
  }
}

/* Mobile : tiroir */
@media (max-width: 991.98px) {
  .app-sidebar {
    transform: translateX(-100%);
    box-shadow: none;
  }
  .app-sidebar.is-open {
    transform: translateX(0);
    box-shadow: 20px 0 60px rgba(0, 0, 0, 0.35);
  }
}
</style>
