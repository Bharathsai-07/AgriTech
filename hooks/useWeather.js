import { useState, useCallback, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'

export function useWeather() {
  const { t } = useTranslation('common')
  const [weatherData, setWeatherData] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [supportedRegions, setSupportedRegions] = useState([])
  const lastFetchRef = useRef(null)

  // Load supported regions on mount
  useEffect(() => {
    loadSupportedRegions()
  }, [])

  const loadSupportedRegions = useCallback(async () => {
    try {
      const response = await fetch('/api/weather?action=regions')
      const data = await response.json()
      
      if (data.success) {
        setSupportedRegions(data.regions)
      }
    } catch (error) {
      console.error('Failed to load supported regions:', error)
    }
  }, [])

  // Get weather by region name
  const getWeatherByRegion = useCallback(async (regionName, options = {}) => {
    const { showToast = true, forceRefresh = false } = options

    // Avoid duplicate requests
    if (!forceRefresh && lastFetchRef.current === regionName && weatherData) {
      return weatherData
    }

    setIsLoading(true)
    setError(null)
    lastFetchRef.current = regionName

    try {
      const response = await fetch(`/api/weather?region=${encodeURIComponent(regionName)}`)
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch weather data')
      }

      setWeatherData(result.data)
      
      if (showToast) {
        toast.success(`Weather updated for ${regionName}`)
      }

      return result.data
    } catch (err) {
      const errorMessage = err.message || 'Failed to fetch weather data'
      setError(errorMessage)
      
      if (showToast) {
        toast.error(errorMessage)
      }
      
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [weatherData])

  // Get weather by coordinates
  const getWeatherByCoordinates = useCallback(async (lat, lon, options = {}) => {
    const { showToast = true, forceRefresh = false } = options

    const coordKey = `${lat}-${lon}`
    
    // Avoid duplicate requests
    if (!forceRefresh && lastFetchRef.current === coordKey && weatherData) {
      return weatherData
    }

    setIsLoading(true)
    setError(null)
    lastFetchRef.current = coordKey

    try {
      const response = await fetch(`/api/weather?lat=${lat}&lon=${lon}`)
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch weather data')
      }

      setWeatherData(result.data)
      
      if (showToast) {
        toast.success('Weather updated for your location')
      }

      return result.data
    } catch (err) {
      const errorMessage = err.message || 'Failed to fetch weather data'
      setError(errorMessage)
      
      if (showToast) {
        toast.error(errorMessage)
      }
      
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [weatherData])

  // Get current location weather
  const getCurrentLocationWeather = useCallback(async (options = {}) => {
    const { showToast = true, timeout = 10000 } = options

    if (!navigator.geolocation) {
      const error = 'Geolocation is not supported by this browser'
      setError(error)
      if (showToast) toast.error(error)
      throw new Error(error)
    }

    setIsLoading(true)
    setError(null)

    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        const error = 'Location request timed out'
        setError(error)
        setIsLoading(false)
        if (showToast) toast.error(error)
        reject(new Error(error))
      }, timeout)

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          clearTimeout(timeoutId)
          
          try {
            const { latitude, longitude } = position.coords
            const weather = await getWeatherByCoordinates(latitude, longitude, { showToast: false })
            
            if (showToast) {
              toast.success('Weather updated for your current location')
            }
            
            resolve(weather)
          } catch (err) {
            setError(err.message)
            if (showToast) toast.error(err.message)
            reject(err)
          }
        },
        (geoError) => {
          clearTimeout(timeoutId)
          setIsLoading(false)
          
          let errorMessage = 'Failed to get your location'
          
          switch (geoError.code) {
            case geoError.PERMISSION_DENIED:
              errorMessage = 'Location access denied. Please enable location services.'
              break
            case geoError.POSITION_UNAVAILABLE:
              errorMessage = 'Location information is unavailable.'
              break
            case geoError.TIMEOUT:
              errorMessage = 'Location request timed out.'
              break
          }
          
          setError(errorMessage)
          if (showToast) toast.error(errorMessage)
          reject(new Error(errorMessage))
        },
        {
          enableHighAccuracy: true,
          timeout: timeout - 1000, // Leave 1 second buffer
          maximumAge: 300000 // 5 minutes
        }
      )
    })
  }, [getWeatherByCoordinates])

  // Refresh current weather data
  const refreshWeather = useCallback(async (options = {}) => {
    if (!weatherData) {
      toast.error('No weather data to refresh')
      return
    }

    const { showToast = true } = options

    try {
      if (weatherData.region && supportedRegions.includes(weatherData.region)) {
        return await getWeatherByRegion(weatherData.region, { showToast, forceRefresh: true })
      } else {
        // Try to refresh using current location
        return await getCurrentLocationWeather({ showToast })
      }
    } catch (error) {
      console.error('Failed to refresh weather:', error)
      throw error
    }
  }, [weatherData, supportedRegions, getWeatherByRegion, getCurrentLocationWeather])

  // Get weather alerts for farming
  const getFarmingAlerts = useCallback(() => {
    if (!weatherData || !weatherData.alerts) {
      return []
    }

    return weatherData.alerts.filter(alert => 
      ['heat', 'cold', 'heavy_rain', 'drought', 'strong_wind'].includes(alert.type)
    )
  }, [weatherData])

  // Check if weather is suitable for farming activities
  const isSuitableForActivity = useCallback((activity) => {
    if (!weatherData) return null

    const { current, today } = weatherData
    const alerts = getFarmingAlerts()

    const conditions = {
      irrigation: {
        suitable: current.temperature < 35 && today.rainChance < 70 && current.windSpeed < 20,
        reason: current.temperature >= 35 ? t('dashboard.weather.conditions.tooHot') : 
                today.rainChance >= 70 ? 'Rain expected' :
                current.windSpeed >= 20 ? t('dashboard.weather.conditions.tooWindy') : t('dashboard.weather.conditions.goodConditions')
      },
      spraying: {
        suitable: current.windSpeed < 10 && today.rainChance < 30 && current.temperature < 30,
        reason: current.windSpeed >= 10 ? t('dashboard.weather.conditions.tooWindy') :
                today.rainChance >= 30 ? 'Rain expected' :
                current.temperature >= 30 ? t('dashboard.weather.conditions.tooHot') : t('dashboard.weather.conditions.goodConditions')
      },
      harvesting: {
        suitable: today.rainChance < 20 && current.windSpeed < 25 && alerts.length === 0,
        reason: today.rainChance >= 20 ? 'Rain expected' :
                current.windSpeed >= 25 ? t('dashboard.weather.conditions.tooWindy') :
                alerts.length > 0 ? 'Weather alerts active' : t('dashboard.weather.conditions.goodConditions')
      },
      sowing: {
        suitable: current.temperature > 15 && current.temperature < 35 && current.humidity > 40,
        reason: current.temperature <= 15 ? t('dashboard.weather.conditions.tooCold') :
                current.temperature >= 35 ? t('dashboard.weather.conditions.tooHot') :
                current.humidity <= 40 ? 'Too dry' : t('dashboard.weather.conditions.goodConditions')
      }
    }

    return conditions[activity] || null
  }, [weatherData, getFarmingAlerts])

  return {
    weatherData,
    isLoading,
    error,
    supportedRegions,
    getWeatherByRegion,
    getWeatherByCoordinates,
    getCurrentLocationWeather,
    refreshWeather,
    getFarmingAlerts,
    isSuitableForActivity,
    clearError: () => setError(null)
  }
}