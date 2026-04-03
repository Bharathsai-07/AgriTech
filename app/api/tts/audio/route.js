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

    if (text.length > 500) {
      return NextResponse.json(
        { error: 'Text too long for audio generation. Maximum 500 characters allowed.' },
        { status: 400 }
      )
    }

    // Generate audio buffer
    const audioBuffer = await ttsService.speakToBuffer(text, {
      language,
      speed: Math.max(80, Math.min(300, speed)),
      pitch: Math.max(0, Math.min(100, pitch)),
      volume: Math.max(0, Math.min(200, volume))
    })

    // Return audio as response
    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/wav',
        'Content-Length': audioBuffer.length.toString(),
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
        'Content-Disposition': 'inline; filename="speech.wav"'
      }
    })

  } catch (error) {
    console.error('TTS Audio Error:', error)
    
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
      { error: 'Failed to generate audio', details: error.message },
      { status: 500 }
    )
  }
}