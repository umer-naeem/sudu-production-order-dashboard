<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const username = ref('manager')
const password = ref('sudu2026')
const localError = ref('')

async function onSubmit() {
  localError.value = ''
  try {
    await auth.login(username.value.trim(), password.value)
  } catch (err) {
    localError.value = err.message || 'Login failed'
  }
}
</script>

<template>
  <section class="login" aria-labelledby="login-heading">
    <div class="login__panel">
      <p class="brand">SuDu AI</p>
      <h1 id="login-heading">Production Orders</h1>
      <p class="login__lede">
        Sign in to manage manufacturing production orders.
      </p>

      <form class="login__form" @submit.prevent="onSubmit" novalidate>
        <div class="field">
          <label for="username">Username</label>
          <input
            id="username"
            v-model="username"
            type="text"
            name="username"
            autocomplete="username"
            required
            aria-required="true"
          />
        </div>

        <div class="field">
          <label for="password">Password</label>
          <input
            id="password"
            v-model="password"
            type="password"
            name="password"
            autocomplete="current-password"
            required
            aria-required="true"
          />
        </div>

        <p
          v-if="localError || auth.error"
          class="form-error"
          role="alert"
        >
          {{ localError || auth.error }}
        </p>

        <button
          type="submit"
          class="btn btn--primary"
          :disabled="auth.loading"
          :aria-busy="auth.loading"
        >
          {{ auth.loading ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>

      <p class="login__hint">
        Demo credentials are pre-filled: <code>manager</code> /
        <code>sudu2026</code>
      </p>
    </div>
  </section>
</template>
