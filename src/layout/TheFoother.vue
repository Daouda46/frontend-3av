<template>
  <footer class="app-footer">
    <span>© {{ currentYear }} <strong>3AV</strong> — Amicale des Agents Vérificateurs et Assimilés</span>
    <span class="app-footer-version">Version 2.0</span>
  </footer>
</template>

<script setup lang="ts">
const currentYear = new Date().getFullYear()
</script>

<style scoped>
.app-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 18px 28px;
  font-size: 0.78rem;
  color: var(--c-muted);
}
.app-footer strong {
  color: var(--c-ink-2);
}
.app-footer-version {
  padding: 3px 10px;
  border-radius: 999px;
  background: #fff;
  border: 1px solid var(--c-border);
  font-weight: 600;
}
@media (max-width: 767.98px) {
  .app-footer {
    padding: 14px 16px;
    justify-content: center;
    text-align: center;
  }
}
</style>
