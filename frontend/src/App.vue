<script setup>
import { onMounted, watch } from 'vue'
import { useAuthStore } from './stores/auth'
import { useOrdersStore } from './stores/orders'
import LoginForm from './components/LoginForm.vue'
import OrderForm from './components/OrderForm.vue'
import OrderTable from './components/OrderTable.vue'

const auth = useAuthStore()
const orders = useOrdersStore()

async function loadOrders() {
  if (!auth.isAuthenticated) return
  try {
    await orders.fetchOrders()
  } catch (err) {
    if (err.status === 401) {
      auth.logout()
    }
  }
}

onMounted(loadOrders)
watch(() => auth.isAuthenticated, (ok) => {
  if (ok) loadOrders()
})

function logout() {
  auth.logout()
  orders.$reset()
}
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="topbar__brand">
        <span class="brand-mark" aria-hidden="true">S</span>
        <div>
          <p class="brand">SuDu AI</p>
          <p class="brand-sub">ERP · Production Orders</p>
        </div>
      </div>

      <div v-if="auth.isAuthenticated" class="topbar__meta">
        <div class="user-menu" aria-label="Signed in user">
          <span class="user-menu__avatar" aria-hidden="true">
            {{ (auth.user?.username || 'U').charAt(0).toUpperCase() }}
          </span>
          <div class="user-menu__copy">
            <span class="user-menu__name">{{ auth.user?.username }}</span>
            <span class="user-menu__role">Production manager</span>
          </div>
        </div>
        <button type="button" class="btn btn--text" @click="logout">
          Sign out
        </button>
      </div>
    </header>

    <main>
      <LoginForm v-if="!auth.isAuthenticated" />

      <template v-else>
        <section class="hero" aria-labelledby="dashboard-title">
          <h1 id="dashboard-title">Production Order Dashboard</h1>
          <p>
            Track, create, and advance manufacturing orders. Priority scores
            surface the work that needs attention first.
          </p>
        </section>

        <div class="dashboard">
          <OrderForm />
          <OrderTable />
        </div>
      </template>
    </main>

    <footer class="footer">
      <p>SuDu AI · Production Order module prototype</p>
    </footer>
  </div>
</template>
