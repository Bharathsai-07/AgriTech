'use client'

import { useState, useEffect } from 'react'
import { Volume2, VolumeX, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

interface EnhancedTTSButtonProps {
  text: string
  language?: string
  variant?: 'default' | 'icon'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

// ResponsiveVoice language mapping
const voiceMap = {
  'en': 'US English Female',
  'hi': 'Hindi Female',
  'te': 'Telugu Female',
  'ta': 'Tamil Female',
  'bn': 'Bengali Female',
  'mr': 'Marathi Female',
  'pa': 'Punjabi Female'
}

// Web Speech API language mapping (fallback)
const webSpeechLangMap = {
  'en': 'en-US',
  'hi': 'hi-IN',
  'te': 'te-IN',
  'ta': 'ta-IN',
  'bn': 'bn-IN',
  'mr': 'mr-IN',
  'pa': 'pa-IN'
}

declare global {
  interface Window {
    responsiveVoice: {
      speak: (text: string, voice: string, options?: any) => void
      cancel: () => void
      isPlaying: () => boolean
      voiceSupport: () => boolean
    }
  }
}

export default function EnhancedTTSButton({ 
  text, 
  language = 'en', 
  variant = 'default',
  size = 'md',
  className = '' 
}: EnhancedTTSButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSupported, setIsSupported] = useState(false)

  useEffect(() => {
    // Check Web Speech API support
    const checkSupport = () => {
      setIsSupported('speechSynthesis' in window)
    }

    checkSupport()
  }, [])

  const handleSpeak = async () => {
    if (!text.trim()) return

    if (isPlaying) {
      stopSpeaking()
      return
    }

    setIsLoading(true)

    try {
      // Always use Web Speech API for better compatibility
      if ('speechSynthesis' in window) {
        // Cancel any ongoing speech
        speechSynthesis.cancel()
        
        const utterance = new SpeechSynthesisUtterance(text)
        
        // Set language with fallback
        const speechLang = webSpeechLangMap[language as keyof typeof webSpeechLangMap] || 'en-US'
        utterance.lang = speechLang
        
        // Set voice properties for better quality
        utterance.rate = 0.9
        utterance.pitch = 1.0
        utterance.volume = 1.0
        
        console.log(`Speaking in ${speechLang}: ${text.substring(0, 50)}...`)
        
        utterance.onstart = () => {
          setIsPlaying(true)
          setIsLoading(false)
          console.log('Speech started')
        }
        
        utterance.onend = () => {
          setIsPlaying(false)
          console.log('Speech ended')
        }
        
        utterance.onerror = (event) => {
          setIsPlaying(false)
          setIsLoading(false)
          console.error('Speech error:', event.error)
          toast.error(`Speech failed: ${event.error}`)
        }
        
        // Enhanced voice selection with better language support
        const selectVoiceAndSpeak = () => {
          const voices = speechSynthesis.getVoices()
          console.log(`Available voices: ${voices.length}`)
          
          // Try to find the best voice for the target language
          let selectedVoice = null
          
          // First, try exact language match
          selectedVoice = voices.find(voice => 
            voice.lang.toLowerCase() === speechLang.toLowerCase()
          )
          
          // If not found, try language code match
          if (!selectedVoice) {
            const langCode = speechLang.split('-')[0]
            selectedVoice = voices.find(voice => 
              voice.lang.toLowerCase().startsWith(langCode.toLowerCase())
            )
          }
          
          // For Indian languages, try to find Indian English as fallback
          if (!selectedVoice && speechLang !== 'en-US') {
            selectedVoice = voices.find(voice => 
              voice.lang.toLowerCase().includes('in') || 
              voice.name.toLowerCase().includes('indian')
            )
          }
          
          if (selectedVoice) {
            utterance.voice = selectedVoice
            console.log(`Using voice: ${selectedVoice.name} (${selectedVoice.lang})`)
          } else {
            console.log(`No specific voice found for ${speechLang}, using default`)
          }
          
          speechSynthesis.speak(utterance)
        }
        
        // Check if voices are loaded
        if (speechSynthesis.getVoices().length > 0) {
          selectVoiceAndSpeak()
        } else {
          // Wait for voices to load
          speechSynthesis.onvoiceschanged = selectVoiceAndSpeak
          // Fallback timeout
          setTimeout(selectVoiceAndSpeak, 1000)
        }
        
      } else {
        setIsLoading(false)
        toast.error('Text-to-speech not supported in this browser')
      }
    } catch (error) {
      setIsLoading(false)
      setIsPlaying(false)
      console.error('TTS error:', error)
      toast.error('Failed to play audio')
    }
  }

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel()
    }
    setIsPlaying(false)
  }

  if (!isSupported) {
    return null
  }

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  }

  const buttonSizeClasses = {
    sm: 'p-1',
    md: 'p-2',
    lg: 'p-3'
  }

  if (variant === 'icon') {
    return (
      <button
        onClick={handleSpeak}
        disabled={isLoading}
        className={`${buttonSizeClasses[size]} rounded-full transition-colors hover:bg-gray-100 ${className}`}
        title={isPlaying ? 'Stop speaking' : 'Read aloud'}
      >
        {isLoading ? (
          <Loader2 className={`${sizeClasses[size]} animate-spin text-gray-400`} />
        ) : isPlaying ? (
          <VolumeX className={`${sizeClasses[size]} text-red-500`} />
        ) : (
          <Volume2 className={`${sizeClasses[size]} text-gray-500`} />
        )}
      </button>
    )
  }

  return (
    <button
      onClick={handleSpeak}
      disabled={isLoading}
      className={`inline-flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${className}`}
    >
      {isLoading ? (
        <Loader2 className={`${sizeClasses[size]} animate-spin`} />
      ) : isPlaying ? (
        <VolumeX className={sizeClasses[size]} />
      ) : (
        <Volume2 className={sizeClasses[size]} />
      )}
      <span>{isPlaying ? 'Stop' : 'Listen'}</span>
    </button>
  )
}