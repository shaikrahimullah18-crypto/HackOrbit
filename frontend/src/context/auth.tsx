import { createContext, useContext, useState, type ReactNode } from 'react'
import { api } from '../services/api'
import { read, write } from '../services/store'
import type { User } from '../types'

interface Auth {
  user: User | null
  login: (email: string, password: string) => Promise<User>
  register: (name: string, email: string, password: string) => Promise<User>
  logout: () => void
}

const AuthContext = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => read<User | null>('session', null))
  const start = (next: User) => {
    setUser(write('session', next))
    return next
  }
  const value: Auth = {
    user,
    login: async (email, password) => start(await api.login(email, password)),
    register: async (name, email, password) => start(await api.register(name, email, password)),
    logout: () => {
      write('session', null)
      setUser(null)
    },
  }
  return <AuthContext value={value}>{children}</AuthContext>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
