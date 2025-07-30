// LibreTranslate API integration for Smart Agri Assistant
const LIBRETRANSLATE_URL = 'https://libretranslate.de/translate'
const BACKUP_URL = 'https://translate.argosopentech.com/translate'

// Language code mapping for LibreTranslate
const LANGUAGE_MAPPING = {
  'en': 'en',
  'hi': 'hi',
  'te': 'te', // Telugu (if supported)
  'ta': 'ta', // Tamil (if supported)
  'bn': 'bn', // Bengali
  'mr': 'mr', // Marathi (if supported)
  'pa': 'pa', // Punjabi (if supported)
  'gu': 'gu', // Gujarati (if supported)
  'kn': 'kn', // Kannada (if supported)
  'or': 'or'  // Odia (if supported)
}

// Fallback to Hindi for unsupported Indian languages
const FALLBACK_MAPPING = {
  'te': 'hi', // Telugu -> Hindi
  'ta': 'hi', // Tamil -> Hindi
  'mr': 'hi', // Marathi -> Hindi
  'pa': 'hi', // Punjabi -> Hindi
  'gu': 'hi', // Gujarati -> Hindi
  'kn': 'hi', // Kannada -> Hindi
  'or': 'hi'  // Odia -> Hindi
}

class TranslateService {
  constructor() {
    this.cache = new Map()
    this.requestCount = 0
    this.lastResetTime = Date.now()
    this.maxRequestsPerHour = 90 // Conservative limit
    this.supportedLanguages = []
    this.isAvailable = true
    
    this.initializeService()
  }

  async initializeService() {
    try {
      await this.getSupportedLanguages()
    } catch (error) {
      console.warn('Translation service initialization failed:', error.message)
      this.isAvailable = false
    }
  }

  async getSupportedLanguages() {
    try {
      const response = await fetch(`${LIBRETRANSLATE_URL.replace('/translate', '/languages')}`)
      if (!response.ok) throw new Error('Failed to fetch languages')
      
      const languages = await response.json()
      this.supportedLanguages = languages.map(lang => lang.code)
      
      return languages
    } catch (error) {
      console.error('Error fetching supported languages:', error)
      // Return default supported languages
      return [
        { code: 'en', name: 'English' },
        { code: 'hi', name: 'Hindi' },
        { code: 'bn', name: 'Bengali' }
      ]
    }
  }

  isLanguageSupported(langCode) {
    return this.supportedLanguages.includes(langCode) || 
           this.supportedLanguages.includes(FALLBACK_MAPPING[langCode])
  }

  getTargetLanguage(langCode) {
    if (this.supportedLanguages.includes(langCode)) {
      return langCode
    }
    return FALLBACK_MAPPING[langCode] || 'hi'
  }

  generateCacheKey(text, fromLang, toLang) {
    return `${fromLang}-${toLang}-${text.substring(0, 100)}`
  }

  checkRateLimit() {
    const now = Date.now()
    const hoursPassed = (now - this.lastResetTime) / (1000 * 60 * 60)
    
    if (hoursPassed >= 1) {
      this.requestCount = 0
      this.lastResetTime = now
    }
    
    return this.requestCount < this.maxRequestsPerHour
  }

