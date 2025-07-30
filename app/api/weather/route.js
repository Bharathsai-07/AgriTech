import { NextResponse } from 'next/server'
import weatherService from '@/lib/weather-service'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const region = searchParams.get('region')
    const lat = searchParams.get('lat')
    const lon = searchParams.get('lon')
    const action = searchParams.get('action')

    // Get supported regions
    if (action === 'regions') {
      const regions = weatherService.getSupportedRegions()
      return NextResponse.json({
        success: true,
        regions,
        total: regions.length
      })
    }

    // Get cache statistics
    if (action === 'stats') {
      const stats = weatherService.getCacheStats()
      return NextResponse.json({
        success: true,
        stats
      })
    }

    // Clear cache
    if (action === 'clear-cache') {
      weatherService.clearCache()
      return NextResponse.json({
        success: true,
        message: 'Weather cache cleared'
      })
    }

    let weatherData

    // Get weather by region name
    if (region) {
      weatherData = await weatherService.getWeatherByRegion(region)
    }
    // Get weather by coordinates
    else if (lat && lon) {
      const latitude = parseFloat(lat)
      const longitude = parseFloat(lon)
      
      if (isNaN(latitude) || isNaN(longitude)) {
        return NextResponse.json(
          { error: 'Invalid coordinates. Latitude and longitude must be numbers.' },
          { status: 400 }
        )
      }

      if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
        return NextResponse.json(
          { error: 'Coordinates out of range. Latitude: -90 to 90, Longitude: -180 to 180.' },
          { status: 400 }
        )
      }

      weatherData = await weatherService.getWeatherByCoordinates(latitude, longitude)
    }
    else {
      return NextResponse.json(
        { 
          error: 'Missing parameters. Provide either region name or lat/lon coordinates.',
          examples: {
            byRegion: '/api/weather?region=Maharashtra',
            byCoordinates: '/api/weather?lat=19.7515&lon=75.7139',
            regions: '/api/weather?action=regions'
          }
        },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      data: weatherData,
      source: 'Open-Meteo API',
      cached: true // Will be true if served from cache
    })

  } catch (error) {
    console.error('Weather API Error:', error)
    
    if (error.message.includes('not supported')) {
      return NextResponse.json(
        { 
          error: 'Region not supported',
          details: error.message,
          supportedRegions: weatherService.getSupportedRegions()
        },
        { status: 400 }
      )
    }

    if (error.message.includes('Weather API error')) {
      return NextResponse.json(
        { 
          error: 'Weather service temporarily unavailable',
          details: 'Please try again in a few minutes'
        },
        { status: 503 }
      )
    }

    return NextResponse.json(
      { 
        error: 'Failed to fetch weather data',
        details: error.message 
      },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    const { action } = await request.json()

    if (action === 'current-location') {
      // This would typically be handled on the frontend using navigator.geolocation
      // But we can provide instructions
      return NextResponse.json({
        success: true,
        message: 'Use navigator.geolocation on frontend to get current location',
        example: `
          navigator.geolocation.getCurrentPosition(async (position) => {
            const { latitude, longitude } = position.coords
            const response = await fetch(\`/api/weather?lat=\${latitude}&lon=\${longitude}\`)
            const data = await response.json()
          })
        `
      })
    }

    return NextResponse.json(
      { error: 'Invalid action. Supported actions: current-location' },
      { status: 400 }
    )

  } catch (error) {
    console.error('Weather POST API Error:', error)
    return NextResponse.json(
      { error: 'Failed to process request', details: error.message },
      { status: 500 }
    )
  }
}