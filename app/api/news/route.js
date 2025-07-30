import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongoose'
import News from '@/models/News'

// GET - Get news articles (hybrid: live API + database)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const source = searchParams.get('source') || 'hybrid' // 'live', 'db', or 'hybrid'
    const category = searchParams.get('category')
    const region = searchParams.get('region')
    const language = searchParams.get('language') || 'en'
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page')) || 1
    const limit = parseInt(searchParams.get('limit')) || 10

    // If requesting live news or hybrid, fetch from NewsData.io
    if (source === 'live' || source === 'hybrid') {
      try {
        const liveNews = await fetchLiveNews({ category, language, search, limit })
        
        if (source === 'live') {
          return NextResponse.json({
            success: true,
            news: liveNews,
            source: 'live',
            pagination: { page: 1, limit, total: liveNews.length }
          })
        }
        
        // For hybrid, combine with database news
        await dbConnect()
        const dbNews = await fetchDatabaseNews({ category, region, language, search, page, limit: Math.max(1, limit - liveNews.length) })
        
        const combinedNews = [...liveNews, ...dbNews.news]
        
        return NextResponse.json({
          success: true,
          news: combinedNews,
          source: 'hybrid',
          pagination: {
            page,
            limit,
            total: liveNews.length + dbNews.total,
            pages: Math.ceil((liveNews.length + dbNews.total) / limit)
          }
        })
        
      } catch (liveError) {
        console.warn('Live news fetch failed, falling back to database:', liveError.message)
        // Fall back to database only
      }
    }

    // Database-only news
    await dbConnect()
    const dbResult = await fetchDatabaseNews({ category, region, language, search, page, limit })
    
    return NextResponse.json({
      success: true,
      news: dbResult.news,
      source: 'database',
      pagination: dbResult.pagination
    })

  } catch (error) {
    console.error('Get news error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch news', details: error.message },
      { status: 500 }
    )
  }
}

// Fetch live news from NewsData.io API
async function fetchLiveNews({ category, language, search, limit }) {
  if (!process.env.NEWSDATA_API_KEY) {
    throw new Error('NewsData API key not configured')
  }

  const params = new URLSearchParams({
    apikey: process.env.NEWSDATA_API_KEY,
    country: 'in',
    language: language === 'hi' ? 'hi' : 'en',
    size: Math.min(limit || 10, 10).toString() // NewsData.io max 10 per request
  })

  // Add category mapping
  if (category && category !== 'all') {
    const categoryMap = {
      'central': 'politics',
      'state': 'politics', 
      'market': 'business',
      'weather': 'environment',
      'technology': 'technology'
    }
    params.append('category', categoryMap[category] || 'general')
  } else {
    params.append('category', 'general')
  }

  // Add search query
  if (search) {
    params.append('q', `${search} agriculture farming crops`)
  } else {
    params.append('q', 'agriculture farming crops india')
  }

  const url = `https://newsdata.io/api/1/news?${params}`
  
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Smart-Agri-Assistant/1.0'
    }
  })

  if (!response.ok) {
    throw new Error(`NewsData API error: ${response.status} ${response.statusText}`)
  }

  const data = await response.json()
  
  if (data.status !== 'success') {
    throw new Error(`NewsData API error: ${data.message || 'Unknown error'}`)
  }

  // Transform NewsData.io format to our format
  return (data.results || []).map(article => ({
    _id: `live_${article.article_id || Date.now()}`,
    title: article.title,
    summary: article.description || article.content?.substring(0, 200) + '...' || 'No description available',
    content: article.content || article.description || '',
    category: mapNewsDataCategory(article.category?.[0]),
    region: 'National',
    source: {
      name: article.source_id || 'News Source',
      url: article.link
    },
    publishDate: new Date(article.pubDate),
    priority: 'medium',
    tags: article.keywords || [],
    language: article.language || language,
    imageUrl: article.image_url,
    isActive: true,
    views: 0,
    likes: 0
  }))
}

// Fetch news from database
async function fetchDatabaseNews({ category, region, language, search, page, limit }) {
  let query = { isActive: true }
  
  if (category && category !== 'all') {
    query.category = category
  }
  
  if (region && region !== 'All Regions') {
    query.region = region
  }
  
  if (language && language !== 'all') {
    query.language = language
  }
  
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { summary: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } }
    ]
  }

  const news = await News.find(query)
    .sort({ publishDate: -1, priority: -1 })
    .limit(limit)
    .skip((page - 1) * limit)

  const total = await News.countDocuments(query)

  return {
    news,
    total,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  }
}

// Map NewsData.io categories to our categories
function mapNewsDataCategory(newsDataCategory) {
  const categoryMap = {
    'politics': 'central',
    'business': 'market',
    'environment': 'weather',
    'technology': 'technology',
    'general': 'central'
  }
  
  return categoryMap[newsDataCategory] || 'central'
}

// POST - Create news article (admin only)
export async function POST(request) {
  try {
    await dbConnect()
    
    const newsData = await request.json()
    
    // Validate required fields
    const requiredFields = ['title', 'summary', 'content', 'category', 'source']
    for (const field of requiredFields) {
      if (!newsData[field]) {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 }
        )
      }
    }

    // Set default values
    newsData.publishDate = newsData.publishDate || new Date()
    newsData.region = newsData.region || 'National'
    newsData.language = newsData.language || 'en'
    newsData.priority = newsData.priority || 'medium'

    const news = await News.create(newsData)

    return NextResponse.json({
      success: true,
      message: 'News article created successfully',
      news
    }, { status: 201 })

  } catch (error) {
    console.error('Create news error:', error)
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message)
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create news article', details: error.message },
      { status: 500 }
    )
  }
}