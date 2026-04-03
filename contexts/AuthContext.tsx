'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'

type Notifications = {
  email: boolean
  sms: boolean
  push: boolean
  weather: boolean
  schemes: boolean
  diseases: boolean
}

export type AuthUser = {
  _id: string
  clerkId: string
  name: string
  email: string
  phone: string
  region: string
  language: string
  profilePicture: string | null
  notifications: Notifications
  isActive: boolean
  lastLogin: string
}

type UpdateProfileInput = Partial<
  Pick<AuthUser, 'name' | 'email' | 'phone' | 'region' | 'language' | 'profilePicture'>
> & {
  notifications?: Partial<Notifications>
}

type AuthContextValue = {
  user: AuthUser | null
  token: string | null
  loading: boolean
  error: string | null
  updateProfile: (updates: UpdateProfileInput) => Promise<void>
  logout: () => void
}

const STORAGE_KEY = 'agri-ai-demo-auth'

const defaultUser: AuthUser = {
  _id: 'demo-user',
  clerkId: 'demo-clerk-id',
  name: 'Demo Farmer',
  email: 'farmer@demo.local',
  phone: '',
  region: 'Punjab',
  language: 'en',
  profilePicture: null,
  notifications: {
    email: true,
    sms: false,
    push: true,
    weather: true,
    schemes: true,
    diseases: true,
  },
  isActive: true,
  lastLogin: new Date().toISOString(),
}

const defaultToken = 'demo-token'

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function getDemoSession() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const storedSession = window.localStorage.getItem(STORAGE_KEY)
    if (!storedSession) {
      return null
    }

    return JSON.parse(storedSession) as { user?: AuthUser; token?: string }
  } catch {
    return null
  }
}

function saveDemoSession(user: AuthUser, token: string) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ user, token })
  )
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(defaultUser)
  const [token, setToken] = useState<string | null>(defaultToken)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const session = getDemoSession()
    if (session?.user) {
      setUser(session.user)
      setToken(session.token || defaultToken)
    } else {
      saveDemoSession(defaultUser, defaultToken)
    }
  }, [])

  const updateProfile = async (updates: UpdateProfileInput) => {
    setError(null)

    setUser((currentUser) => {
      const nextUser = currentUser
        ? {
            ...currentUser,
            ...updates,
            notifications: updates.notifications
              ? { ...currentUser.notifications, ...updates.notifications }
              : currentUser.notifications,
          }
        : currentUser

      if (nextUser) {
        saveDemoSession(nextUser, token || defaultToken)
      }

      return nextUser
    })
  }

  const logout = () => {
    setError(null)
    setUser(defaultUser)
    setToken(defaultToken)
    saveDemoSession(defaultUser, defaultToken)
  }

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      error,
      updateProfile,
      logout,
    }),
    [user, token, loading, error]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}