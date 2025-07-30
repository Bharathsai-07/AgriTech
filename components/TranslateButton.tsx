'use client'

import { useState, useEffect } from 'react'
import { Languages, Loader2, Check, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useTranslate } from '../hooks/useTranslate'
import { motion, AnimatePresence } from 'framer-motion'

interface TranslateButtonProps {
  text: string
  fromLang?: string
  toLang?: string
  variant?: 'icon' | 'button' | 'inline'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  showOriginal?: boolean
  onTranslated?: (translatedText: string) => void
  onError?: (error: string) => void
}

export default function TranslateButton({
  text,
  fromLang = 'en',
  toLang,
  variant = 'icon',
  size = 'md',
  className = '',
  showOriginal = true,
  onTranslated,
  onError
}: TranslateButtonProps) {
  const { i18n } = useTranslation()
  const { translate, isLoading, isAvailable, checkAvailability } = useTranslate()
  const [translatedText, setTranslatedText] = useState<string | null>(null)
  const [isTranslated, setIsTranslated] = useState(false)
  const [showTranslation, setShowTranslation] = useState(false)

  const targetLang = toLang || i18n.language || 'hi'

  useEffect(() => {
    checkAvailability()
  }, [checkAvailability])

  const handleTranslate = async () => {
    if (!text || isLoading || fromLang === targetLang) return

    if (isTranslated && translatedText) {
      // Toggle between original and translated
      setShowTranslation(!showTranslation)
      return
    }

    try {
      const result = await translate(text, {
        fromLang,
        toLang: targetLang,
        showToast: false
      })

      setTranslatedText(result)
      setIsTranslated(true)
      setShowTranslation(true)
      onTranslated?.(result)
    } catch (error: any) {
      onError?.(error.message)
    }
  }

  // Don't render if translation service is not available
  if (isAvailable === false || fromLang === targetLang) {
    return null
  }

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  }

  const buttonSizeClasses = {
    sm: 'p-1 text-xs',
    md: 'p-2 text-sm',
    lg: 'p-3 text-base'
  }

  const iconSize = sizeClasses[size]
  const buttonSize = buttonSizeClasses[size]

  if (variant === 'inline') {
    return (
      <div className={`inline-flex flex-col ${className}`}>
        <button
          onClick={handleTranslate}
          disabled={isLoading || !text}
          className="inline-flex items-center space-x-1 text-primary-600 hover:text-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
          title={isTranslated ? (showTranslation ? 'Show original' : 'Show translation') : 'Translate'}
        >
          {isLoading ? (
            <Loader2 className={`${iconSize} animate-spin`} />
          ) : isTranslated ? (
            showTranslation ? <X className={iconSize} /> : <Languages className={iconSize} />
          ) : (
            <Languages className={iconSize} />
          )}
          <span className="text-xs font-medium">
            {isLoading ? 'Translating...' : isTranslated ? (showTranslation ? 'Original' : 'Translate') : 'Translate'}
          </span>
        </button>

        <AnimatePresence>
          {showTranslation && translatedText && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-sm text-blue-800"
            >
              {translatedText}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  if (variant === 'button') {
    return (
      <div className={className}>
        <button
          onClick={handleTranslate}
          disabled={isLoading || !text}
          className={`flex items-center space-x-2 px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${buttonSize}`}
          title={isTranslated ? (showTranslation ? 'Show original' : 'Show translation') : 'Translate'}
        >
          {isLoading ? (
            <Loader2 className={`${iconSize} animate-spin`} />
          ) : isTranslated ? (
            <Check className={iconSize} />
          ) : (
            <Languages className={iconSize} />
          )}
          <span className="font-medium">
            {isLoading ? 'Translating...' : isTranslated ? 'Translated' : 'Translate'}
          </span>
        </button>

        <AnimatePresence>
          {showTranslation && translatedText && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg"
            >
              <div className="text-xs text-blue-600 font-medium mb-1">
                Translated to {targetLang.toUpperCase()}:
              </div>
              <div className="text-sm text-blue-800">{translatedText}</div>
              {showOriginal && (
                <button
                  onClick={() => setShowTranslation(false)}
                  className="mt-2 text-xs text-blue-600 hover:text-blue-700 underline"
                >
                  Show original
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  // Default icon variant
  return (
    <div className={`relative ${className}`}>
      <button
        onClick={handleTranslate}
        disabled={isLoading || !text}
        className={`${buttonSize} rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
        title={isTranslated ? (showTranslation ? 'Show original' : 'Show translation') : 'Translate'}
      >
        {isLoading ? (
          <Loader2 className={`${iconSize} animate-spin text-primary-600`} />
        ) : isTranslated ? (
          <Check className={`${iconSize} text-green-600`} />
        ) : (
          <Languages className={`${iconSize} text-gray-600 hover:text-primary-600`} />
        )}
      </button>

      <AnimatePresence>
        {showTranslation && translatedText && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="absolute top-full left-0 mt-2 w-64 p-3 bg-white border border-gray-200 rounded-lg shadow-lg z-50"
          >
            <div className="text-xs text-gray-500 font-medium mb-1">
              Translated to {targetLang.toUpperCase()}:
            </div>
            <div className="text-sm text-gray-800 mb-2">{translatedText}</div>
            <div className="flex justify-between items-center">
              {showOriginal && (
                <button
                  onClick={() => setShowTranslation(false)}
                  className="text-xs text-primary-600 hover:text-primary-700"
                >
                  Show original
                </button>
              )}
              <button
                onClick={() => setShowTranslation(false)}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Close
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}