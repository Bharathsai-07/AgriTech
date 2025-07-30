// Simple Knowledge Seeding Script
require('dotenv').config({ path: '.env.local' })
const mongoose = require('mongoose')
const fs = require('fs')
const path = require('path')

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI not found in environment variables')
  process.exit(1)
}

// Knowledge Schema
const KnowledgeSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  subcategory: { type: String },
  title: {
    en: { type: String, required: true },
    hi: { type: String }
  },
  summary: {
    en: { type: String, required: true },
    hi: { type: String }
  },
  content: {
    en: { type: String },
    hi: { type: String }
  },
  videoUrl: { type: String },
  articleUrl: { type: String },
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  tags: [String],
  readTime: { type: Number, default: 5 },
  author: { type: String, default: 'Smart Agri Team' },
  lastUpdated: { type: Date, default: Date.now },
  sourceType: { type: String, default: 'seeded' },
  isActive: { type: Boolean, default: true },
  views: { type: Number, default: 0 },
  likes: { type: Number, default: 0 },
  bookmarks: { type: Number, default: 0 },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  featured: { type: Boolean, default: false }
}, { timestamps: true })

const Knowledge = mongoose.model('Knowledge', KnowledgeSchema)

// Helper functions
function determineDifficulty(summary, id) {
  const advancedKeywords = ['AI', 'IoT', 'blockchain', 'precision', 'automation', 'sensors']
  const intermediateKeywords = ['system', 'technology', 'management', 'control']
  
  const text = (summary + ' ' + id).toLowerCase()
  
  if (advancedKeywords.some(keyword => text.includes(keyword.toLowerCase()))) {
    return 'advanced'
  } else if (intermediateKeywords.some(keyword => text.includes(keyword.toLowerCase()))) {
    return 'intermediate'
  }
  return 'beginner'
}

function extractTags(summary) {
  const commonTags = ['water-saving', 'efficiency', 'sustainable', 'organic', 'technology', 'irrigation', 'soil health', 'pest control']
  const extractedTags = []
  const text = summary.toLowerCase()
  
  commonTags.forEach(tag => {
    if (text.includes(tag.replace('-', ' '))) {
      extractedTags.push(tag)
    }
  })
  
  return extractedTags
}

async function seedKnowledge() {
  try {
    console.log('🌱 Starting Knowledge Hub seeding...')
    
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    // Read knowledge data
    const knowledgeDataPath = path.join(__dirname, '../knowledge.json')
    const rawData = fs.readFileSync(knowledgeDataPath, 'utf8')
    const knowledgeData = JSON.parse(rawData)
    
    console.log(`📚 Found ${knowledgeData.length} knowledge items`)

    // Clear existing data
    await Knowledge.deleteMany({})
    console.log('🧹 Cleared existing knowledge data')

    // Transform and insert data
    const transformedData = knowledgeData.map(item => {
      const tags = extractTags(item.summary.en)
      const difficulty = determineDifficulty(item.summary.en, item.id)
      const readTime = Math.max(3, Math.ceil(item.summary.en.split(' ').length / 200))

      return {
        id: item.id,
        category: item.category,
        subcategory: item.id.replace(/-/g, '_'),
        title: item.title,
        summary: item.summary,
        content: {
          en: item.summary.en + '\n\nThis guide provides comprehensive information about ' + item.title.en.toLowerCase() + '.',
          hi: item.summary.hi || ''
        },
        videoUrl: item.video || null,
        articleUrl: item.article || null,
        difficulty: difficulty,
        tags: tags,
        readTime: readTime,
        author: 'Smart Agri Expert Team',
        lastUpdated: new Date(item.updated),
        sourceType: 'seeded',
        isActive: true,
        views: Math.floor(Math.random() * 500) + 100,
        likes: Math.floor(Math.random() * 100) + 25,
        bookmarks: Math.floor(Math.random() * 50) + 10,
        priority: ['precision-agriculture', 'hydroponics', 'drip-irrigation'].includes(item.id) ? 'high' : 'medium',
        featured: ['precision-agriculture', 'hydroponics', 'smart-irrigation'].includes(item.id)
      }
    })

    // Insert in batches
    const batchSize = 50
    let insertedCount = 0
    
    for (let i = 0; i < transformedData.length; i += batchSize) {
      const batch = transformedData.slice(i, i + batchSize)
      try {
        const result = await Knowledge.insertMany(batch, { ordered: false })
        insertedCount += result.length
        console.log(`✅ Inserted batch ${Math.floor(i/batchSize) + 1}: ${result.length} items`)
      } catch (error) {
        console.error(`❌ Error in batch ${Math.floor(i/batchSize) + 1}:`, error.message)
      }
    }

    console.log(`\n🎉 Knowledge Hub seeding completed!`)
    console.log(`📊 Summary: ${insertedCount} knowledge items added`)
    
    // Get category stats
    const categoryStats = await Knowledge.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])
    
    console.log('\n📈 Category Distribution:')
    categoryStats.forEach(stat => {
      console.log(`- ${stat._id}: ${stat.count} items`)
    })

  } catch (error) {
    console.error('❌ Error seeding knowledge:', error)
  } finally {
    await mongoose.connection.close()
    console.log('\n🔌 Database connection closed')
  }
}

// Run seeding
seedKnowledge()
  .then(() => {
    console.log('✨ Seeding completed successfully!')
    process.exit(0)
  })
  .catch(error => {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  })