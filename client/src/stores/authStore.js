import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { authAPI } from '../services/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || null)
  const user = ref(null)
  const loading = ref(false)

  const isLoggedIn = computed(() => !!token.value)

  async function loadUser() {
    if (!token.value) return
    try {
      loading.value = true
      const res = await authAPI.getMe()
      user.value = res.data.user
    } catch {
      token.value = null
      localStorage.removeItem('token')
    } finally {
      loading.value = false
    }
  }

  async function login(email, password) {
    const res = await authAPI.login({ email, password })
    token.value = res.data.token
    localStorage.setItem('token', res.data.token)
    user.value = res.data.user
    return res.data
  }

  async function register(username, email, password) {
    const res = await authAPI.register({ username, email, password })
    token.value = res.data.token
    localStorage.setItem('token', res.data.token)
    user.value = res.data.user
    return res.data
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
  }

  return { token, user, loading, isLoggedIn, loadUser, login, register, logout }
})
