'use client'

import { useState } from 'react'
import { Volume2, VolumeX, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

interface SimpleTTSButtonProps {
  text: string
  language?: string
  variant?: 'default' | 'icon'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export default function SimpleTTSButton({ 
  text, 
  language = 'en', 
  variant = 'default',
  size = 'md',
  className = '' 
}: SimpleTTSButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSpeak = () => {
    if (!text.trim()) return

    if (isPlaying) {
      // Stop current speech
      if ('speechSynthesis' in window) {
        speechSynthesis.cancel()
      }
      setIsPlaying(false)
      return
    }

    if (!('speechSynthesis' in window)) {
      toast.error('Text-to-speech not supported in this browser')
      return
    }

    setIsLoading(true)

    try {
      // Cancel any ongoing speech
      speechSynthesis.cancel()

      // Wait a bit for cancel to complete
      setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(text)
        
        // More comprehensive language mapping with fallbacks
        const getLanguageCode = (lang: string) => {
          const primaryMap: { [key: string]: string[] } = {
            'en': ['en-US', 'en-GB', 'en'],
            'hi': ['hi-IN', 'hi'],
            'te': ['te-IN', 'te', 'hi-IN'], // Fallback to Hindi if Telugu not available
            'ta': ['ta-IN', 'ta', 'hi-IN'], // Fallback to Hindi if Tamil not available
            'bn': ['bn-IN', 'bn-BD', 'bn', 'hi-IN'],
            'mr': ['mr-IN', 'mr', 'hi-IN'],
            'pa': ['pa-IN', 'pa', 'hi-IN']
          }
          return primaryMap[lang] || ['en-US']
        }

        const possibleLangs = getLanguageCode(language)
        let selectedLang = possibleLangs[0]
        
        // Set speech properties for better quality
        utterance.rate = 0.7  // Slower for better clarity
        utterance.pitch = 1.0
        utterance.volume = 1.0

        console.log(`🔊 Attempting to speak in ${language}: "${text.substring(0, 30)}..."`)

        utterance.onstart = () => {
          setIsPlaying(true)
          setIsLoading(false)
          console.log(`✅ Speech started in ${utterance.lang}`)
        }

        utterance.onend = () => {
          setIsPlaying(false)
          console.log('✅ Speech completed')
        }

        utterance.onerror = (event) => {
          setIsPlaying(false)
          setIsLoading(false)
          console.error('❌ Speech error:', event.error)
          
          // Try with English as final fallback
          if (utterance.lang !== 'en-US') {
            console.log('🔄 Retrying with English fallback...')
            setTimeout(() => {
              const fallbackUtterance = new SpeechSynthesisUtterance(text)
              fallbackUtterance.lang = 'en-US'
              fallbackUtterance.rate = 0.7
              fallbackUtterance.onstart = () => {
                setIsPlaying(true)
                console.log('🔊 Speaking in English fallback')
              }
              fallbackUtterance.onend = () => {
                setIsPlaying(false)
                console.log('✅ English fallback completed')
              }
              fallbackUtterance.onerror = () => {
                setIsPlaying(false)
                toast.error('Speech synthesis failed completely')
              }
              speechSynthesis.speak(fallbackUtterance)
            }, 100)
          } else {
            toast.error(`Speech failed: ${event.error}`)
          }
        }

        // Function to find and set the best voice
        const setBestVoice = () => {
          const voices = speechSynthesis.getVoices()
          console.log(`🎤 Total voices available: ${voices.length}`)
          
          if (voices.length === 0) {
            console.log('⚠️ No voices loaded, using default')
            utterance.lang = selectedLang
            return
          }

          // Log all available voices for debugging
          console.log('Available voices:', voices.map(v => `${v.name} (${v.lang})`).join(', '))

          let bestVoice = null

          // Try each possible language code
          for (const langCode of possibleLangs) {
            bestVoice = voices.find(voice => 
              voice.lang.toLowerCase() === langCode.toLowerCase() ||
              voice.lang.toLowerCase().startsWith(langCode.toLowerCase().split('-')[0])
            )
            
            if (bestVoice) {
              selectedLang = langCode
              break
            }
          }

          if (bestVoice) {
            utterance.voice = bestVoice
            utterance.lang = bestVoice.lang
            console.log(`🎯 Selected voice: ${bestVoice.name} (${bestVoice.lang})`)
          } else {
            // Use default voice with target language
            utterance.lang = selectedLang
            console.log(`⚠️ No specific voice found, using default with lang: ${selectedLang}`)
          }
        }

        // Set voice and speak
        setBestVoice()
        
        console.log(`🗣️ Final speech config: lang=${utterance.lang}, voice=${utterance.voice?.name || 'default'}`)
        speechSynthesis.speak(utterance)
        
      }, 100) // Small delay to ensure cancel completed

    } catch (error) {
      setIsLoading(false)
      setIsPlaying(false)
      console.error('TTS setup error:', error)
      toast.error('Failed to initialize speech')
    }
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