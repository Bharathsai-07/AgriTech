'use client'

import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useTranslate } from '../hooks/useTranslate'
import TranslateButton from './TranslateButton'

interface DynamicTranslateProps {
  children: string
  fromLang?: string
  className?: string
  showButton?: boolean
  autoTranslate?: boolean
}

export default function DynamicTranslate({
  children,
  fromLang = 'en',
  className = '',
  showButton = true,
  autoTranslate = false
}: DynamicTranslateProps) {
  const { i18n } = useTranslation()
  const { translate } = useTranslate()
  const [translatedText, setTranslatedText] = useState<string | null>(null)
  const [isTranslated, setIsTranslated] = useState(false)

  const currentLang = i18n.language || 'en'
  const shouldTranslate = currentLang !== fromLang && currentLang !== 'en'

  useEffect(() => {
    if (autoTranslate && shouldTranslate && !isTranslated) {
      handleAutoTranslate()
    }
  }, [autoTranslate, shouldTranslate, children])

  const handleAutoTranslate = async () => {
    if (!children || !shouldTranslate) return

    try {
      const result = await translate(children, {
        fromLang,
        toLang: currentLang,
        showToast: false
      })
      setTranslatedText(result)
      setIsTranslated(true)
    } catch (error) {
      console.error('Auto-translation failed:', error)
    }
  }

  // If no translation needed, just return the original text
  if (!shouldTranslate) {
    return <span className={className}>{children}</span>
  }

  return (
    <div className={`inline-flex items-start ${className}`}>
      <span className="flex-1">
        {isTranslated && translatedText ? translatedText : children}
      </span>
      {showButton && (
        <TranslateButton
          text={children}
          fromLang={fromLang}
          toLang={currentLang}
          variant="icon"
          size="sm"
          className="ml-2 flex-shrink-0"
          onTranslated={(translated) => {
            setTranslatedText(translated)
            setIsTranslated(true)
          }}
        />
      )}
    </div>
  )
}