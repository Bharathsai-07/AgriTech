'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import i18n from '../lib/i18n'

interface User {
  _id: string
  name: string
  email: string
  region: string
  language: string
  phone?: string
  profilePicture?: string
  notifications: {
    email: boolean
    sms: boolean
    push: boolean
    weather: boolean
    schemes: boolean
    diseases: boolean
  }
  createdAt: string
  updatedAt: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  register: (userData: any) => Promise<void>
  logout: () => void
  updateProfile: (updates: Partial<User>) => Promise<void>
  loading: boolean
  error: string | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load token from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('auth_token')
    if (savedToken) {
      setToken(savedToken)
      fetchUserProfile(savedToken)
    } else {
      setLoading(false)
    }
  }, [])

  const fetchUserProfile = async (authToken: string) => {
    try {
      setLoading(true)
      const response = await fetch('/api/user/profile', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setUser(data.user)
        setError(null)
        
        // Sync user language with i18n
        if (data.user.language && data.user.language !== i18n.language) {
          await i18n.changeLanguage(data.user.language)
        }
      } else if (response.status === 401) {
        // Token is invalid or expired - clear silently
        localStorage.removeItem('auth_token')
        setToken(null)
        setUser(null)
        setError(null) // Don't show error for expired tokens on page load
      } else {
        // Only show error for non-auth issues
        console.error('Profile fetch error:', response.status, response.statusText)
        setError(null) // Don't show errors on initial load
      }
    } catch (err) {
      console.error('Failed to fetch user profile:', err)
      // Clear invalid token on network errors but don't show error on initial load
      localStorage.removeItem('auth_token')
      setToken(null)
      setUser(null)
      setError(null) // Don't show network errors on initial load
    } finally {
      setLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (response.ok) {
        setToken(data.token)
        setUser(data.user)
        localStorage.setItem('auth_token', data.token)
        
        // Sync user language with i18n
        if (data.user.language && data.user.language !== i18n.language) {
          await i18n.changeLanguage(data.user.language)
        }
      } else {
        const errorMessage = data.error || 'Login failed'
        setError(errorMessage)
        throw new Error(errorMessage)
      }
    } catch (err: any) {
      if (err instanceof TypeError && err.message.includes('fetch')) {
        const networkError = 'Network error. Please check your connection and try again.'
        setError(networkError)
        throw new Error(networkError)
      } else {
        setError(err.message)
        throw err
      }
    } finally {
      setLoading(false)
    }
  }

  const register = async (userData: any) => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
      })

      const data = await response.json()

      if (response.ok) {
        setToken(data.token)
        setUser(data.user)
        localStorage.setItem('auth_token', data.token)
        
        // Sync user language with i18n
        if (data.user.language && data.user.language !== i18n.language) {
          await i18n.changeLanguage(data.user.language)
        }
      } else {
        const errorMessage = data.error || 'Registration failed'
        if (data.details && Array.isArray(data.details)) {
          throw new Error(data.details.join(', '))
        }
        setError(errorMessage)
        throw new Error(errorMessage)
      }
    } catch (err: any) {
      if (err instanceof TypeError && err.message.includes('fetch')) {
        const networkError = 'Network error. Please check your connection and try again.'
        setError(networkError)
        throw new Error(networkError)
      } else {
        setError(err.message)
        throw err
      }
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('auth_token')
    setError(null)
    
    // Reset language to default on logout
    i18n.changeLanguage('en')
  }

  const updateProfile = async (updates: Partial<User>) => {
    if (!token) throw new Error('Not authenticated')

    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      })

      const data = await response.json()

      if (response.ok) {
        setUser(data.user)
        
        // Sync language change with i18n if language was updated
        if (updates.language && updates.language !== i18n.language) {
          await i18n.changeLanguage(updates.language)
        }
      } else if (response.status === 401) {
        // Token expired or invalid
        localStorage.removeItem('auth_token')
        setToken(null)
        setUser(null)
        const errorMessage = 'Your session has expired. Please log in again.'
        setError(errorMessage)
        throw new Error(errorMessage)
      } else {
        const errorMessage = data.error || 'Profile update failed'
        if (data.details && Array.isArray(data.details)) {
          throw new Error(data.details.join(', '))
        }
        setError(errorMessage)
        throw new Error(errorMessage)
      }
    } catch (err: any) {
      if (err instanceof TypeError && err.message.includes('fetch')) {
        const networkError = 'Network error. Please check your connection and try again.'
        setError(networkError)
        throw new Error(networkError)
      } else {
        setError(err.message)
        throw err
      }
    } finally {
      setLoading(false)
    }
  }

  const value = {
    user,
    token,
    login,
    register,
    logout,
    updateProfile,
    loading,
    error
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}