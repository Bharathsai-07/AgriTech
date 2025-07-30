import { useState, useCallback, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'

export function useTranslate() {
  const { i18n } = useTranslation()
  const [isLoading, setIsLoading] = useState(false)
  const [isAvailable, setIsAvailable] = useState(null)
  const [supportedLanguages, setSupportedLanguages] = useState([])
  const cacheRef = useRef(new Map())

  // Check if translation service is available
  const checkAvailability = useCallback(async () => {
    try {
      const response = await fetch('/api/translate?action=languages')
      const data = await response.json()
      
      setIsAvailable(data.success)
      setSupportedLanguages(data.languages || [])
      
      return data.success
    } catch (error) {
      console.error('Translation availability check failed:', error)
      setIsAvailable(false)
      return false
    }
  }, [])

  // Translate single text
  const translate = useCallback(async (text, options = {}) => {
    if (!text || text.trim().length === 0) {
      return text
    }

    const {
      fromLang = 'en',
      toLang = i18n.language || 'hi',
      showToast = false,
      useCache = true
    } = options

    if (fromLang === toLang) {
      return text
    }

    // Check cache first
    const cacheKey = `${fromLang}-${toLang}-${text.substring(0, 100)}`
    if (useCache && cacheRef.current.has(cacheKey)) {
      return cacheRef.current.get(cacheKey)
    }

    setIsLoading(true)
    
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text.trim(),
          fromLang,
          toLang
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Translation failed')
      }

      // Cache the result
      if (useCache) {
        cacheRef.current.set(cacheKey, data.translated)
        
        // Limit cache size
        if (cacheRef.current.size > 500) {
          const firstKey = cacheRef.current.keys().next().value
          cacheRef.current.delete(firstKey)
        }
      }

      if (showToast) {
        toast.success(`Translated to ${toLang}`)
      }

      return data.translated
    } catch (error) {
      console.error('Translation error:', error)
      
      if (error.message.includes('rate limit')) {
        toast.error('Translation limit reached. Please try again later.')
      } else if (error.message.includes('not available')) {
        toast.error('Translation service is temporarily unavailable')
      } else if (showToast) {
        toast.error('Translation failed')
      }
      
      // Return original text on error
      return text
    } finally {
      setIsLoading(false)
    }
  }, [i18n.language])

  // Translate multiple texts
  const translateBatch = useCallback(async (texts, options = {}) => {
    if (!Array.isArray(texts) || texts.length === 0) {
      return []
    }

    const {
      fromLang = 'en',
      toLang = i18n.language || 'hi',
      showToast = false
    } = options

    setIsLoading(true)
    
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: texts,
          fromLang,
          toLang,
          batch: true
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Batch translation failed')
      }

      if (showToast) {
        toast.success(`Translated ${data.successCount}/${data.totalTexts} texts`)
      }

      return data.results
    } catch (error) {
      console.error('Batch translation error:', error)
      
      if (showToast) {
        toast.error('Batch translation failed')
      }
      
      // Return original texts with error flag
      return texts.map((text, index) => ({
        original: text,
        translated: text,
        success: false,
        error: error.message,
        index
      }))
    } finally {
      setIsLoading(false)
    }
  }, [i18n.language])

  // Translate farming-specific terms
  const translateFarmingTerm = useCallback(async (term, toLang = null) => {
    const targetLang = toLang || i18n.language || 'hi'
    
    try {
      // First try to get predefined farming terms
      const response = await fetch(`/api/translate?action=farming-terms&lang=${targetLang}`)
      const data = await response.json()
      
      if (data.success && data.terms[term.toLowerCase()]) {
        return data.terms[term.toLowerCase()]
      }
      
      // Fall back to regular translation
      return await translate(term, { toLang: targetLang })
    } catch (error) {
      console.error('Farming term translation error:', error)
      return term
    }
  }, [i18n.language, translate])

  // Get translation statistics
  const getStats = useCallback(async () => {
    try {
      const response = await fetch('/api/translate?action=stats')
      const data = await response.json()
      
      return data.success ? data.stats : null
    } catch (error) {
      console.error('Failed to get translation stats:', error)
      return null
    }
  }, [])

  // Clear local cache
  const clearCache = useCallback(() => {
    cacheRef.current.clear()
    toast.success('Translation cache cleared')
  }, [])

  // Predefined farming phrases for quick translation
  const farmingPhrases = {
    alerts: {
      irrigation: 'Your crops need irrigation',
      disease: 'Disease detected in your crops',
      weather: 'Weather alert for your region',
      harvest: 'Time to harvest your crops',
      fertilizer: 'Apply fertilizer to your crops',
      pest: 'Pest control needed'
    },
    terms: {
      crop: 'Crop',
      farmer: 'Farmer',
      agriculture: 'Agriculture',
      irrigation: 'Irrigation',
      fertilizer: 'Fertilizer',
      pesticide: 'Pesticide',
      harvest: 'Harvest',
      sowing: 'Sowing',
      disease: 'Disease',
      weather: 'Weather'
    },
    schemes: {
      subsidy: 'Government Subsidy',
      loan: 'Agricultural Loan',
      insurance: 'Crop Insurance',
      training: 'Farmer Training',
      equipment: 'Farm Equipment'
    }
  }

  return {
    translate,
    translateBatch,
    translateFarmingTerm,
    checkAvailability,
    getStats,
    clearCache,
    isLoading,
    isAvailable,
    supportedLanguages,
    farmingPhrases,
    cacheSize: cacheRef.current.size
  }
}