import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongoose'
import User from '@/models/User'
import jwt from 'jsonwebtoken'

export async function POST(request) {
  try {
    await dbConnect()
    
    const { name, email, password, phone, region, language } = await request.json()

    // Validate required fields
    if (!name || !email || !password || !region || !language) {
      return NextResponse.json(
        { error: 'Please provide all required fields' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      )
    }

    // Create new user
    const user = await User.create({
      name,
      email,
      password,
      phone,
      region,
      language,
    })

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.NEXTAUTH_SECRET,
      { expiresIn: '7d' }
    )

    // Remove password from response
    const userResponse = user.toJSON()

    return NextResponse.json({
      message: 'User registered successfully',
      user: userResponse,
      token,
    }, { status: 201 })

  } catch (error) {
    console.error('Registration error:', error)
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message)
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}