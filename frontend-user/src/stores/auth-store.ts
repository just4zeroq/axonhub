import { create } from 'zustand'
import { api } from '@/lib/api-client'

interface User {
  id: number
  email: string
  nickname: string
  avatar: string
  token_balance: number
}

interface AuthStore {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, nickname?: string) => Promise<void>
  logout: () => void
  loadUser: () => Promise<void>
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: localStorage.getItem('auth_token'),
  isAuthenticated: !!localStorage.getItem('auth_token'),

  login: async (email, password) => {
    const res = await api.auth.login({ email, password })
    localStorage.setItem('auth_token', res.token)
    set({ token: res.token, user: res.user, isAuthenticated: true })
  },

  register: async (email, password, nickname) => {
    await api.auth.register({ email, password, nickname })
  },

  logout: () => {
    localStorage.removeItem('auth_token')
    set({ token: null, user: null, isAuthenticated: false })
  },

  loadUser: async () => {
    try {
      const u = await api.auth.me()
      set({ user: u as any })
    } catch {
      localStorage.removeItem('auth_token')
      set({ token: null, user: null, isAuthenticated: false })
    }
  },
}))
