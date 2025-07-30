import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongoose'
import Scheme from '@/models/Scheme'

// GET - Get government schemes
export async function GET(request) {
  try {
    await dbConnect()
    
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const type = searchParams.get('type')
    const region = searchParams.get('region')
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page')) || 1
    const limit = parseInt(searchParams.get('limit')) || 10

    // Build query
    let query = {}
    
    if (category && category !== 'all') {
      query.category = category
    }
    
    if (type && type !== 'all') {
      query.type = type
    }
    
    if (region && region !== 'All Regions') {
      query.region = region
    }
    
    if (status && status !== 'all') {
      query.status = status
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ]
    }

    const schemes = await Scheme.find(query)
      .sort({ status: 1, createdAt: -1 }) // Active schemes first
      .limit(limit)
      .skip((page - 1) * limit)

    const total = await Scheme.countDocuments(query)

    return NextResponse.json({
      success: true,
      schemes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })

  } catch (error) {
    console.error('Get schemes error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch schemes', details: error.message },
      { status: 500 }
    )
  }
}

// POST - Create scheme (admin only)
export async function POST(request) {
  try {
    await dbConnect()
    
    const schemeData = await request.json()
    
    // Validate required fields
    const requiredFields = ['name', 'description', 'type', 'category', 'amount', 'eligibility', 'documents']
    for (const field of requiredFields) {
      if (!schemeData[field]) {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 }
        )
      }
    }

    // Set default values
    schemeData.region = schemeData.region || 'National'
    schemeData.status = schemeData.status || 'active'
    schemeData.language = schemeData.language || 'en'

    const scheme = await Scheme.create(schemeData)

    return NextResponse.json({
      success: true,
      message: 'Scheme created successfully',
      scheme
    }, { status: 201 })

  } catch (error) {
    console.error('Create scheme error:', error)
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message)
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create scheme', details: error.message },
      { status: 500 }
    )
  }
}