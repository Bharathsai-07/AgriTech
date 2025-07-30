'use client'

import { useState, useEffect } from 'react'
import { Volume2, VolumeX, Loader2, Info } from 'lucide-react'
import toast from 'react-hot-toast'

interface TTSDebuggerProps {
  language: string
  className?: string
}

export default function TTSDebugger({ language, className = '' }: TTSDebuggerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null)
  const [showDebug, setShowDebug] = useState(false)

  const testTexts = {
    'en': 'Hello farmer! This is a test of English text-to-speech.',
    'hi': 'नमस्ते किसान! यह हिंदी टेक्स्ट-टू-स्पीच का परीक्षण है।',
    'te': 'నమస్కారం రైతు! ఇది తెలుగు టెక్స్ట్-టు-స్పీచ్ పరీక్ష.',
    'ta': 'வணக்கம் விவசாயி! இது தமிழ் உரை-से-भाषण परीक्षण है।',
    'bn': 'নমস্কার কৃষক! এটি বাংলা টেক্সট-টু-স্পিচ পরীক্ষা।',
    'mr': 'नमस्कार शेतकरी! हे मराठी मजकूर-ते-भाषण चाचणी आहे।',
    'pa': 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ ਕਿਸਾਨ! ਇਹ ਪੰਜਾਬੀ ਟੈਕਸਟ-ਟੂ-ਸਪੀਚ ਟੈਸਟ ਹੈ।'
  }

  const langCodes = {
    'en': 'en-US',
    'hi': 'hi-IN',
    'te': 'te-IN',
    'ta': 'ta-IN',
    'bn': 'bn-IN',
    'mr': 'mr-IN',
    'pa': 'pa-IN'
  }

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = speechSynthesis.getVoices()
      setVoices(availableVoices)
      
      // Try to find best voice for current language
      const targetLang = langCodes[language as keyof typeof langCodes] || 'en-US'
      const langCode = targetLang.split('-')[0]
      
      const bestVoice = availableVoices.find(voice => 
        voice.lang.toLowerCase() === targetLang.toLowerCase()
      ) || availableVoices.find(voice => 
        voice.lang.toLowerCase().startsWith(langCode)
      ) || availableVoices.find(voice => 
        voice.lang.toLowerCase().includes('en')
      )
      
      setSelectedVoice(bestVoice || null)
    }

    loadVoices()
    speechSynthesis.onvoiceschanged = loadVoices
  }, [language])

  const testTTS = () => {
    if (!('speechSynthesis' in window)) {
      toast.error('❌ Text-to-speech not supported')
      return
    }

    if (isPlaying) {
      speechSynthesis.cancel()
      setIsPlaying(false)
      return
    }

    const testText = testTexts[language as keyof typeof testTexts] || testTexts.en
    const targetLang = langCodes[language as keyof typeof langCodes] || 'en-US'
    
    setIsLoading(true)
    
    try {
      speechSynthesis.cancel()
      
      setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(testText)
        utterance.lang = targetLang
        utterance.rate = 0.8
        utterance.pitch = 1.0
        utterance.volume = 1.0
        
        if (selectedVoice) {
          utterance.voice = selectedVoice
        }
        
        console.log(`🔊 Testing TTS:`)
        console.log(`  Language: ${targetLang}`)
        console.log(`  Voice: ${selectedVoice ? selectedVoice.name : 'default'}`)
        console.log(`  Text: "${testText}"`)
        
        utterance.onstart = () => {
          setIsPlaying(true)
          setIsLoading(false)
          toast.success(`🔊 Playing in ${selectedVoice ? selectedVoice.name : 'default voice'}`)
        }
        
        utterance.onend = () => {
          setIsPlaying(false)
          toast.success('✅ TTS test completed')
        }
        
        utterance.onerror = (event) => {
          setIsPlaying(false)
          setIsLoading(false)
          console.error('TTS Error:', event.error)
          toast.error(`❌ TTS failed: ${event.error}`)
        }
        
        speechSynthesis.speak(utterance)
      }, 100)
      
    } catch (error) {
      setIsLoading(false)
      console.error('TTS setup error:', error)
      toast.error('❌ Failed to start TTS')
    }
  }

  const getVoicesForLanguage = () => {
    const targetLang = langCodes[language as keyof typeof langCodes] || 'en-US'
    const langCode = targetLang.split('-')[0]
    
    return voices.filter(voice => 
      voice.lang.toLowerCase().startsWith(langCode) ||
      voice.lang.toLowerCase() === targetLang.toLowerCase()
    )
  }

  const relevantVoices = getVoicesForLanguage()

  return (
    <div className={`bg-white border rounded-lg p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">TTS Debugger</h3>
        <button
          onClick={() => setShowDebug(!showDebug)}
          className="p-1 text-gray-500 hover:text-gray-700"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>
      
      <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={testTTS}
            disabled={isLoading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isPlaying ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
            <span>{isPlaying ? 'Stop' : 'Test TTS'}</span>
          </button>
          
          <div className="text-sm text-gray-600">
            Language: <span className="font-medium">{language.toUpperCase()}</span>
          </div>
        </div>
        
        {relevantVoices.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Available Voices ({relevantVoices.length})
            </label>
            <select
              value={selectedVoice?.name || ''}
              onChange={(e) => {
                const voice = voices.find(v => v.name === e.target.value)
                setSelectedVoice(voice || null)
              }}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="">Default Voice</option>
              {relevantVoices.map((voice) => (
                <option key={voice.name} value={voice.name}>
                  {voice.name} ({voice.lang}) {voice.default ? '(Default)' : ''}
                </option>
              ))}
            </select>
          </div>
        )}
        
        {showDebug && (
          <div className="bg-gray-50 p-3 rounded-md text-xs">
            <div className="font-medium mb-2">Debug Info:</div>
            <div>Total voices available: {voices.length}</div>
            <div>Voices for {language}: {relevantVoices.length}</div>
            <div>Selected voice: {selectedVoice ? `${selectedVoice.name} (${selectedVoice.lang})` : 'Default'}</div>
            <div>Target language code: {langCodes[language as keyof typeof langCodes] || 'en-US'}</div>
            <div className="mt-2">
              <div className="font-medium">Test text:</div>
              <div className="italic">"{testTexts[language as keyof typeof testTexts] || testTexts.en}"</div>
            </div>
          </div>
        )}
        
        {relevantVoices.length === 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
            <div className="text-yellow-800 text-sm">
              ⚠️ No specific voices found for {language.toUpperCase()}. 
              Using system default voice.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}