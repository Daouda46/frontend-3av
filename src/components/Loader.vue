<template>
  <transition name="loader-fade">
    <div v-if="isLoading" class="loader-container" role="status" aria-live="polite">
      <div class="loader-card">
        <span class="loader-ring"></span>
        <span class="loader-text">Chargement…</span>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
defineProps<{ isLoading: boolean }>()
</script>

<style scoped>
.loader-container {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: grid;
  place-items: center;
  background: rgba(244, 246, 251, 0.6);
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
}
.loader-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 22px;
  background: #fff;
  border: 1px solid var(--c-border, #e5e9f2);
  border-radius: 16px;
  box-shadow: 0 20px 48px -12px rgba(16, 24, 40, 0.22);
}
.loader-ring {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 3px solid var(--c-primary-100, #dbe7ff);
  border-top-color: var(--c-primary, #2f6fed);
  animation: spin 0.8s linear infinite;
}
.loader-text {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--c-ink-2, #334155);
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.loader-fade-enter-active,
.loader-fade-leave-active {
  transition: opacity 0.2s ease;
}
.loader-fade-enter-from,
.loader-fade-leave-to {
  opacity: 0;
}
</style>
