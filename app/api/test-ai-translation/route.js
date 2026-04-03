import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const language = searchParams.get('lang') || 'te'
    
    // Simulate an AI response about farming
    const aiResponse = "For growing tomatoes, you need well-drained soil with good organic matter. Plant seeds in June-July for Kharif season. Maintain proper spacing of 60-75 cm between plants. Water regularly but avoid waterlogging. Apply NPK fertilizer based on soil test results. Monitor for pests like aphids and diseases like blight. Harvest when fruits are firm and fully colored."
    
    console.log(`🧪 Testing AI response translation to ${language}`)
    console.log(`📝 Original AI response: ${aiResponse}`)
    
    // Test our translation service
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const response = await fetch(`${baseUrl}/api/simple-translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: aiResponse,
        target: language
      })
    })
    
    if (!response.ok) {
      throw new Error(`Translation API failed: ${response.status}`)
    }
    
    const data = await response.json()
    console.log(`✅ Translation result: ${data.translatedText}`)
    
    return NextResponse.json({
      success: true,
      original: aiResponse,
      translated: data.translatedText,
      language: language,
      service: data.service,
      message: 'AI response translation test completed'
    })
    
  } catch (error) {
    console.error('AI translation test error:', error)
    return NextResponse.json(
      { error: 'Test failed', details: error.message },
      { status: 500 }
    )
  }
}