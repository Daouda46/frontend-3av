<template>
  <div class="app-shell" :class="{ 'sb-collapsed': collapsed }">
    <TheSidebar />
    <transition name="fade">
      <div v-if="mobileOpen" class="app-backdrop" @click="closeMobile"></div>
    </transition>
    <div class="app-main">
      <TheHeader />
      <TheMain />
    </div>
  </div>
</template>

<script setup lang="ts">
import TheSidebar from './TheSidebar.vue'
import TheHeader from './TheHeader.vue'
import TheMain from './TheMain.vue'
import { useLayout } from './useLayout'

const { collapsed, mobileOpen, closeMobile } = useLayout()
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: var(--c-bg);
}
.app-main {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  margin-left: var(--sb-width);
  transition: margin-left 0.28s var(--ease);
  min-width: 0;
}
.sb-collapsed .app-main {
  margin-left: var(--sb-width-collapsed);
}
.app-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1035;
  background: rgba(11, 19, 36, 0.5);
  backdrop-filter: blur(2px);
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
@media (max-width: 991.98px) {
  .app-main,
  .sb-collapsed .app-main {
    margin-left: 0;
  }
}
</style>
