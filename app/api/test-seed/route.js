import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Simple test endpoint to verify seeding functionality
export async function GET(request) {
  try {
    // Test the seed endpoint
    const response = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/news/seed`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    })
    
    const result = await response.json()
    
    return NextResponse.json({
      success: true,
      message: 'Seed test completed',
      result
    })

  } catch (error) {
    console.error('Test seed error:', error)
    return NextResponse.json(
      { error: 'Test failed', details: error.message },
      { status: 500 }
    )
  }
} 