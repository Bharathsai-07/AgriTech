'use client'

import { useState, useEffect } from 'react'
import { Volume2, VolumeX, Loader2 } from 'lucide-react'
import { useTTS } from '../hooks/useTTS'
import { useTranslation } from 'react-i18next'

interface TTSButtonProps {
  text: string
  variant?: 'icon' | 'button' | 'inline'
  size?: 'sm' | 'md' | 'lg'
  language?: string
  className?: string
  showLabel?: boolean
  disabled?: boolean
  onStart?: () => void
  onEnd?: () => void
  onError?: (error: string) => void
}

export default function TTSButton({
  text,
  variant = 'icon',
  size = 'md',
  language,
  className = '',
  showLabel = false,
  disabled = false,
  onStart,
  onEnd,
  onError
}: TTSButtonProps) {
  const { t } = useTranslation()
  const { speakWithAudio, isLoading, isAvailable, checkAvailability } = useTTS()
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    checkAvailability()
  }, [checkAvailability])

  const handleSpeak = async () => {
    if (!text || isLoading || disabled) return

    setIsPlaying(true)
    onStart?.()

    try {
      const success = await speakWithAudio(text, {
        language,
        showToast: false
      })

      if (!success) {
        onError?.('Failed to speak text')
      }
    } catch (error: any) {
      onError?.(error.message)
    } finally {
      setIsPlaying(false)
      onEnd?.()
    }
  }

  // Don't render if TTS is not available
  if (isAvailable === false) {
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

  const iconSize = sizeClasses[size]
  const buttonSize = buttonSizeClasses[size]

  if (variant === 'inline') {
    return (
      <button
        onClick={handleSpeak}
        disabled={disabled || isLoading || !text}
        className={`inline-flex items-center space-x-1 text-primary-600 hover:text-primary-700 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
        title={t('common.playAudio') || 'Play audio'}
      >
        {isLoading || isPlaying ? (
          <Loader2 className={`${iconSize} animate-spin`} />
        ) : (
          <Volume2 className={iconSize} />
        )}
        {showLabel && (
          <span className="text-sm font-medium">
            {isLoading || isPlaying ? 'Playing...' : 'Listen'}
          </span>
        )}
      </button>
    )
  }

  if (variant === 'button') {
    return (
      <button
        onClick={handleSpeak}
        disabled={disabled || isLoading || !text}
        className={`flex items-center space-x-2 px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${className}`}
        title={t('common.playAudio') || 'Play audio'}
      >
        {isLoading || isPlaying ? (
          <Loader2 className={`${iconSize} animate-spin`} />
        ) : (
          <Volume2 className={iconSize} />
        )}
        <span className="text-sm font-medium">
          {isLoading || isPlaying ? 'Playing...' : 'Listen'}
        </span>
      </button>
    )
  }

  // Default icon variant
  return (
    <button
      onClick={handleSpeak}
      disabled={disabled || isLoading || !text}
      className={`${buttonSize} rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${className}`}
      title={t('common.playAudio') || 'Play audio'}
    >
      {isLoading || isPlaying ? (
        <Loader2 className={`${iconSize} animate-spin text-primary-600`} />
      ) : (
        <Volume2 className={`${iconSize} text-gray-600 hover:text-primary-600`} />
      )}
    </button>
  )
}