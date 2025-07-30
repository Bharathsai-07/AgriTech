'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { 
  Cloud, 
  Sun, 
  CloudRain, 
  Wind, 
  Droplets, 
  Thermometer,
  RefreshCw,
  MapPin,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Eye,
  Navigation
} from 'lucide-react'
import { useWeather } from '../hooks/useWeather'

interface WeatherWidgetProps {
  region?: string
  showForecast?: boolean
  showAlerts?: boolean
  compact?: boolean
  className?: string
}

export default function WeatherWidget({
  region = 'Maharashtra',
  showForecast = true,
  showAlerts = true,
  compact = false,
  className = ''
}: WeatherWidgetProps) {
  const { t } = useTranslation('common')
  const {
    weatherData,
    isLoading,
    error,
    getWeatherByRegion,
    getCurrentLocationWeather,
    refreshWeather,
    getFarmingAlerts,
    isSuitableForActivity
  } = useWeather()

  const [selectedRegion, setSelectedRegion] = useState(region)
  const [useCurrentLocation, setUseCurrentLocation] = useState(false)

  useEffect(() => {
    if (useCurrentLocation) {
      getCurrentLocationWeather({ showToast: false })
    } else {
      getWeatherByRegion(selectedRegion, { showToast: false })
    }
  }, [selectedRegion, useCurrentLocation])

  const handleRefresh = async () => {
    try {
      await refreshWeather({ showToast: true })
    } catch (error) {
      console.error('Failed to refresh weather:', error)
    }
  }

  const handleLocationToggle = () => {
    setUseCurrentLocation(!useCurrentLocation)
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'danger': return 'text-red-600 bg-red-100 border-red-200'
      case 'warning': return 'text-orange-600 bg-orange-100 border-orange-200'
      case 'caution': return 'text-yellow-600 bg-yellow-100 border-yellow-200'
      case 'moderate': return 'text-blue-600 bg-blue-100 border-blue-200'
      default: return 'text-green-600 bg-green-100 border-green-200'
    }
  }

  const getActivityIcon = (activity: string) => {
    switch (activity) {
      case 'irrigation': return <Droplets className="w-4 h-4" />
      case 'spraying': return <Wind className="w-4 h-4" />
      case 'harvesting': return <Sun className="w-4 h-4" />
      case 'sowing': return <Cloud className="w-4 h-4" />
      default: return <Eye className="w-4 h-4" />
    }
  }

  if (error) {
    return (
      <div className={`card ${className}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">{t('dashboard.weather.title')}</h3>
          <button
            onClick={handleRefresh}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <div className="text-center py-8">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-600 text-sm">{error}</p>
          <button
            onClick={handleRefresh}
            className="mt-2 text-sm text-red-600 hover:text-red-700 underline"
          >
            {t('dashboard.weather.tryAgain')}
          </button>
        </div>
      </div>
    )
  }

  if (isLoading || !weatherData) {
    return (
      <div className={`card ${className}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">{t('dashboard.weather.title')}</h3>
          <RefreshCw className="w-4 h-4 animate-spin text-gray-400" />
        </div>
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-200 rounded-full animate-pulse mx-auto mb-4"></div>
          <p className="text-gray-500">{t('dashboard.weather.loading')}</p>
        </div>
      </div>
    )
  }

  const { current, today, forecast, alerts } = weatherData
  const farmingAlerts = getFarmingAlerts()

  if (compact) {
    return (
      <div className={`card ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">{(current as any).icon}</div>
            <div>
              <div className="text-lg font-semibold">{(current as any).temperature}°C</div>
              <div className="text-xs text-gray-500">{(current as any).condition}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600">{(today as any).rainChance}% rain</div>
            <div className="text-xs text-gray-500">{(current as any).humidity}% humidity</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`card ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <h3 className="text-xl font-semibold text-gray-900">{t('dashboard.weather.title')}</h3>
          <button
            onClick={handleLocationToggle}
            className={`p-1 rounded ${useCurrentLocation ? 'text-primary-600' : 'text-gray-400'}`}
            title={useCurrentLocation ? t('dashboard.weather.usingCurrentLocation') : t('dashboard.weather.useCurrentLocation')}
          >
            <Navigation className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1 text-sm text-gray-500">
            <MapPin className="w-3 h-3" />
            <span>{(weatherData as any).region}</span>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Current Weather */}
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">{(current as any).icon}</div>
        <div className="text-3xl font-bold text-gray-900 mb-1">{(current as any).temperature}°C</div>
        <div className="text-gray-600 mb-2">{(current as any).condition}</div>
        <div className="flex justify-center space-x-4 text-sm text-gray-500">
          <span>H: {(today as any).maxTemp}°</span>
          <span>L: {(today as any).minTemp}°</span>
        </div>
      </div>

      {/* Weather Details */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="flex items-center space-x-2">
          <Droplets className="w-4 h-4 text-blue-500" />
          <div>
            <div className="text-sm text-gray-600">{t('dashboard.weather.humidity')}</div>
            <div className="font-medium">{(current as any).humidity}%</div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Wind className="w-4 h-4 text-gray-500" />
          <div>
            <div className="text-sm text-gray-600">{t('dashboard.weather.wind')}</div>
            <div className="font-medium">{(current as any).windSpeed} km/h</div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <CloudRain className="w-4 h-4 text-blue-500" />
          <div>
            <div className="text-sm text-gray-600">{t('dashboard.weather.rainChance')}</div>
            <div className="font-medium">{(today as any).rainChance}%</div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Thermometer className="w-4 h-4 text-red-500" />
          <div>
            <div className="text-sm text-gray-600">{t('dashboard.weather.feelsLike')}</div>
            <div className="font-medium">{(current as any).temperature}°C</div>
          </div>
        </div>
      </div>

      {/* Farming Activity Recommendations */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-900 mb-3">{t('dashboard.weather.farmingActivities')}</h4>
        <div className="grid grid-cols-2 gap-2">
          {['irrigation', 'spraying', 'harvesting', 'sowing'].map((activity) => {
            const suitability = isSuitableForActivity(activity)
            if (!suitability) return null

            return (
              <div
                key={activity}
                className={`flex items-center space-x-2 p-2 rounded-lg text-xs ${
                  suitability.suitable 
                    ? 'bg-green-50 text-green-700' 
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {getActivityIcon(activity)}
                <div>
                  <div className="font-medium">{t(`dashboard.weather.activities.${activity}`)}</div>
                  <div className="text-xs opacity-75">{suitability.reason}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Weather Alerts */}
      {showAlerts && farmingAlerts.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-900 mb-3">{t('dashboard.weather.weatherAlerts')}</h4>
          <div className="space-y-2">
            {farmingAlerts.slice(0, 2).map((alert: any, index: number) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex items-start space-x-2 p-3 rounded-lg border ${getSeverityColor(alert.severity)}`}
              >
                <span className="text-lg">{alert.icon}</span>
                <div className="flex-1">
                  <div className="text-sm font-medium">{alert.message}</div>
                  <div className="text-xs opacity-75 mt-1">{t('common.action')}: {alert.action}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* 3-Day Forecast */}
      {showForecast && (
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-3">{t('dashboard.weather.forecast')}</h4>
          <div className="space-y-2">
            {(forecast as any[]).map((day: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{day.icon}</span>
                  <div>
                    <div className="text-sm font-medium">{day.day}</div>
                    <div className="text-xs text-gray-500">{day.condition}</div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="flex items-center space-x-2 text-sm">
                    <span className="font-medium">{day.maxTemp}°</span>
                    <span className="text-gray-500">{day.minTemp}°</span>
                  </div>
                  {day.rainfall > 0 && (
                    <div className="text-xs text-blue-600">{day.rainfall}mm rain</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Last Updated */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="text-xs text-gray-500 text-center">
          {t('dashboard.weather.lastUpdated')}: {new Date((weatherData as any).lastUpdated).toLocaleTimeString()}
        </div>
      </div>
    </div>
  )
}