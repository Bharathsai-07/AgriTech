import { NextResponse } from 'next/server'
import ttsService from '@/lib/tts-service'

export const dynamic = 'force-dynamic'

export async function POST(request) {
  try {
    const { text, language = 'en', speed = 120, pitch = 50, volume = 100 } = await request.json()

    if (!text || text.trim().length === 0) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      )
    }

    if (text.length > 1000) {
      return NextResponse.json(
        { error: 'Text too long. Maximum 1000 characters allowed.' },
        { status: 400 }
      )
    }

    const result = await ttsService.speak(text, {
      language,
      speed: Math.max(80, Math.min(300, speed)), // Clamp speed between 80-300
      pitch: Math.max(0, Math.min(100, pitch)),   // Clamp pitch between 0-100
      volume: Math.max(0, Math.min(200, volume))  // Clamp volume between 0-200
    })

    return NextResponse.json({
      success: true,
      message: 'Text spoken successfully',
      voice: result.voice,
      settings: { language, speed, pitch, volume }
    })

  } catch (error) {
    console.error('TTS Speak Error:', error)
    
    if (error.message.includes('espeak-ng is not available')) {
      return NextResponse.json(
        { 
          error: 'Text-to-Speech service is not available on this server',
          details: 'espeak-ng is not installed or not accessible'
        },
        { status: 503 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to speak text', details: error.message },
      { status: 500 }
    )
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const alertType = searchParams.get('alert') || 'irrigation'
    const language = searchParams.get('language') || 'en'

    const result = await ttsService.speakFarmingAlert(alertType, language)

    return NextResponse.json({
      success: true,
      message: `Farming alert '${alertType}' spoken in ${language}`,
      voice: result.voice,
      alertType,
      language
    })

  } catch (error) {
    console.error('TTS Alert Error:', error)
    return NextResponse.json(
      { error: 'Failed to speak farming alert', details: error.message },
      { status: 500 }
    )
  }
}