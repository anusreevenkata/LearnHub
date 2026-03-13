import { create } from 'zustand'

let toastId = 0

const useUIStore = create((set, get) => ({
  toasts: [],
  theme: localStorage.getItem('theme') || 'dark',
  notifCount: 0,

  addToast: (title, message, type = 'info') => {
    const id = ++toastId
    set(s => ({ toasts: [...s.toasts, { id, title, message, type }] }))
    setTimeout(() => get().removeToast(id), 4000)
    return id
  },

  removeToast: id => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),

  toast: {
    success: (title, msg) => get().addToast(title, msg, 'success'),
    error: (title, msg) => get().addToast(title, msg, 'error'),
    info: (title, msg) => get().addToast(title, msg, 'info'),
  },

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem('theme', next)
    document.documentElement.setAttribute('data-theme', next)
    set({ theme: next })
  },

  setNotifCount: n => set({ notifCount: n }),

  initTheme: () => {
    const theme = get().theme
    document.documentElement.setAttribute('data-theme', theme)
  },
}))

export default useUIStore
