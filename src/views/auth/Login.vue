<template>
  <div class="login">
    <!-- Panneau de marque -->
    <section class="login-hero" aria-hidden="true">
      <div class="hero-grid"></div>
      <div class="hero-glow g1"></div>
      <div class="hero-glow g2"></div>

      <div class="hero-top">
        <img src="/assets/images/logo.jpg" alt="" class="hero-logo" width="52" height="52" />
        <div>
          <strong>3AV</strong>
          <span>Mutuelle des agents</span>
        </div>
      </div>

      <div class="hero-body">
        <span class="hero-kicker"><i class="bi bi-shield-check"></i> Espace sécurisé</span>
        <h2>L’Amicale des Agents Vérificateurs <em>et Assimilés</em></h2>
        <p>
          Prêts, prestations, cotisations et attestations : gérez toute la vie de la mutuelle depuis
          un seul espace.
        </p>

        <ul class="hero-features">
          <li>
            <span><iconify-icon icon="solar:hand-money-bold-duotone"></iconify-icon></span>Suivi des
            prêts en temps réel
          </li>
          <li>
            <span><iconify-icon icon="solar:hand-heart-bold-duotone"></iconify-icon></span>Demandes
            de prestation simplifiées
          </li>
          <li>
            <span><iconify-icon icon="solar:diploma-bold-duotone"></iconify-icon></span>Attestations
            générées en un clic
          </li>
        </ul>
      </div>

      <div class="hero-foot">© {{ year }} 3AV · Tous droits réservés</div>
    </section>

    <!-- Formulaire -->
    <section class="login-panel">
      <div class="login-card">
        <img
          src="/assets/images/logo.jpg"
          alt="3AV"
          class="card-logo d-lg-none"
          width="64"
          height="64"
        />

        <h1>Bon retour 👋</h1>
        <p class="subtitle">Connectez-vous avec votre matricule pour accéder à votre espace.</p>

        <form novalidate @submit.prevent="login">
          <div class="field" :class="{ invalid: $v.matricule.$error }">
            <label for="matricule">Matricule</label>
            <div class="control">
              <i class="bi bi-person-badge lead-icon"></i>
              <input
                id="matricule"
                v-model.trim="form.matricule"
                type="text"
                autocomplete="username"
                placeholder="Ex : 123456A"
                autofocus
                @blur="$v.matricule.$touch()"
              />
            </div>
            <span v-if="$v.matricule.$error" class="error"
              ><i class="bi bi-exclamation-circle"></i> Le matricule est requis</span
            >
          </div>

          <div class="field" :class="{ invalid: $v.password.$error }">
            <label for="password">Mot de passe</label>
            <div class="control">
              <i class="bi bi-lock lead-icon"></i>
              <input
                id="password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="Votre mot de passe"
                @blur="$v.password.$touch()"
                @keyup="capsLock = $event.getModifierState?.('CapsLock') ?? false"
              />
              <button
                type="button"
                class="toggle"
                :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                @click="showPassword = !showPassword"
              >
                <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
              </button>
            </div>
            <span v-if="$v.password.$error" class="error"
              ><i class="bi bi-exclamation-circle"></i> Le mot de passe est requis</span
            >
            <span v-else-if="capsLock" class="hint"
              ><i class="bi bi-capslock-fill"></i> Verrouillage majuscules activé</span
            >
          </div>

          <button type="submit" class="submit" :disabled="isLoading">
            <span v-if="!isLoading">Se connecter <i class="bi bi-arrow-right"></i></span>
            <span v-else class="spinner" aria-label="Connexion en cours"></span>
          </button>
        </form>

        <p class="help">
          <i class="bi bi-info-circle"></i> Un souci de connexion ? Contactez le bureau de
          l’amicale.
        </p>
      </div>
      <span class="version">Version 2.0</span>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth/user'
import useVuelidate from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import { ref, reactive } from 'vue'

const userStore = useAuthStore()
const router = useRouter()
const route = useRoute()
const isLoading = ref(false)
const showPassword = ref(false)
const capsLock = ref(false)
const year = new Date().getFullYear()

const form = reactive({ matricule: '', password: '' })
const rules = { matricule: { required }, password: { required } }
const $v = useVuelidate(rules, form)

