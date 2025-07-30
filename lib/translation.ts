// Translation utility using LibreTranslate (free, no API key required)

export interface TranslationResponse {
  translatedText: string
  sourceLanguage: string
  targetLanguage: string
}

// Language code mapping for LibreTranslate
export const supportedLanguages = {
  'en': 'English',
  'hi': 'Hindi',
  'te': 'Telugu', 
  'ta': 'Tamil',
  'bn': 'Bengali',
  'mr': 'Marathi',
  'pa': 'Punjabi',
  'gu': 'Gujarati',
  'kn': 'Kannada',
  'ml': 'Malayalam',
  'or': 'Odia',
  'as': 'Assamese'
}

// LibreTranslate API endpoint
const LIBRETRANSLATE_URL = 'https://libretranslate.de/translate'

/**
 * Translate text using LibreTranslate API
 * @param text - Text to translate
 * @param sourceLanguage - Source language code (e.g., 'en', 'hi')
 * @param targetLanguage - Target language code (e.g., 'hi', 'en')
 * @returns Promise<string> - Translated text
 */
export async function translateText(
  text: string, 
  sourceLanguage: string, 
  targetLanguage: string
): Promise<string> {
  // Return original text if same language or empty text
  if (sourceLanguage === targetLanguage || !text.trim()) {
    return text
  }

  try {
    const response = await fetch(LIBRETRANSLATE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: text,
        source: sourceLanguage,
        target: targetLanguage,
        format: 'text'
      })
    })

    if (!response.ok) {
      throw new Error(`Translation API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    return data.translatedText || text
  } catch (error) {
    console.error('Translation error:', error)
    // Return original text if translation fails
    return text
  }
}

/**
 * Detect language of given text
 * @param text - Text to detect language for
 * @returns Promise<string> - Detected language code
 */
export async function detectLanguage(text: string): Promise<string> {
  try {
    const response = await fetch('https://libretranslate.de/detect', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: text
      })
    })

    if (!response.ok) {
      throw new Error(`Language detection error: ${response.status}`)
    }

    const data = await response.json()
    return data[0]?.language || 'en'
  } catch (error) {
    console.error('Language detection error:', error)
    return 'en' // Default to English
  }
}

/**
 * Batch translate multiple texts
 * @param texts - Array of texts to translate
 * @param sourceLanguage - Source language code
 * @param targetLanguage - Target language code
 * @returns Promise<string[]> - Array of translated texts
 */
export async function batchTranslate(
  texts: string[],
  sourceLanguage: string,
  targetLanguage: string
): Promise<string[]> {
  const translations = await Promise.allSettled(
    texts.map(text => translateText(text, sourceLanguage, targetLanguage))
  )

  return translations.map((result, index) => 
    result.status === 'fulfilled' ? result.value : texts[index]
  )
}

/**
 * Check if a language is supported
 * @param languageCode - Language code to check
 * @returns boolean - Whether the language is supported
 */
export function isLanguageSupported(languageCode: string): boolean {
  return languageCode in supportedLanguages
}

/**
 * Get language name from code
 * @param languageCode - Language code
 * @returns string - Language name
 */
export function getLanguageName(languageCode: string): string {
  return supportedLanguages[languageCode as keyof typeof supportedLanguages] || 'Unknown'
}