'use client'

import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Languages, Globe, Trash2, BarChart3, RefreshCw } from 'lucide-react'
import { useTranslate } from '../hooks/useTranslate'

export default function TranslationSettings() {
  const { t, i18n } = useTranslation()
  const { 
    translate, 
    isLoading, 
    isAvailable, 
    supportedLanguages, 
    checkAvailability,
    getStats,
    clearCache,
    cacheSize,
    farmingPhrases
  } = useTranslate()
  
  const [settings, setSettings] = useState({
    autoTranslate: false,
    preferredLanguage: i18n.language || 'hi',
    translateNews: true,
    translateSchemes: true,
    translateChatbot: true,
    showOriginal: true
  })

  const [stats, setStats] = useState(null)
  const [testText, setTestText] = useState('Your crops need irrigation')
  const [testResult, setTestResult] = useState('')

  useEffect(() => {
    checkAvailability()
    loadStats()
    
    // Load saved settings from localStorage
    const savedSettings = localStorage.getItem('translation-settings')
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings))
    }
  }, [checkAvailability])

  const loadStats = async () => {
    const statsData = await getStats()
    setStats(statsData)
  }

  const handleSettingChange = (key: string, value: boolean | string) => {
    const newSettings = { ...settings, [key]: value }
    setSettings(newSettings)
    
    // Save to localStorage
    localStorage.setItem('translation-settings', JSON.stringify(newSettings))
  }

  const testTranslation = async () => {
    if (!testText) return
    
    const result = await translate(testText, {
      fromLang: 'en',
      toLang: settings.preferredLanguage,
      showToast: true
    })
    
    setTestResult(result)
  }

  const handleClearCache = () => {
    clearCache()
    loadStats()
  }

  if (isAvailable === false) {
    return (
      <div className="card">
        <div className="flex items-center space-x-3 mb-4">
          <Languages className="w-6 h-6 text-gray-400" />
          <h3 className="text-xl font-semibold text-gray-900">Translation Service</h3>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800 text-sm">
            Translation service is not available. This may be due to rate limits or service downtime.
          </p>
          <button
            onClick={checkAvailability}
            className="mt-2 text-sm text-yellow-700 hover:text-yellow-800 underline"
          >
            Check again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Translation Settings */}
      <div className="card">
        <div className="flex items-center space-x-3 mb-6">
          <Languages className="w-6 h-6 text-primary-600" />
          <h3 className="text-xl font-semibold text-gray-900">Translation Settings</h3>
          {isAvailable && (
            <div className="flex items-center space-x-1 text-green-600">
              <Globe className="w-4 h-4" />
              <span className="text-sm">Available</span>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {/* Preferred Language */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Preferred Translation Language
            </label>
            <select
              value={settings.preferredLanguage}
              onChange={(e) => handleSettingChange('preferredLanguage', e.target.value)}
              className="input-field"
            >
              <option value="hi">हिंदी (Hindi)</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="bn">বাংলা (Bengali)</option>
              <option value="mr">मराठी (Marathi)</option>
              <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
              <option value="en">English</option>
            </select>
          </div>

          {/* Auto-translate Setting */}
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Auto-translate Content
              </label>
              <p className="text-xs text-gray-500">
                Automatically translate news and schemes to your preferred language
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoTranslate}
                onChange={(e) => handleSettingChange('autoTranslate', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
            </label>
          </div>

          {/* Feature-specific settings */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-gray-900">Translation Features</h4>
            
            {[
              { key: 'translateNews', label: 'News Articles', desc: 'Translate news titles and summaries' },
              { key: 'translateSchemes', label: 'Government Schemes', desc: 'Translate scheme names and descriptions' },
              { key: 'translateChatbot', label: 'Chatbot Responses', desc: 'Translate AI chatbot replies' },
              { key: 'showOriginal', label: 'Show Original Text', desc: 'Always show original text alongside translation' }
            ].map((feature) => (
              <div key={feature.key} className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    {feature.label}
                  </label>
                  <p className="text-xs text-gray-500">{feature.desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings[feature.key as keyof typeof settings] as boolean}
                    onChange={(e) => handleSettingChange(feature.key, e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Test Translation */}
      <div className="card">
        <h4 className="text-lg font-medium text-gray-900 mb-4">Test Translation</h4>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Text to Translate
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={testText}
                onChange={(e) => setTestText(e.target.value)}
                placeholder="Enter text to translate..."
                className="flex-1 input-field"
              />
              <button
                onClick={testTranslation}
                disabled={isLoading || !testText}
                className="btn-primary flex items-center space-x-2 disabled:opacity-50"
              >
                <Languages className="w-4 h-4" />
                <span>Translate</span>
              </button>
            </div>
          </div>

          {testResult && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="text-xs text-blue-600 font-medium mb-1">
                Translated to {settings.preferredLanguage.toUpperCase()}:
              </div>
              <div className="text-sm text-blue-800">{testResult}</div>
            </div>
          )}

          {/* Quick test phrases */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quick Test Phrases
            </label>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(farmingPhrases.alerts).slice(0, 4).map((phrase, index) => (
                <button
                  key={index}
                  onClick={() => setTestText(phrase)}
                  className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg text-left transition-colors"
                >
                  {phrase}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Statistics and Cache */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-medium text-gray-900">Translation Statistics</h4>
          <button
            onClick={loadStats}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-600">{cacheSize}</div>
            <div className="text-xs text-gray-500">Cached Translations</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {(stats as any)?.rateLimitRemaining || 0}
            </div>
            <div className="text-xs text-gray-500">Requests Remaining</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {supportedLanguages.length}
            </div>
            <div className="text-xs text-gray-500">Supported Languages</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {(stats as any)?.requestCount || 0}
            </div>
            <div className="text-xs text-gray-500">Requests Used</div>
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t">
          <div className="text-sm text-gray-600">
            Cache helps reduce API calls and improves performance
          </div>
          <button
            onClick={handleClearCache}
            className="flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear Cache</span>
          </button>
        </div>
      </div>
    </div>
  )
}