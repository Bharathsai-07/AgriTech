import { NextResponse } from 'next/server'

// Authentication is disabled - these routes return placeholder responses

export async function GET(request) {
  return NextResponse.json({
    message: 'Authentication is disabled. User profile features are not available.',
    user: null
  }, { status: 200 })
}

export async function POST(request) {
  return NextResponse.json({
    message: 'Authentication is disabled. Cannot create user profile.',
    error: 'Authentication required'
  }, { status: 401 })
}

export async function PUT(request) {
  return NextResponse.json({
    message: 'Authentication is disabled. Cannot update user profile.',
    error: 'Authentication required'
  }, { status: 401 })
}
