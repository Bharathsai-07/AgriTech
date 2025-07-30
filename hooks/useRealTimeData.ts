'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'

// Hook for fetching crop calendar data
export function useCropCalendar() {
  const { token } = useAuth()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    const fetchData = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/crop-calendar', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (response.ok) {
          const result = await response.json()
          setData(result)
          setError(null)
        } else {
          throw new Error('Failed to fetch crop calendar')
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [token])

  return { data, loading, error, refetch: () => setLoading(true) }
}

// Hook for fetching disease detection history
export function useDiseaseDetections() {
  const { token } = useAuth()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    const fetchData = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/disease-detection', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (response.ok) {
          const result = await response.json()
          setData(result)
          setError(null)
        } else {
          throw new Error('Failed to fetch disease detections')
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [token])

  return { data, loading, error, refetch: () => setLoading(true) }
}

// Hook for fetching bookmarks
export function useBookmarks() {
  const { token } = useAuth()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    const fetchData = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/bookmarks', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (response.ok) {
          const result = await response.json()
          setData(result)
          setError(null)
        } else {
          throw new Error('Failed to fetch bookmarks')
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [token])

  return { data, loading, error, refetch: () => setLoading(true) }
}

// Hook for fetching chat history
export function useChatHistory(sessionId?: string) {
  const { token } = useAuth()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    const fetchData = async () => {
      try {
        setLoading(true)
        const url = sessionId 
          ? `/api/chatbot?sessionId=${sessionId}`
          : '/api/chatbot'
        
        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (response.ok) {
          const result = await response.json()
          setData(result)
          setError(null)
        } else {
          throw new Error('Failed to fetch chat history')
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [token, sessionId])

  return { data, loading, error, refetch: () => setLoading(true) }
}

// Hook for fetching news
export function useNews(filters?: { category?: string; region?: string; search?: string }) {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const params = new URLSearchParams()
        if (filters?.category) params.append('category', filters.category)
        if (filters?.region) params.append('region', filters.region)
        if (filters?.search) params.append('search', filters.search)

        const response = await fetch(`/api/news?${params.toString()}`)

        if (response.ok) {
          const result = await response.json()
          setData(result)
          setError(null)
        } else {
          throw new Error('Failed to fetch news')
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [filters?.category, filters?.region, filters?.search])

  return { data, loading, error, refetch: () => setLoading(true) }
}

// Hook for fetching schemes
export function useSchemes(filters?: { category?: string; type?: string; search?: string }) {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const params = new URLSearchParams()
        if (filters?.category) params.append('category', filters.category)
        if (filters?.type) params.append('type', filters.type)
        if (filters?.search) params.append('search', filters.search)

        const response = await fetch(`/api/schemes?${params.toString()}`)

        if (response.ok) {
          const result = await response.json()
          setData(result)
          setError(null)
        } else {
          throw new Error('Failed to fetch schemes')
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [filters?.category, filters?.type, filters?.search])

  return { data, loading, error, refetch: () => setLoading(true) }
}