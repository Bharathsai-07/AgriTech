'use client'

import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Volume2, Play, Settings, Check } from 'lucide-react'
import { useTTS } from '../hooks/useTTS'

export default function TTSSettings() {
  const { t } = useTranslation()
  const { 
    speak, 
    isLoading, 
    isAvailable, 
    voices, 
    checkAvailability, 
    farmingPhrases 
  } = useTTS()
  
  const [settings, setSettings] = useState({
    speed: 120,
    pitch: 50,
    volume: 100,
    autoPlay: false,
    language: 'en'
  })

  const [testText, setTestText] = useState('')

  useEffect(() => {
    checkAvailability()
    
    // Load saved settings from localStorage
    const savedSettings = localStorage.getItem('tts-settings')
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings))
    }
  }, [checkAvailability])

  useEffect(() => {
    // Update test text based on language
    const phrases = farmingPhrases
    setTestText(phrases.irrigation || 'Hello, this is a test of the text-to-speech system.')
  }, [settings.language, farmingPhrases])

  const handleSettingChange = (key: string, value: number | boolean | string) => {
    const newSettings = { ...settings, [key]: value }
    setSettings(newSettings)
    
    // Save to localStorage
    localStorage.setItem('tts-settings', JSON.stringify(newSettings))
  }

  const testTTS = async () => {
    if (!testText) return
    
    await speak(testText, {
      language: settings.language,
      speed: settings.speed,
      pitch: settings.pitch,
      volume: settings.volume,
      showToast: true
    })
  }

  const testFarmingAlert = async (alertType: string) => {
    const phrases = {
      irrigation: 'Your crops need irrigation',
      disease: 'Disease detected in your crops',
      weather: 'Weather alert for your region',
      harvest: 'Time to harvest your crops'
    }
    
    const text = phrases[alertType as keyof typeof phrases] || phrases.irrigation
    
    await speak(text, {
      language: settings.language,
      speed: settings.speed,
      pitch: settings.pitch,
      volume: settings.volume,
      showToast: true
    })
  }

  if (isAvailable === false) {
    return (
      <div className="card">
        <div className="flex items-center space-x-3 mb-4">
          <Volume2 className="w-6 h-6 text-gray-400" />
          <h3 className="text-xl font-semibold text-gray-900">Text-to-Speech</h3>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800 text-sm">
            Text-to-Speech is not available on this server. Please contact your administrator to install espeak-ng.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="flex items-center space-x-3 mb-6">
        <Volume2 className="w-6 h-6 text-primary-600" />
        <h3 className="text-xl font-semibold text-gray-900">Text-to-Speech Settings</h3>
        {isAvailable && (
          <div className="flex items-center space-x-1 text-green-600">
            <Check className="w-4 h-4" />
            <span className="text-sm">Available</span>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {/* Language Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Voice Language
          </label>
          <select
            value={settings.language}
            onChange={(e) => handleSettingChange('language', e.target.value)}
            className="input-field"
          >
            {voices.map((voice: any) => (
              <option key={voice.code} value={voice.code}>
                {voice.name}
              </option>
            ))}
          </select>
        </div>

        {/* Speed Control */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Speech Speed: {settings.speed} WPM
          </label>
          <input
            type="range"
            min="80"
            max="300"
            value={settings.speed}
            onChange={(e) => handleSettingChange('speed', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Slow (80)</span>
            <span>Normal (120)</span>
            <span>Fast (300)</span>
          </div>
        </div>

        {/* Pitch Control */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Voice Pitch: {settings.pitch}
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={settings.pitch}
            onChange={(e) => handleSettingChange('pitch', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Low (0)</span>
            <span>Normal (50)</span>
            <span>High (100)</span>
          </div>
        </div>

        {/* Volume Control */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Volume: {settings.volume}%
          </label>
          <input
            type="range"
            min="0"
            max="200"
            value={settings.volume}
            onChange={(e) => handleSettingChange('volume', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Quiet (0%)</span>
            <span>Normal (100%)</span>
            <span>Loud (200%)</span>
          </div>
        </div>

        {/* Auto-play Setting */}
        <div className="flex items-center justify-between">
          <div>
            <label className="text-sm font-medium text-gray-700">
              Auto-play Alerts
            </label>
            <p className="text-xs text-gray-500">
              Automatically speak important farming alerts
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.autoPlay}
              onChange={(e) => handleSettingChange('autoPlay', e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
          </label>
        </div>

        {/* Test Section */}
        <div className="border-t pt-6">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Test Voice</h4>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Text
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={testText}
                  onChange={(e) => setTestText(e.target.value)}
                  placeholder="Enter text to test..."
                  className="flex-1 input-field"
                />
                <button
                  onClick={testTTS}
                  disabled={isLoading || !testText}
                  className="btn-primary flex items-center space-x-2 disabled:opacity-50"
                >
                  <Play className="w-4 h-4" />
                  <span>Test</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Farming Alerts
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['irrigation', 'disease', 'weather', 'harvest'].map((alertType) => (
                  <button
                    key={alertType}
                    onClick={() => testFarmingAlert(alertType)}
                    disabled={isLoading}
                    className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-50 transition-colors"
                  >
                    {alertType.charAt(0).toUpperCase() + alertType.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}