import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongoose'
import DiseaseDetection from '@/models/DiseaseDetection'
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

// POST - Create new disease detection record
export async function POST(request) {
  try {
    await dbConnect()
    
    const userId = await verifyToken(request)
    const data = await request.json()

    const detection = await DiseaseDetection.create({
      userId,
      ...data,
    })

    return NextResponse.json({
      message: 'Disease detection record created successfully',
      detection,
    }, { status: 201 })

  } catch (error) {
    console.error('Disease detection error:', error)
    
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

// GET - Get user's disease detection history
export async function GET(request) {
  try {
    await dbConnect()
    
    const userId = await verifyToken(request)
    const { searchParams } = new URL(request.url)
    
    const page = parseInt(searchParams.get('page')) || 1
    const limit = parseInt(searchParams.get('limit')) || 10
    const skip = (page - 1) * limit

    const detections = await DiseaseDetection.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userId', 'name email')

    const total = await DiseaseDetection.countDocuments({ userId })

    return NextResponse.json({
      detections,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    }, { status: 200 })

  } catch (error) {
    console.error('Get disease detection history error:', error)
    
    if (error.message === 'No token provided' || error.message === 'Invalid token') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}