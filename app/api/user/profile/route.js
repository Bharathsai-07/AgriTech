import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongoose'
import User from '@/models/User'
import jwt from 'jsonwebtoken'

// Middleware to verify JWT token
async function verifyToken(request) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('No token provided')
  }

  const token = authHeader.substring(7)
  try {
    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET)
    return decoded.userId
  } catch (error) {
    throw new Error('Invalid token')
  }
}

// GET user profile
export async function GET(request) {
  try {
    console.log('Profile fetch attempt started')
    await dbConnect()
    console.log('Database connected for profile fetch')
    
    const userId = await verifyToken(request)
    console.log('Token verified, userId:', userId)
    
    const user = await User.findById(userId)
    if (!user) {
      console.log('User not found for ID:', userId)
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    console.log('User profile fetched successfully')
    return NextResponse.json({
      user: user.toJSON(),
    }, { status: 200 })

  } catch (error) {
    console.error('Get profile error:', error)
    console.error('Error stack:', error.stack)
    
    if (error.message === 'No token provided' || error.message === 'Invalid token') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}

// PUT update user profile
export async function PUT(request) {
  try {
    await dbConnect()
    
    const userId = await verifyToken(request)
    const updates = await request.json()

    // Remove fields that shouldn't be updated directly
    delete updates._id
    delete updates.password
    delete updates.email
    delete updates.createdAt
    delete updates.updatedAt

    const user = await User.findByIdAndUpdate(
      userId,
      updates,
      { new: true, runValidators: true }
    )

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      message: 'Profile updated successfully',
      user: user.toJSON(),
    }, { status: 200 })

  } catch (error) {
    console.error('Update profile error:', error)
    
    if (error.message === 'No token provided' || error.message === 'Invalid token') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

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