const login = async () => {
  $v.value.$touch()
  if ($v.value.$invalid) return
  isLoading.value = true
  try {
    const success = await userStore.login(form as any)
    if (success) {
      const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/Dashbord'
      router.replace(redirect)
    }
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.login {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  background: #fff;
}

/* ---------- Panneau marque ---------- */
.login-hero {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 44px 56px;
  color: #fff;
  background: linear-gradient(150deg, #0b1324 0%, #13234a 55%, #1d3f99 100%);
}
.hero-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
  background-size: 44px 44px;
  mask-image: radial-gradient(ellipse at 30% 40%, #000 20%, transparent 75%);
}
.hero-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.55;
}
.hero-glow.g1 {
  width: 420px;
  height: 420px;
  background: #2f6fed;
  top: -120px;
  right: -80px;
  animation: drift 14s ease-in-out infinite alternate;
}
.hero-glow.g2 {
  width: 320px;
  height: 320px;
  background: #f5a524;
  bottom: -140px;
  left: -60px;
  opacity: 0.3;
  animation: drift 18s ease-in-out infinite alternate-reverse;
}
@keyframes drift {
  to {
    transform: translate(-40px, 40px) scale(1.08);
  }
}
.hero-top,
.hero-body,
.hero-foot {
  position: relative;
  z-index: 1;
}
.hero-top {
  display: flex;
  align-items: center;
  gap: 14px;
}
.hero-top strong {
  display: block;
  font-size: 1.2rem;
  font-weight: 800;
  letter-spacing: 0.03em;
}
.hero-top span {
  font-size: 0.8rem;
  color: #a8b3cf;
}
.hero-logo {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  object-fit: cover;
  box-shadow:
    0 0 0 3px rgba(255, 255, 255, 0.12),
    0 12px 28px rgba(0, 0, 0, 0.4);
}
.hero-body {
  max-width: 520px;
}
.hero-kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 0.78rem;
  font-weight: 600;
  color: #cfe0ff;
  margin-bottom: 22px;
}
.hero-body h2 {
  color: #fff;
  font-size: clamp(1.9rem, 3vw, 2.8rem);
  font-weight: 800;
  line-height: 1.12;
  letter-spacing: -0.025em;
  margin-bottom: 18px;
}
.hero-body h2 em {
  font-style: normal;
  background: linear-gradient(90deg, #7fa8ff, #f5c26b);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.hero-body p {
  color: #b7c2dc;
  font-size: 1rem;
  line-height: 1.65;
  margin-bottom: 30px;
}
.hero-features {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 14px;
}
.hero-features li {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 0.92rem;
  color: #e4eaf7;
}
.hero-features span {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 1.2rem;
  color: #9fbcff;
}
.hero-foot {
  font-size: 0.78rem;
  color: #7d89a6;
}

/* ---------- Panneau formulaire ---------- */
.login-panel {
  position: relative;
  display: grid;
  place-items: center;
  padding: 40px 24px;
  background: radial-gradient(60% 50% at 100% 0%, var(--c-primary-50) 0%, transparent 70%), #fff;
}
.login-card {
  width: 100%;
  max-width: 400px;
  animation: rise 0.6s var(--ease) both;
}
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
}
.card-logo {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  object-fit: cover;
  margin-bottom: 24px;
  box-shadow: var(--shadow-md);
}
.login-card h1 {
  font-size: 1.85rem;
  font-weight: 800;
  margin-bottom: 8px;
}
.subtitle {
  color: var(--c-muted);
  margin-bottom: 32px;
}

.field {
  margin-bottom: 20px;
}
.field label {
  display: block;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--c-ink-2);
  margin-bottom: 7px;
}
.control {
  position: relative;
}
.lead-icon {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--c-subtle);
  pointer-events: none;
  transition: color 0.18s;
}
.control input {
  width: 100%;
  height: 52px;
  padding: 0 48px 0 44px;
  border: 1px solid var(--c-border-strong);
  border-radius: 13px;
  background: #fff;
  font-size: 0.95rem;
  color: var(--c-ink);
  box-shadow: var(--shadow-xs);
  outline: none;
  transition:
    border-color 0.18s,
    box-shadow 0.18s;
}
.control input::placeholder {
  color: var(--c-subtle);
}
.control input:focus {
  border-color: var(--c-primary);
  box-shadow: var(--ring);
}
.control:focus-within .lead-icon {
  color: var(--c-primary);
}
.field.invalid input {
  border-color: var(--c-danger);
  background: #fffafa;
}
.field.invalid input:focus {
  box-shadow: 0 0 0 4px rgba(240, 68, 56, 0.14);
}
.toggle {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--c-muted);
}
.toggle:hover {
  background: var(--c-bg-soft);
  color: var(--c-primary);
}
.error,
.hint {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 7px;
  font-size: 0.8rem;
}
.error {
  color: var(--c-danger);
}
.hint {
  color: var(--c-warning);
}

.submit {
  width: 100%;
  height: 52px;
  margin-top: 8px;
  border: 0;
  border-radius: 13px;
  background: linear-gradient(135deg, var(--c-primary) 0%, #1847ab 100%);
  color: #fff;
  font-size: 0.98rem;
  font-weight: 700;
  display: grid;
  place-items: center;
  box-shadow: 0 10px 24px -8px rgba(47, 111, 237, 0.65);
  transition:
    transform 0.18s var(--ease),
    box-shadow 0.18s var(--ease),
    filter 0.18s;
}
.submit span {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.submit:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 14px 30px -8px rgba(47, 111, 237, 0.75);
  filter: brightness(1.05);
}
.submit:hover:not(:disabled) .bi-arrow-right {
  transform: translateX(3px);
}
.submit .bi-arrow-right {
  transition: transform 0.18s var(--ease);
}
.submit:disabled {
  opacity: 0.8;
  cursor: wait;
}
.spinner {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 3px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.help {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 28px;
  padding: 12px 14px;
  border-radius: 12px;
  background: var(--c-bg-soft);
  border: 1px solid var(--c-border);
  font-size: 0.8rem;
  color: var(--c-muted);
}
.version {
  position: absolute;
  bottom: 18px;
  font-size: 0.75rem;
  color: var(--c-subtle);
}

@media (max-width: 991.98px) {
  .login {
    grid-template-columns: 1fr;
  }
  .login-hero {
    display: none;
  }
  .login-card {
    text-align: left;
  }
}
</style>