  async translateText(text, fromLang = 'en', toLang = 'hi', options = {}) {
    if (!text || text.trim().length === 0) {
      return text
    }

    if (fromLang === toLang) {
      return text
    }

    // Check cache first
    const cacheKey = this.generateCacheKey(text, fromLang, toLang)
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)
    }

    // Try online translation if available
    if (this.isAvailable && this.checkRateLimit()) {
      try {
        return await this.translateOnline(text, fromLang, toLang, options)
      } catch (error) {
        console.warn('Online translation failed, using offline fallback:', error.message)
        // Fall through to offline translation
      }
    }

    // Use offline translation as fallback
    return this.translateOffline(text, fromLang, toLang)
  }

  async translateOnline(text, fromLang, toLang, options = {}) {

    const {
      useBackup = false,
      timeout = 10000,
      retries = 2
    } = options

    const targetLang = this.getTargetLanguage(toLang)
    const url = useBackup ? BACKUP_URL : LIBRETRANSLATE_URL
    const cacheKey = this.generateCacheKey(text, fromLang, toLang)

    let lastError
    
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), timeout)

        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            q: text,
            source: fromLang,
            target: targetLang,
            format: 'text'
          }),
          signal: controller.signal
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          throw new Error(`Translation API error: ${response.status} ${response.statusText}`)
        }

        const data = await response.json()
        
        if (!data.translatedText) {
          throw new Error('Invalid response from translation API')
        }

        this.requestCount++
        
        // Cache the result
        this.cache.set(cacheKey, data.translatedText)
        
        // Limit cache size
        if (this.cache.size > 1000) {
          const firstKey = this.cache.keys().next().value
          this.cache.delete(firstKey)
        }

        return data.translatedText

      } catch (error) {
        lastError = error
        console.warn(`Translation attempt ${attempt + 1} failed:`, error.message)
        
        if (attempt < retries) {
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)))
        }
      }
    }

    throw lastError
  }

  // Offline translation using predefined dictionary
  translateOffline(text, fromLang = 'en', toLang = 'hi') {
    const cacheKey = this.generateCacheKey(text, fromLang, toLang)
    
    // Get farming translations dictionary
    const translations = this.getFarmingTranslations(toLang)
    
    // Simple word-by-word translation for common farming terms
    let translatedText = text
    
    // Replace common farming terms (case insensitive)
    Object.entries(translations).forEach(([english, translated]) => {
      const regex = new RegExp(`\\b${english}\\b`, 'gi')
      translatedText = translatedText.replace(regex, translated)
    })

    // If no translations were made, return original text with a note
    if (translatedText === text && fromLang !== toLang) {
      translatedText = `[${toLang.toUpperCase()}] ${text}`
    }

    // Cache the offline translation
    this.cache.set(cacheKey, translatedText)

    return translatedText
  }

  async translateBatch(texts, fromLang = 'en', toLang = 'hi', options = {}) {
    const results = []
    const {
      batchDelay = 100,
      continueOnError = true
    } = options

    for (let i = 0; i < texts.length; i++) {
      try {
        const translated = await this.translateText(texts[i], fromLang, toLang, options)
        results.push({
          original: texts[i],
          translated,
          success: true,
          index: i
        })
      } catch (error) {
        results.push({
          original: texts[i],
          translated: continueOnError ? texts[i] : null,
          success: false,
          error: error.message,
          index: i
        })
        
        if (!continueOnError) {
          break
        }
      }

      // Add delay between requests to avoid rate limiting
      if (i < texts.length - 1 && batchDelay > 0) {
        await new Promise(resolve => setTimeout(resolve, batchDelay))
      }
    }

    return results
  }

  // Predefined farming translations for common phrases
  getFarmingTranslations(langCode = 'hi') {
    const translations = {
      'hi': {
        'irrigation': 'सिंचाई',
        'fertilizer': 'उर्वरक',
        'pesticide': 'कीटनाशक',
        'harvest': 'फसल',
        'sowing': 'बुआई',
        'disease': 'रोग',
        'weather': 'मौसम',
        'crop': 'फसल',
        'farmer': 'किसान',
        'agriculture': 'कृषि',
        'scheme': 'योजना',
        'subsidy': 'सब्सिडी',
        'loan': 'ऋण',
        'insurance': 'बीमा'
      },
      'te': {
        'irrigation': 'నీటిపారుదల',
        'fertilizer': 'ఎరువులు',
        'pesticide': 'కీటకనాశకం',
        'harvest': 'పంట',
        'sowing': 'విత్తనలు',
        'disease': 'వ్యాధి',
        'weather': 'వాతావరణం',
        'crop': 'పంట',
        'farmer': 'రైతు',
        'agriculture': 'వ్యవసాయం',
        'scheme': 'పథకం',
        'subsidy': 'సబ్సిడీ',
        'loan': 'రుణం',
        'insurance': 'బీమా'
      },
      'ta': {
        'irrigation': 'நீர்ப்பாசனம்',
        'fertilizer': 'உரம்',
        'pesticide': 'பூச்சிக்கொல்லி',
        'harvest': 'அறுவடை',
        'sowing': 'விதைப்பு',
        'disease': 'நோய்',
        'weather': 'வானிலை',
        'crop': 'பயிர்',
        'farmer': 'விவசாயி',
        'agriculture': 'வேளாண்மை',
        'scheme': 'திட்டம்',
        'subsidy': 'மானியம்',
        'loan': 'கடன்',
        'insurance': 'காப்பீடு'
      }
    }

    return translations[langCode] || translations['hi']
  }

  async translateFarmingTerm(term, toLang = 'hi') {
    const predefined = this.getFarmingTranslations(toLang)
    
    if (predefined[term.toLowerCase()]) {
      return predefined[term.toLowerCase()]
    }

    return await this.translateText(term, 'en', toLang)
  }

  clearCache() {
    this.cache.clear()
  }

  getStats() {
    return {
      cacheSize: this.cache.size,
      requestCount: this.requestCount,
      isAvailable: this.isAvailable,
      supportedLanguages: this.supportedLanguages.length,
      rateLimitRemaining: this.maxRequestsPerHour - this.requestCount
    }
  }
}

// Singleton instance
const translateService = new TranslateService()

export default translateService