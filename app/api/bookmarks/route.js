import { NextResponse } from 'next/server'
import dbConnect from '../../../lib/mongoose'
import Bookmark from '../../../models/Bookmark'
import jwt from 'jsonwebtoken'
import User from '../../../models/User'

// Helper function to get user from token
async function getUserFromToken(request) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }

  const token = authHeader.substring(7)
  try {
    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET || 'fallback-secret')
    const user = await User.findById(decoded.userId).select('_id name email')
    return user
  } catch (error) {
    console.error('Token verification error:', error)
    return null
  }
}

export async function GET(request) {
  try {
    await dbConnect()

    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const itemType = searchParams.get('itemType')
    const limit = parseInt(searchParams.get('limit')) || 50

    let query = { 
      userId: user._id,
      isActive: true 
    }

    if (itemType) {
      query.itemType = itemType
    }

    const bookmarks = await Bookmark.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean()

    return NextResponse.json({
      success: true,
      data: bookmarks
    })

  } catch (error) {
    console.error('Bookmarks GET Error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch bookmarks' },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    await dbConnect()

    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { itemType, itemId, title, description, url, imageUrl, category, tags } = body

    // Validate required fields
    if (!itemType || !itemId || !title) {
      return NextResponse.json(
        { success: false, error: 'itemType, itemId, and title are required' },
        { status: 400 }
      )
    }

    // Check if bookmark already exists
    const existingBookmark = await Bookmark.findOne({
      userId: user._id,
      itemType,
      itemId
    })

    if (existingBookmark) {
      // Toggle bookmark - remove if exists
      await Bookmark.findByIdAndDelete(existingBookmark._id)
      return NextResponse.json({
        success: true,
        message: 'Bookmark removed',
        bookmarked: false
      })
    } else {
      // Create new bookmark
      const bookmark = new Bookmark({
        userId: user._id,
        itemType,
        itemId,
        title,
        description,
        url,
        imageUrl,
        category,
        tags: tags || []
      })

      await bookmark.save()

      return NextResponse.json({
        success: true,
        message: 'Bookmark added',
        bookmarked: true,
        data: bookmark
      })
    }

  } catch (error) {
    console.error('Bookmarks POST Error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to process bookmark' },
      { status: 500 }
    )
  }
}

export async function DELETE(request) {
  try {
    await dbConnect()

    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const itemType = searchParams.get('itemType')
    const itemId = searchParams.get('itemId')

    if (!itemType || !itemId) {
      return NextResponse.json(
        { success: false, error: 'itemType and itemId are required' },
        { status: 400 }
      )
    }

    const result = await Bookmark.findOneAndDelete({
      userId: user._id,
      itemType,
      itemId
    })

    if (!result) {
      return NextResponse.json(
        { success: false, error: 'Bookmark not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Bookmark removed'
    })

  } catch (error) {
    console.error('Bookmarks DELETE Error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to remove bookmark' },
      { status: 500 }
    )
  }
}