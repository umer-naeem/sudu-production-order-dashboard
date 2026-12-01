<script setup>
import { ref } from 'vue'
import { useOrdersStore } from '../stores/orders'

const orders = useOrdersStore()
const updatingId = ref(null)
const actionError = ref('')

const filters = [
  { value: '', label: 'All' },
  { value: 'Pending', label: 'Pending' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Completed', label: 'Completed' },
]

async function onFilterChange(status) {
  orders.setStatusFilter(status)
  try {
    await orders.fetchOrders({ silent: true })
  } catch (err) {
    actionError.value = err.message
  }
}

async function onAdvance(order) {
  actionError.value = ''
  updatingId.value = order.id
  try {
    await orders.advanceStatus(order)
  } catch (err) {
    actionError.value = err.message
  } finally {
    updatingId.value = null
  }
}

function statusClass(status) {
  return {
    Pending: 'status--pending',
    'In Progress': 'status--progress',
    Completed: 'status--done',
  }[status] || ''
}

function nextLabel(status) {
  // Keep labels similar length to avoid Action-column width jerk
  return {
    Pending: 'Start',
    'In Progress': 'Finish',
    Completed: 'Reset',
  }[status] || 'Update'
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function shortId(id) {
  return id.slice(0, 8)
}
</script>

<template>
  <section class="panel" aria-labelledby="orders-heading">
    <div class="panel__header">
      <div>
        <h2 id="orders-heading">Production orders</h2>
        <p class="panel__lede">
          Sorted by AI priority score (higher quantity and nearer due dates rank first).
        </p>
      </div>

      <div
        class="filters"
        role="group"
        aria-label="Filter orders by status"
      >
        <button
          v-for="filter in filters"
          :key="filter.value || 'all'"
          type="button"
          class="filter-btn"
          :class="{ 'filter-btn--active': orders.statusFilter === filter.value }"
          :aria-pressed="orders.statusFilter === filter.value"
          @click="onFilterChange(filter.value)"
        >
          {{ filter.label }}
        </button>
      </div>
    </div>

    <p v-if="actionError" class="form-error" role="alert">{{ actionError }}</p>
    <p v-if="orders.loading && !orders.orders.length" class="muted" role="status">
      Loading orders…
    </p>

    <div
      v-else-if="!orders.orders.length"
      class="empty"
      role="status"
    >
      No production orders yet. Create one above to get started.
    </div>

    <div v-else class="table-wrap">
      <table class="orders-table">
        <thead>
          <tr>
            <th scope="col">Order ID</th>
            <th scope="col">Product name</th>
            <th scope="col">Quantity</th>
            <th scope="col">Status</th>
            <th scope="col">Due date</th>
            <th scope="col">Priority</th>
            <th scope="col" class="col-action">
              <span class="sr-only">Actions</span>
              Action
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in orders.orders" :key="order.id">
            <td>
              <code :title="order.id">{{ shortId(order.id) }}</code>
            </td>
            <td>{{ order.productName }}</td>
            <td class="num">{{ order.quantity.toLocaleString() }}</td>
            <td>
              <span class="status" :class="statusClass(order.status)">
                {{ order.status }}
              </span>
            </td>
            <td>{{ formatDate(order.dueDate) }}</td>
            <td class="num priority">{{ order.priorityScore.toFixed(1) }}</td>
            <td class="col-action">
              <button
                type="button"
                class="btn btn--ghost btn--action"
                :disabled="updatingId === order.id"
                :aria-busy="updatingId === order.id"
                :aria-label="`${nextLabel(order.status)} order ${shortId(order.id)}`"
                @click="onAdvance(order)"
              >
                {{ nextLabel(order.status) }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
