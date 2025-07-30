import { NextResponse } from 'next/server'
import dbConnect from '../../../lib/mongoose'
import Knowledge from '../../../models/Knowledge'

export async function GET(request) {
  try {
    await dbConnect()

    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const language = searchParams.get('language') || 'en'
    const difficulty = searchParams.get('difficulty')
    const search = searchParams.get('search')
    const featured = searchParams.get('featured')
    const limit = parseInt(searchParams.get('limit')) || 50
    const page = parseInt(searchParams.get('page')) || 1
    const skip = (page - 1) * limit

    console.log('Knowledge API - Request params:', { category, language, difficulty, search })

    // Build query
    let query = { isActive: true }

    if (category && category !== 'all') {
      // Map URL-friendly category names back to database format
      const categoryMap = {
        'modern-farming-techniques': 'Modern Farming Techniques',
        'traditional-sustainable-techniques': 'Traditional & Sustainable Techniques',
        'water-irrigation-methods': 'Water & Irrigation Methods',
        'soil-fertility-management': 'Soil & Fertility Management',
        'post-harvest-storage': 'Post-Harvest & Storage',
        'agri-tech-innovations': 'Agri-Tech Innovations'
      }
      
      query.category = categoryMap[category] || category
      console.log('Knowledge API - Category mapping:', { original: category, mapped: query.category })
    }

    if (difficulty && difficulty !== 'all') {
      query.difficulty = difficulty
    }

    if (featured === 'true') {
      query.featured = true
    }

    if (search) {
      query.$or = [
        { 'title.en': { $regex: search, $options: 'i' } },
        { 'title.hi': { $regex: search, $options: 'i' } },
        { 'summary.en': { $regex: search, $options: 'i' } },
        { 'summary.hi': { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ]
    }

    console.log('Knowledge API - Final query:', query)

    // Execute query with pagination
    const [items, total] = await Promise.all([
      Knowledge.find(query)
        .sort({ featured: -1, priority: -1, views: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Knowledge.countDocuments(query)
    ])

    console.log('Knowledge API - Results:', { itemsFound: items.length, total })

    // Transform data for response
    const transformedItems = items.map(item => ({
      id: item.id,
      category: item.category,
      subcategory: item.subcategory,
      title: item.title[language] || item.title.en,
      summary: item.summary[language] || item.summary.en,
      content: item.content?.[language] || item.content?.en,
      videoUrl: item.videoUrl,
      articleUrl: item.articleUrl,
      difficulty: item.difficulty,
      tags: item.tags,
      readTime: item.readTime,
      author: item.author,
      lastUpdated: item.lastUpdated,
      views: item.views,
      likes: item.likes,
      bookmarks: item.bookmarks,
      featured: item.featured,
      priority: item.priority,
      imageUrl: item.imageUrl
    }))

    return NextResponse.json({
      success: true,
      data: transformedItems,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })

  } catch (error) {
    console.error('Knowledge API Error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch knowledge items' },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    await dbConnect()

    const body = await request.json()
    const { action, itemId, userId } = body

    if (action === 'like') {
      await Knowledge.findOneAndUpdate(
        { id: itemId },
        { $inc: { likes: 1 } }
      )
      return NextResponse.json({ success: true, message: 'Item liked' })
    }

    if (action === 'bookmark') {
      await Knowledge.findOneAndUpdate(
        { id: itemId },
        { $inc: { bookmarks: 1 } }
      )
      return NextResponse.json({ success: true, message: 'Item bookmarked' })
    }

    if (action === 'view') {
      await Knowledge.findOneAndUpdate(
        { id: itemId },
        { $inc: { views: 1 } }
      )
      return NextResponse.json({ success: true, message: 'View recorded' })
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action' },
      { status: 400 }
    )

  } catch (error) {
    console.error('Knowledge API Error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to process request' },
      { status: 500 }
    )
  }
}