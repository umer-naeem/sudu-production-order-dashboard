import { defineStore } from 'pinia'
import { apiRequest } from '../api/client'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('sudu_token') || null,
    user: JSON.parse(localStorage.getItem('sudu_user') || 'null'),
    loading: false,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.token),
  },

  actions: {
    async login(username, password) {
      this.loading = true
      this.error = null
      try {
        const { data } = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username, password }),
        })
        this.token = data.token
        this.user = data.user
        localStorage.setItem('sudu_token', data.token)
        localStorage.setItem('sudu_user', JSON.stringify(data.user))
      } catch (err) {
        this.error = err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    logout() {
      this.token = null
      this.user = null
      localStorage.removeItem('sudu_token')
      localStorage.removeItem('sudu_user')
    },
  },
})
