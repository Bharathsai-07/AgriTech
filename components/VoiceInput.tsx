'use client'

import { useState, useEffect, useRef } from 'react'
import { Mic, MicOff, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

interface VoiceInputProps {
  onResult: (transcript: string) => void
  language?: string
  className?: string
  disabled?: boolean
}

// Language mapping for Web Speech API
const speechLanguageMap = {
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

declare global {
  interface Window {
    webkitSpeechRecognition: any
    SpeechRecognition: any
  }
}

export default function VoiceInput({ 
  onResult, 
  language = 'en', 
  className = '',
  disabled = false 
}: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    // Check if browser supports speech recognition
    const checkSupport = () => {
      if (typeof window !== 'undefined') {
        const supported = ('webkitSpeechRecognition' in window) || ('SpeechRecognition' in window)
        setIsSupported(supported)
        
        if (!supported) {
          console.warn('Speech recognition not supported in this browser')
        }
      }
    }
    
    checkSupport()
  }, [])

  const startListening = () => {
    if (!isSupported || disabled) return

    try {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition
      const recognition = new SpeechRecognition()
      
      // Configure speech recognition
      recognition.continuous = false
      recognition.interimResults = false
      recognition.maxAlternatives = 3  // Get multiple alternatives
      
      // Set language based on user selection
      const targetLang = speechLanguageMap[language as keyof typeof speechLanguageMap] || 'en-US'
      recognition.lang = targetLang
      
      console.log(`🎤 Starting voice recognition in ${targetLang}`)
      
      recognition.onstart = () => {
        setIsListening(true)
        const langName = {
          'en-US': 'English',
          'hi-IN': 'Hindi',
          'te-IN': 'Telugu', 
          'ta-IN': 'Tamil',
          'bn-IN': 'Bengali',
          'mr-IN': 'Marathi',
          'pa-IN': 'Punjabi'
        }[targetLang] || 'English'
        
        toast.success(`🎤 Listening in ${langName}... Speak now!`)
      }
      
      recognition.onresult = (event: any) => {
        try {
          const result = event.results[0]
          const transcript = result[0].transcript
          const confidence = result[0].confidence
          
          console.log(`🎤 Voice result: "${transcript}" (confidence: ${confidence})`)
          
          // Lower confidence threshold for non-English languages
          const minConfidence = targetLang === 'en-US' ? 0.6 : 0.4
          
          if (confidence > minConfidence) {
            onResult(transcript)
            toast.success(`✅ Voice captured: "${transcript}"`)
          } else {
            // Try alternative results if available
            let bestAlternative = transcript
            let bestConfidence = confidence
            
            for (let i = 1; i < result.length && i < 3; i++) {
              if (result[i].confidence > bestConfidence) {
                bestAlternative = result[i].transcript
                bestConfidence = result[i].confidence
              }
            }
            
            if (bestConfidence > minConfidence) {
              onResult(bestAlternative)
              toast.success(`✅ Voice captured: "${bestAlternative}"`)
            } else {
              // Still use the result but warn user
              onResult(transcript)
              toast(`⚠️ Low confidence: "${transcript}" - Please verify`, {
                duration: 4000,
                icon: '⚠️'
              })
            }
          }
        } catch (error) {
          console.error('Error processing voice result:', error)
          toast.error('Error processing voice input')
        }
        
        setIsListening(false)
      }
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error)
        setIsListening(false)
        
        let errorMessage = 'Voice input failed. Please try again.'
        switch (event.error) {
          case 'no-speech':
            errorMessage = 'No speech detected. Please try speaking clearly.'
            break
          case 'audio-capture':
            errorMessage = 'Microphone not accessible. Please check permissions.'
            break
          case 'not-allowed':
            errorMessage = 'Microphone permission denied. Please allow microphone access.'
            break
          case 'network':
            errorMessage = 'Network error. Please check your connection.'
            break
          case 'language-not-supported':
            errorMessage = `Language not supported. Falling back to English.`
            // Retry with English
            setTimeout(() => {
              const englishRecognition = new SpeechRecognition()
              englishRecognition.continuous = false
              englishRecognition.interimResults = false
              englishRecognition.lang = 'en-US'
              
              englishRecognition.onstart = () => {
                setIsListening(true)
                toast.success('🎤 Listening in English... Speak now!')
              }
              
              englishRecognition.onresult = (event: any) => {
                const transcript = event.results[0][0].transcript
                onResult(transcript)
                toast.success(`✅ Voice captured in English: "${transcript}"`)
                setIsListening(false)
              }
              
              englishRecognition.onerror = () => {
                setIsListening(false)
                toast.error('Voice input failed')
              }
              
              englishRecognition.onend = () => setIsListening(false)
              
              englishRecognition.start()
            }, 500)
            return
        }
        
        toast.error(`❌ ${errorMessage}`)
      }
      
      recognition.onend = () => {
        setIsListening(false)
      }
      
      recognitionRef.current = recognition
      recognition.start()
      
      // Auto-stop after 10 seconds to prevent hanging
      setTimeout(() => {
        if (recognitionRef.current) {
          try {
            recognitionRef.current.stop()
          } catch (error) {
            console.log('Recognition already stopped')
          }
        }
      }, 10000)
      
    } catch (error) {
      console.error('Failed to start speech recognition:', error)
      toast.error('Failed to start voice input')
      setIsListening(false)
    }
  }

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setIsListening(false)
  }

  const handleClick = () => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }

  if (!isSupported) {
    return null
  }

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`p-2 rounded-full transition-colors ${
        isListening 
          ? 'bg-red-100 text-red-600 animate-pulse' 
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      title={isListening ? 'Stop listening' : 'Start voice input'}
    >
      {isListening ? (
        <MicOff className="w-5 h-5" />
      ) : (
        <Mic className="w-5 h-5" />
      )}
    </button>
  )
}