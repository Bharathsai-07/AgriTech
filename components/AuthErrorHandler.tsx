'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

interface AuthErrorHandlerProps {
  children: React.ReactNode
}

export default function AuthErrorHandler({ children }: AuthErrorHandlerProps) {
  const { error, user, token, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // Handle authentication errors - only show for explicit user actions
    if (error && !loading) {
      // Check if it's a token expiration or invalid token error
      if (error.includes('token') || error.includes('Unauthorized') || error.includes('Invalid token') || error.includes('expired')) {
        toast.error('Your session has expired. Please log in again.')
        router.push('/login')
      } else if (error.includes('Network') || error.includes('fetch')) {
        // Only show network errors if user is trying to perform an action
        toast.error('Network error. Please check your connection and try again.')
      } else if (error.includes('login') || error.includes('register')) {
        // Only show login/register specific errors
        toast.error(error)
      }
    }
  }, [error, router, loading])

  // Auto-redirect to login if not authenticated and not loading
  useEffect(() => {
    if (!loading && !user && !token) {
      const currentPath = window.location.pathname
      // Don't redirect if already on public pages
      if (!['/login', '/register', '/'].includes(currentPath)) {
        router.push('/login')
      }
    }
  }, [loading, user, token, router])

  return <>{children}</>
}