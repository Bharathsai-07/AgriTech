import { NextResponse } from 'next/server'
import dbConnect from '../../../../lib/mongoose'
import Knowledge from '../../../../models/Knowledge'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    await dbConnect()

    // Get categories with counts
    const categoriesWithCounts = await Knowledge.getCategoriesWithCounts()
    
    // Get popular tags
    const popularTags = await Knowledge.getPopularTags(20)
    
    // Get difficulty distribution
    const difficultyStats = await Knowledge.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$difficulty', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])

    // Get featured items count
    const featuredCount = await Knowledge.countDocuments({ 
      isActive: true, 
      featured: true 
    })

    // Get total items count
    const totalCount = await Knowledge.countDocuments({ isActive: true })

    return NextResponse.json({
      success: true,
      data: {
        categories: categoriesWithCounts,
        tags: popularTags,
        difficulty: difficultyStats,
        stats: {
          total: totalCount,
          featured: featuredCount
        }
      }
    })

  } catch (error) {
    console.error('Knowledge Categories API Error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch categories' },
      { status: 500 }
    )
  }
}