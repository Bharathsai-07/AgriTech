import { useState, useCallback, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'

export function useTTS() {
  const { i18n } = useTranslation()
  const [isLoading, setIsLoading] = useState(false)
  const [isAvailable, setIsAvailable] = useState(null)
  const [voices, setVoices] = useState([])
  const audioRef = useRef(null)

  // Check if TTS service is available
  const checkAvailability = useCallback(async () => {
    try {
      const response = await fetch('/api/tts/voices')
      const data = await response.json()
      
      // Set available to true if we get a successful response
      setIsAvailable(response.ok && data.success)
      setVoices(data.voices || [])
      
      return response.ok && data.success
    } catch (error) {
      console.error('TTS availability check failed:', error)
      setIsAvailable(false)
      return false
    }
  }, [])

  // Speak text using server-side TTS
  const speak = useCallback(async (text, options = {}) => {
    if (!text || text.trim().length === 0) {
      toast.error('No text to speak')
      return false
    }

    setIsLoading(true)
    
    try {
      const {
        language = i18n.language || 'en',
        speed = 120,
        pitch = 50,
        volume = 100,
        showToast = true
      } = options

      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text.trim(),
          language,
          speed,
          pitch,
          volume
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'TTS request failed')
      }

      if (showToast) {
        toast.success(`Speaking in ${data.voice}`)
      }

      return true
    } catch (error) {
      console.error('TTS speak error:', error)
      
      if (error.message.includes('not available')) {
        toast.error('Text-to-Speech is not available on this server')
      } else {
        toast.error('Failed to speak text')
      }
      
      return false
    } finally {
      setIsLoading(false)
    }
  }, [i18n.language])

  // Get audio stream and play it
  const speakWithAudio = useCallback(async (text, options = {}) => {
    if (!text || text.trim().length === 0) {
      toast.error('No text to speak')
      return false
    }

    setIsLoading(true)
    
    try {
      const {
        language = i18n.language || 'en',
        speed = 120,
        pitch = 50,
        volume = 100,
        showToast = true
      } = options

      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text.trim(),
          language,
          speed,
          pitch,
          volume
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Audio generation failed')
      }

      // Check if audio URL is available
      if (!data.audioUrl) {
        // TTS service is not fully implemented, show a message
        if (showToast) {
          toast.success('TTS service is in development - text read silently')
        }
        return true
      }

      // Get audio blob and play it (when audioUrl is available)
      const audioResponse = await fetch(data.audioUrl)
      const audioBlob = await audioResponse.blob()
      const audioUrl = URL.createObjectURL(audioBlob)
      
      // Stop any currently playing audio
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }

      // Create and play new audio
      const audio = new Audio(audioUrl)
      audioRef.current = audio
      
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl)
        audioRef.current = null
      }
      
      audio.onerror = () => {
        URL.revokeObjectURL(audioUrl)
        audioRef.current = null
        toast.error('Failed to play audio')
      }

      await audio.play()

      if (showToast) {
        toast.success(`Playing audio in ${language}`)
      }

      return true
    } catch (error) {
      console.error('TTS audio error:', error)
      
      if (error.message.includes('not available')) {
        toast.error('Text-to-Speech is not available on this server')
      } else {
        toast.error('Failed to generate audio')
      }
      
      return false
    } finally {
      setIsLoading(false)
    }
  }, [i18n.language])

  // Speak farming alerts
  const speakAlert = useCallback(async (alertType, language = null) => {
    setIsLoading(true)
    
    try {
      const lang = language || i18n.language || 'en'
      const response = await fetch(`/api/tts/speak?alert=${alertType}&language=${lang}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Alert TTS failed')
      }

      toast.success(`${alertType} alert spoken in ${lang}`)
      return true
    } catch (error) {
      console.error('TTS alert error:', error)
      toast.error('Failed to speak alert')
      return false
    } finally {
      setIsLoading(false)
    }
  }, [i18n.language])

  // Stop any currently playing audio
  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
  }, [])

  // Predefined farming phrases
  const farmingPhrases = {
    irrigation: 'Your crops need irrigation',
    disease: 'Disease detected in your crops',
    weather: 'Weather alert for your region',
    harvest: 'Time to harvest your crops',
    sowing: 'Sowing season has started',
    fertilizer: 'Apply fertilizer to your crops',
    pest: 'Pest control needed',
    scheme: 'New government scheme available'
  }

  return {
    speak,
    speakWithAudio,
    speakAlert,
    stop,
    checkAvailability,
    isLoading,
    isAvailable,
    voices,
    farmingPhrases
  }
}