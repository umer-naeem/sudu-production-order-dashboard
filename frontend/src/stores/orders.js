import { defineStore } from 'pinia'
import { apiRequest } from '../api/client'

const STATUS_CYCLE = {
  Pending: 'In Progress',
  'In Progress': 'Completed',
  Completed: 'Pending',
}

export const useOrdersStore = defineStore('orders', {
  state: () => ({
    orders: [],
    loading: false,
    error: null,
    statusFilter: '',
  }),

  getters: {
    orderCount: (state) => state.orders.length,
  },

  actions: {
    async fetchOrders({ silent = false } = {}) {
      if (!silent) this.loading = true
      this.error = null
      try {
        const query = this.statusFilter
          ? `?status=${encodeURIComponent(this.statusFilter)}`
          : ''
        const { data } = await apiRequest(`/orders${query}`)
        this.orders = data
      } catch (err) {
        this.error = err.message
        throw err
      } finally {
        if (!silent) this.loading = false
      }
    },

    async createOrder(payload) {
      this.error = null
      const { data } = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      await this.fetchOrders({ silent: true })
      return data
    },

    async updateStatus(id, status) {
      this.error = null
      const { data } = await apiRequest(`/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      // Keep the table mounted — silent refresh avoids the loading flicker/jump
      await this.fetchOrders({ silent: true })
      return data
    },

    async advanceStatus(order) {
      const next = STATUS_CYCLE[order.status] || 'Pending'
      return this.updateStatus(order.id, next)
    },

    setStatusFilter(status) {
      this.statusFilter = status
    },
  },
})
