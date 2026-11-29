<template>
  <main class="app-content">
    <RouterView v-slot="{ Component, route }">
      <transition name="page" mode="out-in">
        <div :key="route.path" class="app-page">
          <component :is="Component" />
        </div>
      </transition>
    </RouterView>
  </main>
  <TheFoother />
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router'
import TheFoother from './TheFoother.vue'
</script>

<style scoped>
.app-content {
  flex: 1;
  padding: 24px 28px 8px;
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;
}
.app-page {
  min-width: 0;
}
.page-enter-active {
  transition: opacity 0.28s var(--ease), transform 0.28s var(--ease);
}
.page-leave-active {
  transition: opacity 0.12s ease;
}
.page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.page-leave-to {
  opacity: 0;
}
@media (max-width: 767.98px) {
  .app-content {
    padding: 16px 12px 8px;
  }
}
</style>
