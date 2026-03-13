import { create } from 'zustand'
import { authAPI } from '../services/api'

// Safe parser — never crashes even if localStorage has "undefined" or corrupt data
function safeParse(key) {
  try {
    const val = localStorage.getItem(key)
    if (!val || val === 'undefined' || val === 'null') return null
    return JSON.parse(val)
  } catch {
    localStorage.removeItem(key)
    return null
  }
}

const useAuthStore = create((set, get) => ({
  user: safeParse('user'),
  token: localStorage.getItem('token') || null,
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const { data } = await authAPI.login({ email, password })
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      set({ user: data.user, token: data.token, loading: false })
      return { success: true }
    } catch (err) {
      const error = err.response?.data?.message || 'Login failed'
      set({ error, loading: false })
      return { success: false, error }
    }
  },

  signup: async (name, email, password, role = 'student') => {
    set({ loading: true, error: null })
    try {
      const { data } = await authAPI.signup({ name, email, password, role })
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      set({ user: data.user, token: data.token, loading: false })
      return { success: true }
    } catch (err) {
      const error = err.response?.data?.message || 'Signup failed'
      set({ error, loading: false })
      return { success: false, error }
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    set({ user: null, token: null })
  },

  refreshUser: async () => {
    try {
      const { data } = await authAPI.me()
      localStorage.setItem('user', JSON.stringify(data))
      set({ user: data })
    } catch {}
  },

  isLoggedIn: () => !!get().token,
  isInstructor: () => ['instructor', 'admin'].includes(get().user?.role),
  isAdmin: () => get().user?.role === 'admin',
}))

export default useAuthStore