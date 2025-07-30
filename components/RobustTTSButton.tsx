'use client'

import { useState, useEffect } from 'react'
import { Volume2, VolumeX, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

interface RobustTTSButtonProps {
  text: string
  language?: string
  variant?: 'default' | 'icon'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export default function RobustTTSButton({ 
  text, 
  language = 'en', 
  variant = 'default',
  size = 'md',
  className = '' 
}: RobustTTSButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSupported, setIsSupported] = useState(false)

  useEffect(() => {
    setIsSupported('speechSynthesis' in window)
  }, [])

  const handleSpeak = async () => {
    if (!text.trim()) return

    if (isPlaying) {
      // Stop current speech
      if ('speechSynthesis' in window) {
        speechSynthesis.cancel()
      }
      setIsPlaying(false)
      return
    }

    if (!isSupported) {
      toast.error('Text-to-speech not supported in this browser')
      return
    }

    setIsLoading(true)

    try {
      // Cancel any ongoing speech
      speechSynthesis.cancel()
      
      // Wait for cancel to complete
      await new Promise(resolve => setTimeout(resolve, 100))

      // Create utterance
      const utterance = new SpeechSynthesisUtterance(text)
      
      // Language configuration with multiple fallbacks
      const getLanguageConfig = (lang: string) => {
        const configs = {
          'en': { 
            codes: ['en-US', 'en-GB', 'en-AU'], 
            rate: 0.9, 
            pitch: 1.0,
            voiceNames: ['Microsoft Zira', 'Google US English', 'Alex', 'Samantha']
          },
          'hi': { 
            codes: ['hi-IN', 'hi'], 
            rate: 0.8, 
            pitch: 1.0,
            voiceNames: ['Google हिन्दी', 'Microsoft Hemant', 'Lekha']
          },
          'te': { 
            codes: ['te-IN', 'hi-IN', 'en-IN'], 
            rate: 0.7, 
            pitch: 1.0,
            voiceNames: ['Google తెలుగు', 'Microsoft Heera', 'Google हिन्दी']
          },
          'ta': { 
            codes: ['ta-IN', 'hi-IN', 'en-IN'], 
            rate: 0.7, 
            pitch: 1.0,
            voiceNames: ['Google தமிழ்', 'Microsoft Valluvar', 'Google हिन्दी']
          },
          'bn': { 
            codes: ['bn-IN', 'bn-BD', 'hi-IN'], 
            rate: 0.7, 
            pitch: 1.0,
            voiceNames: ['Google বাংলা', 'Microsoft Bashkar']
          },
          'mr': { 
            codes: ['mr-IN', 'hi-IN'], 
            rate: 0.7, 
            pitch: 1.0,
            voiceNames: ['Google मराठी', 'Microsoft Sangeeta']
          },
          'pa': { 
            codes: ['pa-IN', 'hi-IN'], 
            rate: 0.7, 
            pitch: 1.0,
            voiceNames: ['Google ਪੰਜਾਬੀ']
          }
        }
        return configs[lang as keyof typeof configs] || configs['en']
      }

      const config = getLanguageConfig(language)
      
      // Set speech properties
      utterance.rate = config.rate
      utterance.pitch = config.pitch
      utterance.volume = 1.0

      console.log(`🔊 Attempting TTS for ${language}: "${text.substring(0, 50)}..."`)

      // Event handlers
      utterance.onstart = () => {
        setIsPlaying(true)
        setIsLoading(false)
        console.log(`✅ TTS started in ${utterance.lang} with voice: ${utterance.voice?.name || 'default'}`)
      }

      utterance.onend = () => {
        setIsPlaying(false)
        console.log('✅ TTS completed')
      }

      utterance.onerror = (event) => {
        console.error('❌ TTS error:', event.error)
        setIsPlaying(false)
        setIsLoading(false)
        
        // Try with English as final fallback
        if (utterance.lang !== 'en-US') {
          console.log('🔄 Retrying with English fallback...')
          setTimeout(() => {
            const fallbackUtterance = new SpeechSynthesisUtterance(text)
            fallbackUtterance.lang = 'en-US'
            fallbackUtterance.rate = 0.9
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
          }, 200)
        } else {
          toast.error(`Speech failed: ${event.error}`)
        }
      }

      // Function to find and set the best voice
      const setBestVoice = () => {
        const voices = speechSynthesis.getVoices()
        console.log(`🎤 Available voices: ${voices.length}`)
        
        if (voices.length === 0) {
          console.log('⚠️ No voices available, using default')
          utterance.lang = config.codes[0]
          return
        }

        let bestVoice = null
        let selectedLang = config.codes[0]

        // Try to find voice by name first (most reliable)
        for (const voiceName of config.voiceNames) {
          bestVoice = voices.find(voice => 
            voice.name.toLowerCase().includes(voiceName.toLowerCase()) ||
            voiceName.toLowerCase().includes(voice.name.toLowerCase())
          )
          if (bestVoice) {
            console.log(`🎯 Found voice by name: ${bestVoice.name} (${bestVoice.lang})`)
            break
          }
        }

        // If no voice found by name, try by language code
        if (!bestVoice) {
          for (const langCode of config.codes) {
            bestVoice = voices.find(voice => {
              const voiceLang = voice.lang.toLowerCase()
              const targetLang = langCode.toLowerCase()
              return voiceLang === targetLang || voiceLang.startsWith(targetLang.split('-')[0])
            })
            
            if (bestVoice) {
              selectedLang = langCode
              console.log(`🎯 Found voice by language: ${bestVoice.name} (${bestVoice.lang})`)
              break
            }
          }
        }

        if (bestVoice) {
          utterance.voice = bestVoice
          utterance.lang = bestVoice.lang
        } else {
          utterance.lang = selectedLang
          console.log(`⚠️ No specific voice found, using default with lang: ${selectedLang}`)
        }
      }

      // Wait for voices to load if needed
      const speakWithVoices = () => {
        setBestVoice()
        console.log(`🗣️ Final TTS config: lang=${utterance.lang}, voice=${utterance.voice?.name || 'default'}, rate=${utterance.rate}`)
        speechSynthesis.speak(utterance)
      }

      // Check if voices are loaded
      const voices = speechSynthesis.getVoices()
      if (voices.length > 0) {
        speakWithVoices()
      } else {
        // Wait for voices to load
        console.log('⏳ Waiting for voices to load...')
        speechSynthesis.onvoiceschanged = () => {
          console.log('🔄 Voices loaded, proceeding with TTS')
          speakWithVoices()
          speechSynthesis.onvoiceschanged = null
        }
        
        // Fallback timeout
        setTimeout(() => {
          console.log('⏰ Timeout waiting for voices, speaking anyway')
          speakWithVoices()
        }, 1000)
      }

    } catch (error) {
      setIsLoading(false)
      setIsPlaying(false)
      console.error('TTS setup error:', error)
      toast.error('Failed to initialize speech')
    }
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