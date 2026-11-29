import { ref, watch } from 'vue'

const STORAGE_KEY = '3av.sidebar.collapsed'

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

// État partagé (singleton module) entre la sidebar et la topbar
const collapsed = ref(readCollapsed())
const mobileOpen = ref(false)

watch(collapsed, (v) => {
  try {
    localStorage.setItem(STORAGE_KEY, v ? '1' : '0')
  } catch {
    /* stockage indisponible : on ignore */
  }
})

export function useLayout() {
  const toggleSidebar = () => {
    if (window.matchMedia('(max-width: 991.98px)').matches) {
      mobileOpen.value = !mobileOpen.value
    } else {
      collapsed.value = !collapsed.value
    }
  }
  const closeMobile = () => (mobileOpen.value = false)

  return { collapsed, mobileOpen, toggleSidebar, closeMobile }
}
