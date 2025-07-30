// Windows TTS Service using built-in Speech API
class WindowsTTSService {
  constructor() {
    this.isAvailable = this.checkAvailability()
    this.voices = []
    this.currentLanguage = 'en'
    
    if (this.isAvailable) {
      this.initializeVoices()
    }
  }

  checkAvailability() {
    // Check if we're in a browser environment with Speech API support
    return typeof window !== 'undefined' && 
           'speechSynthesis' in window && 
           'SpeechSynthesisUtterance' in window
  }

  async initializeVoices() {
    if (!this.isAvailable) return

    // Get available voices
    const getVoices = () => {
      return new Promise((resolve) => {
        let voices = speechSynthesis.getVoices()
        if (voices.length > 0) {
          resolve(voices)
        } else {
          speechSynthesis.onvoiceschanged = () => {
            voices = speechSynthesis.getVoices()
            resolve(voices)
          }
        }
      })
    }

    try {
      const voices = await getVoices()
      this.voices = voices.map(voice => ({
        name: voice.name,
        lang: voice.lang,
        gender: voice.name.toLowerCase().includes('female') ? 'female' : 'male',
        quality: voice.localService ? 'high' : 'medium'
      }))
    } catch (error) {
      console.error('Failed to load TTS voices:', error)
    }
  }

  getVoices() {
    return this.voices
  }

  getVoiceForLanguage(language) {
    // Map language codes to voice preferences
    const languageMap = {
      'en': ['en-US', 'en-GB', 'en'],
      'hi': ['hi-IN', 'hi'],
      'te': ['te-IN', 'te'],
      'ta': ['ta-IN', 'ta'],
      'bn': ['bn-IN', 'bn-BD', 'bn'],
      'mr': ['mr-IN', 'mr'],
      'pa': ['pa-IN', 'pa-PK', 'pa']
    }

    const preferredLangs = languageMap[language] || ['en-US', 'en']
    
    for (const lang of preferredLangs) {
      const voice = this.voices.find(v => v.lang.startsWith(lang))
      if (voice) return voice
    }

    // Fallback to first available voice
    return this.voices[0] || null
  }

  async speak(text, options = {}) {
    if (!this.isAvailable) {
      throw new Error('TTS not available')
    }

    const {
      language = this.currentLanguage,
      rate = 1.0,
      pitch = 1.0,
      volume = 1.0
    } = options

    return new Promise((resolve, reject) => {
      try {
        // Cancel any ongoing speech
        speechSynthesis.cancel()

        const utterance = new SpeechSynthesisUtterance(text)
        
        // Set voice based on language
        const voice = this.getVoiceForLanguage(language)
        if (voice) {
          const speechVoice = speechSynthesis.getVoices().find(v => v.name === voice.name)
          if (speechVoice) {
            utterance.voice = speechVoice
          }
        }

        // Set speech parameters
        utterance.rate = Math.max(0.1, Math.min(10, rate))
        utterance.pitch = Math.max(0, Math.min(2, pitch))
        utterance.volume = Math.max(0, Math.min(1, volume))

        // Set up event handlers
        utterance.onend = () => resolve()
        utterance.onerror = (event) => reject(new Error(`TTS Error: ${event.error}`))

        // Start speaking
        speechSynthesis.speak(utterance)

      } catch (error) {
        reject(error)
      }
    })
  }

  stop() {
    if (this.isAvailable) {
      speechSynthesis.cancel()
    }
  }

  pause() {
    if (this.isAvailable) {
      speechSynthesis.pause()
    }
  }

  resume() {
    if (this.isAvailable) {
      speechSynthesis.resume()
    }
  }

  setLanguage(language) {
    this.currentLanguage = language
  }

  getStats() {
    return {
      isAvailable: this.isAvailable,
      voiceCount: this.voices.length,
      currentLanguage: this.currentLanguage,
      supportedLanguages: [...new Set(this.voices.map(v => v.lang.split('-')[0]))]
    }
  }
}

// Create singleton instance
const windowsTTS = new WindowsTTSService()

export default windowsTTS