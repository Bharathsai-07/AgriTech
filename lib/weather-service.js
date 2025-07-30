// Open-Meteo Weather API integration for Smart Agri Assistant
const OPEN_METEO_BASE_URL = 'https://api.open-meteo.com/v1'

// Weather code mapping for better descriptions
const WEATHER_CODES = {
  0: { description: 'Clear sky', icon: '☀️', severity: 'good' },
  1: { description: 'Mainly clear', icon: '🌤️', severity: 'good' },
  2: { description: 'Partly cloudy', icon: '⛅', severity: 'good' },
  3: { description: 'Overcast', icon: '☁️', severity: 'moderate' },
  45: { description: 'Fog', icon: '🌫️', severity: 'moderate' },
  48: { description: 'Depositing rime fog', icon: '🌫️', severity: 'moderate' },
  51: { description: 'Light drizzle', icon: '🌦️', severity: 'moderate' },
  53: { description: 'Moderate drizzle', icon: '🌦️', severity: 'moderate' },
  55: { description: 'Dense drizzle', icon: '🌧️', severity: 'caution' },
  61: { description: 'Slight rain', icon: '🌧️', severity: 'moderate' },
  63: { description: 'Moderate rain', icon: '🌧️', severity: 'caution' },
  65: { description: 'Heavy rain', icon: '⛈️', severity: 'warning' },
  71: { description: 'Slight snow', icon: '🌨️', severity: 'caution' },
  73: { description: 'Moderate snow', icon: '❄️', severity: 'warning' },
  75: { description: 'Heavy snow', icon: '❄️', severity: 'warning' },
  95: { description: 'Thunderstorm', icon: '⛈️', severity: 'warning' },
  96: { description: 'Thunderstorm with hail', icon: '⛈️', severity: 'danger' },
  99: { description: 'Heavy thunderstorm with hail', icon: '⛈️', severity: 'danger' }
}

// Indian agricultural regions with coordinates
const AGRICULTURAL_REGIONS = {
  'Maharashtra': { lat: 19.7515, lon: 75.7139, timezone: 'Asia/Kolkata' },
  'Punjab': { lat: 31.1471, lon: 75.3412, timezone: 'Asia/Kolkata' },
  'Haryana': { lat: 29.0588, lon: 76.0856, timezone: 'Asia/Kolkata' },
  'Uttar Pradesh': { lat: 26.8467, lon: 80.9462, timezone: 'Asia/Kolkata' },
  'Rajasthan': { lat: 27.0238, lon: 74.2179, timezone: 'Asia/Kolkata' },
  'Gujarat': { lat: 23.0225, lon: 72.5714, timezone: 'Asia/Kolkata' },
  'Madhya Pradesh': { lat: 22.9734, lon: 78.6569, timezone: 'Asia/Kolkata' },
  'Karnataka': { lat: 15.3173, lon: 75.7139, timezone: 'Asia/Kolkata' },
  'Andhra Pradesh': { lat: 15.9129, lon: 79.7400, timezone: 'Asia/Kolkata' },
  'Telangana': { lat: 18.1124, lon: 79.0193, timezone: 'Asia/Kolkata' },
  'Tamil Nadu': { lat: 11.1271, lon: 78.6569, timezone: 'Asia/Kolkata' },
  'West Bengal': { lat: 22.9868, lon: 87.8550, timezone: 'Asia/Kolkata' },
  'Bihar': { lat: 25.0961, lon: 85.3131, timezone: 'Asia/Kolkata' }
}

class WeatherService {
  constructor() {
    this.cache = new Map()
    this.cacheTimeout = 10 * 60 * 1000 // 10 minutes
  }

  generateCacheKey(lat, lon, type) {
    return `${lat}-${lon}-${type}`
  }

  isValidCache(cacheEntry) {
    return cacheEntry && (Date.now() - cacheEntry.timestamp) < this.cacheTimeout
  }

