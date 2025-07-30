import { NextResponse } from 'next/server'

// GET - Get available TTS voices
export async function GET(request) {
  try {
    // Return a simple list of available voices
    // This is a fallback when external TTS service is unavailable
    const voices = [
      {
        id: 'en-US-1',
        name: 'English (US) - Default',
        language: 'en-US',
        gender: 'neutral'
      },
      {
        id: 'hi-IN-1',
        name: 'Hindi (India) - Default',
        language: 'hi-IN',
        gender: 'neutral'
      },
      {
        id: 'te-IN-1',
        name: 'Telugu (India) - Default',
        language: 'te-IN',
        gender: 'neutral'
      }
    ]

    return NextResponse.json({
      success: true,
      voices
    })

  } catch (error) {
    console.error('TTS voices error:', error)
    
    return NextResponse.json(
      { 
        error: 'TTS service temporarily unavailable',
        voices: [] // Return empty array as fallback
      },
      { status: 200 } // Return 200 instead of 503 to prevent errors
    )
  }
}