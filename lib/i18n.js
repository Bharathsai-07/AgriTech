import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

// Import translation files for UI elements only
import en from '../locales/en/common.json'
import hi from '../locales/hi/common.json'
import te from '../locales/te/common.json'
import ta from '../locales/ta/common.json'
import bn from '../locales/bn/common.json'
import mr from '../locales/mr/common.json'
import pa from '../locales/pa/common.json'

const resources = {
  en: { common: en },
  hi: { common: hi },
  te: { common: te },
  ta: { common: ta },
  bn: { common: bn },
  mr: { common: mr },
  pa: { common: pa },
}

// Initialize i18n
if (!i18n.isInitialized) {
  i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources,
      fallbackLng: 'en',
      lng: 'en', // Set default language explicitly
      defaultNS: 'common',
      
      detection: {
        order: ['localStorage', 'navigator', 'htmlTag'],
        caches: ['localStorage'],
        lookupLocalStorage: 'i18nextLng',
      },

      interpolation: {
        escapeValue: false,
      },

      react: {
        useSuspense: false,
      },

      // Add debug for development
      debug: process.env.NODE_ENV === 'development',
    })
}

export default i18n