  async getCurrentWeather(lat, lon, region = null) {
    const cacheKey = this.generateCacheKey(lat, lon, 'current')
    const cached = this.cache.get(cacheKey)
    
    if (this.isValidCache(cached)) {
      return cached.data
    }

    try {
      const timezone = region && AGRICULTURAL_REGIONS[region] 
        ? AGRICULTURAL_REGIONS[region].timezone 
        : 'auto'

      const url = `${OPEN_METEO_BASE_URL}/forecast?` + new URLSearchParams({
        latitude: lat,
        longitude: lon,
        current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m',
        hourly: 'temperature_2m,precipitation_probability,weather_code',
        daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code',
        timezone: timezone,
        forecast_days: 3
      })

      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`)
      }

      const data = await response.json()
      
      const weatherInfo = this.parseCurrentWeather(data, region)
      
      // Cache the result
      this.cache.set(cacheKey, {
        data: weatherInfo,
        timestamp: Date.now()
      })

      return weatherInfo
    } catch (error) {
      console.error('Weather fetch error:', error)
      throw new Error(`Failed to fetch weather data: ${error.message}`)
    }
  }

  parseCurrentWeather(data, region) {
    const current = data.current
    const daily = data.daily
    const hourly = data.hourly

    const weatherCode = current.weather_code
    const weatherInfo = WEATHER_CODES[weatherCode] || WEATHER_CODES[0]

    // Get today's forecast
    const todayMax = daily.temperature_2m_max[0]
    const todayMin = daily.temperature_2m_min[0]
    const todayRain = daily.precipitation_sum[0]

    // Get next 6 hours precipitation probability
    const next6HoursRain = hourly.precipitation_probability.slice(0, 6)
    const avgRainChance = next6HoursRain.reduce((a, b) => a + b, 0) / next6HoursRain.length

    return {
      region: region || 'Unknown',
      current: {
        temperature: Math.round(current.temperature_2m),
        humidity: Math.round(current.relative_humidity_2m),
        precipitation: current.precipitation || 0,
        windSpeed: Math.round(current.wind_speed_10m),
        windDirection: current.wind_direction_10m,
        weatherCode: weatherCode,
        condition: weatherInfo.description,
        icon: weatherInfo.icon,
        severity: weatherInfo.severity
      },
      today: {
        maxTemp: Math.round(todayMax),
        minTemp: Math.round(todayMin),
        rainfall: Math.round(todayRain * 10) / 10,
        rainChance: Math.round(avgRainChance)
      },
      forecast: this.parseForecast(daily),
      alerts: this.generateFarmingAlerts(current, daily, weatherInfo),
      lastUpdated: new Date().toISOString()
    }
  }

  parseForecast(daily) {
    return daily.temperature_2m_max.slice(0, 3).map((maxTemp, index) => {
      const weatherCode = daily.weather_code[index]
      const weatherInfo = WEATHER_CODES[weatherCode] || WEATHER_CODES[0]
      
      return {
        day: index === 0 ? 'Today' : index === 1 ? 'Tomorrow' : 'Day After',
        maxTemp: Math.round(maxTemp),
        minTemp: Math.round(daily.temperature_2m_min[index]),
        rainfall: Math.round(daily.precipitation_sum[index] * 10) / 10,
        condition: weatherInfo.description,
        icon: weatherInfo.icon,
        severity: weatherInfo.severity
      }
    })
  }

  generateFarmingAlerts(current, daily, weatherInfo) {
    const alerts = []

    // Temperature alerts
    if (current.temperature_2m > 40) {
      alerts.push({
        type: 'heat',
        severity: 'warning',
        message: 'Extreme heat warning! Increase irrigation and provide shade for crops.',
        icon: '🌡️',
        action: 'irrigation'
      })
    } else if (current.temperature_2m < 5) {
      alerts.push({
        type: 'cold',
        severity: 'warning',
        message: 'Cold wave alert! Protect sensitive crops from frost damage.',
        icon: '❄️',
        action: 'protection'
      })
    }

    // Rainfall alerts
    const todayRain = daily.precipitation_sum[0]
    if (todayRain > 50) {
      alerts.push({
        type: 'heavy_rain',
        severity: 'warning',
        message: 'Heavy rainfall expected! Ensure proper drainage and avoid field operations.',
        icon: '⛈️',
        action: 'drainage'
      })
    } else if (todayRain > 20) {
      alerts.push({
        type: 'moderate_rain',
        severity: 'moderate',
        message: 'Moderate rainfall expected. Good for irrigation but monitor soil moisture.',
        icon: '🌧️',
        action: 'monitor'
      })
    }

    // Wind alerts
    if (current.wind_speed_10m > 25) {
      alerts.push({
        type: 'strong_wind',
        severity: 'caution',
        message: 'Strong winds expected! Secure loose structures and avoid spraying.',
        icon: '💨',
        action: 'secure'
      })
    }

    // Humidity alerts
    if (current.relative_humidity_2m > 85) {
      alerts.push({
        type: 'high_humidity',
        severity: 'moderate',
        message: 'High humidity levels. Monitor crops for fungal diseases.',
        icon: '💧',
        action: 'monitor'
      })
    }

    // Drought conditions
    const weeklyRain = daily.precipitation_sum.slice(0, 7).reduce((a, b) => a + b, 0)
    if (weeklyRain < 5 && current.temperature_2m > 35) {
      alerts.push({
        type: 'drought',
        severity: 'warning',
        message: 'Drought conditions detected. Increase irrigation frequency.',
        icon: '🏜️',
        action: 'irrigation'
      })
    }

    return alerts
  }

  async getWeatherByRegion(regionName) {
    const region = AGRICULTURAL_REGIONS[regionName]
    if (!region) {
      throw new Error(`Region ${regionName} not supported`)
    }

    return await this.getCurrentWeather(region.lat, region.lon, regionName)
  }

  async getWeatherByCoordinates(lat, lon) {
    return await this.getCurrentWeather(lat, lon)
  }

  // Get user's location weather
  async getCurrentLocationWeather() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'))
        return
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords
            const weather = await this.getCurrentWeather(latitude, longitude)
            resolve(weather)
          } catch (error) {
            reject(error)
          }
        },
        (error) => {
          reject(new Error(`Geolocation error: ${error.message}`))
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      )
    })
  }

  getSupportedRegions() {
    return Object.keys(AGRICULTURAL_REGIONS)
  }

  clearCache() {
    this.cache.clear()
  }

  getCacheStats() {
    return {
      size: this.cache.size,
      timeout: this.cacheTimeout / 1000 / 60 // in minutes
    }
  }
}

// Singleton instance
const weatherService = new WeatherService()

export default weatherService