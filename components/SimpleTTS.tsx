'use client'

import { useState } from 'react'
import { Volume2, VolumeX, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

interface SimpleTTSProps {
  text: string
  language?: string
  variant?: 'default' | 'icon'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export default function SimpleTTS({ 
  text, 
  language = 'en', 
  variant = 'default',
  size = 'md',
  className = '' 
}: SimpleTTSProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSpeak = () => {
    if (!text.trim()) return

    // If already playing, stop
    if (isPlaying) {
      if ('speechSynthesis' in window) {
        speechSynthesis.cancel()
      }
      setIsPlaying(false)
      return
    }

    // Check browser support
    if (!('speechSynthesis' in window)) {
      toast.error('Text-to-speech not supported in this browser')
      return
    }

    setIsLoading(true)

    try {
      // Cancel any existing speech
      speechSynthesis.cancel()
      
      // Wait a moment for cancel to complete
      setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(text)
        
        // Enhanced language mapping with better voice selection
        const langCodes = {
          'en': 'en-US',
          'hi': 'hi-IN',
          'te': 'te-IN', 
          'ta': 'ta-IN',
          'bn': 'bn-IN',
          'mr': 'mr-IN',
          'pa': 'pa-IN',
          'gu': 'gu-IN',
          'kn': 'kn-IN',
          'ml': 'ml-IN',
          'or': 'or-IN',
          'as': 'as-IN'
        }
        
        const targetLang = langCodes[language as keyof typeof langCodes] || 'en-US'
        utterance.lang = targetLang
        utterance.rate = 0.7  // Slower for better clarity
        utterance.pitch = 1.0
        utterance.volume = 1.0
        
        console.log(`🔊 Attempting TTS in ${targetLang}: "${text.substring(0, 30)}..."`)
        
        // Wait for voices to load and try to find the best voice
        const setVoiceAndSpeak = () => {
          const voices = speechSynthesis.getVoices()
          console.log(`Available voices: ${voices.length}`)
          
          // Try to find a voice that matches the target language
          let selectedVoice = null
          
          // First, try exact language match (e.g., hi-IN)
          selectedVoice = voices.find(voice => 
            voice.lang.toLowerCase() === targetLang.toLowerCase()
          )
          
          // If not found, try language code match (e.g., hi)
          if (!selectedVoice) {
            const langCode = targetLang.split('-')[0]
            selectedVoice = voices.find(voice => 
              voice.lang.toLowerCase().startsWith(langCode.toLowerCase())
            )
          }
          
          // If still not found, try to find any Indian English voice for Indian languages
          if (!selectedVoice && targetLang !== 'en-US') {
            selectedVoice = voices.find(voice => 
              voice.lang.toLowerCase().includes('in') || 
              voice.name.toLowerCase().includes('indian')
            )
          }
          
          if (selectedVoice) {
            utterance.voice = selectedVoice
            console.log(`✅ Using voice: ${selectedVoice.name} (${selectedVoice.lang})`)
          } else {
            console.log(`⚠️ No specific voice found for ${targetLang}, using system default`)
          }
          
          utterance.onstart = () => {
            setIsPlaying(true)
            setIsLoading(false)
            console.log(`✅ TTS started with ${selectedVoice ? selectedVoice.name : 'default voice'}`)
          }
          
          utterance.onend = () => {
            setIsPlaying(false)
            console.log('✅ TTS completed successfully')
          }
          
          utterance.onerror = (event) => {
            console.error('❌ TTS error:', event.error)
            setIsPlaying(false)
            setIsLoading(false)
            
            // If error is 'interrupted', don't show error message (user likely stopped it)
            if (event.error !== 'interrupted') {
              // Try with English as fallback only if we weren't already using English
              if (targetLang !== 'en-US') {
                console.log('🔄 Retrying with English fallback...')
                const englishUtterance = new SpeechSynthesisUtterance(text)
                englishUtterance.lang = 'en-US'
                englishUtterance.rate = 0.7
                
                // Find English voice
                const englishVoice = voices.find(voice => 
                  voice.lang.toLowerCase().startsWith('en')
                )
                if (englishVoice) {
                  englishUtterance.voice = englishVoice
                }
                
                englishUtterance.onstart = () => {
                  setIsPlaying(true)
                  console.log('🔊 Speaking with English fallback')
                }
                
                englishUtterance.onend = () => {
                  setIsPlaying(false)
                  console.log('✅ English fallback TTS completed')
                }
                
                englishUtterance.onerror = () => {
                  setIsPlaying(false)
                  toast.error('Speech synthesis failed')
                }
                
                speechSynthesis.speak(englishUtterance)
              } else {
                toast.error(`Speech failed: ${event.error}`)
              }
            }
          }
          
          // Speak the utterance
          speechSynthesis.speak(utterance)
        }
        
        // Check if voices are already loaded
        if (speechSynthesis.getVoices().length > 0) {
          setVoiceAndSpeak()
        } else {
          // Wait for voices to load
          speechSynthesis.onvoiceschanged = () => {
            setVoiceAndSpeak()
          }
          // Fallback timeout
          setTimeout(setVoiceAndSpeak, 1000)
        }
        
      }, 100) // Small delay to ensure cancel completed
      
    } catch (error) {
      setIsLoading(false)
      setIsPlaying(false)
      console.error('TTS setup error:', error)
      toast.error('Failed to start speech')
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