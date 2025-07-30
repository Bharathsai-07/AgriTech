// Knowledge Hub Database Seeding Script
import dbConnect from '../lib/mongoose.js'
import Knowledge from '../models/Knowledge.js'
import fs from 'fs'
import path from 'path'

// Helper function to determine difficulty based on content complexity
function determineDifficulty(summary, tags) {
  const advancedKeywords = ['AI', 'IoT', 'blockchain', 'precision', 'automation', 'sensors', 'analytics']
  const intermediateKeywords = ['system', 'technology', 'management', 'control', 'monitoring']
  
  const text = (summary + ' ' + tags.join(' ')).toLowerCase()
  
  if (advancedKeywords.some(keyword => text.includes(keyword.toLowerCase()))) {
    return 'advanced'
  } else if (intermediateKeywords.some(keyword => text.includes(keyword.toLowerCase()))) {
    return 'intermediate'
  }
  return 'beginner'
}

// Helper function to extract tags from summary
function extractTags(summary, existingTags = []) {
  const commonTags = [
    'water-saving', 'efficiency', 'sustainable', 'organic', 'technology',
    'irrigation', 'soil health', 'pest control', 'crop management', 'farming',
    'agriculture', 'productivity', 'conservation', 'innovation', 'traditional'
  ]
  
  const extractedTags = []
  const text = summary.toLowerCase()
  
  commonTags.forEach(tag => {
    if (text.includes(tag.replace('-', ' ')) || text.includes(tag)) {
      extractedTags.push(tag)
    }
  })
  
  return [...new Set([...existingTags, ...extractedTags])]
}

// Helper function to estimate read time
function estimateReadTime(summary, content = '') {
  const wordsPerMinute = 200
  const wordCount = (summary + ' ' + content).split(' ').length
  return Math.max(3, Math.ceil(wordCount / wordsPerMinute))
}

// Helper function to map categories to subcategories
function getSubcategory(id, category) {
  const subcategoryMap = {
    'Modern Farming Techniques': {
      'precision-agriculture': 'precision-agriculture',
      'hydroponics': 'hydroponics',
      'aquaponics': 'aquaponics',
      'vertical-farming': 'vertical-farming',
      'aeroponics': 'aeroponics',
      'polyhouse-farming': 'polyhouse-farming',
      'urban-rooftop-farming': 'urban-rooftop',
      'integrated-pest-management': 'integrated-pest',
      'smart-irrigation': 'smart-irrigation',
      'soilless-farming': 'soilless-farming'
    },
    'Traditional & Sustainable Techniques': {
      'crop-rotation': 'crop-rotation',
      'intercropping': 'intercropping',
      'natural-pest-control': 'natural-pest-control',
      'mixed-farming': 'mixed-farming',
      'mulching': 'mulching',
      'rainwater-harvesting': 'rainwater-harvesting',
      'biofertilizer-use': 'biofertilizer-use'
    },
    'Water & Irrigation Methods': {
      'drip-irrigation': 'drip-irrigation',
      'sprinkler-irrigation': 'sprinkler-irrigation',
      'canal-system': 'canal-system',
      'rainfed-farming': 'rainfed-farming',
      'micro-irrigation': 'micro-irrigation'
    },
    'Soil & Fertility Management': {
      'composting': 'composting',
      'vermicomposting': 'vermicomposting',
      'green-manuring': 'green-manuring',
      'soil-testing': 'soil-testing',
      'ph-balancing': 'ph-balancing'
    },
    'Post-Harvest & Storage': {
      'solar-drying': 'solar-drying',
      'cold-storage': 'cold-storage',
      'warehouse-techniques': 'warehouse-techniques',
      'grain-silos': 'grain-silos',
      'moisture-control-packaging': 'moisture-control'
    }
  }
  
  return subcategoryMap[category]?.[id] || null
}

async function seedKnowledgeDatabase() {
  try {
    console.log('🌱 Starting Knowledge Hub database seeding...\n')
    
    // Connect to database
    await dbConnect()
    console.log('✅ Connected to MongoDB')

    // Read knowledge data from JSON file
    const knowledgeDataPath = path.join(process.cwd(), 'knowledge.json')
    const rawData = fs.readFileSync(knowledgeDataPath, 'utf8')
    const knowledgeData = JSON.parse(rawData)
    
    console.log(`📚 Found ${knowledgeData.length} knowledge items to process`)

    // Clear existing knowledge data
    console.log('🧹 Clearing existing knowledge data...')
    await Knowledge.deleteMany({})
    console.log('✅ Existing knowledge data cleared\n')

    // Transform and prepare data for database
    const processedData = knowledgeData.map(item => {
      // Extract basic info
      const tags = extractTags(item.summary.en, [])
      const difficulty = determineDifficulty(item.summary.en, tags)
      const readTime = estimateReadTime(item.summary.en)
      const subcategory = getSubcategory(item.id, item.category)
      
      // Determine priority based on category and content
      let priority = 'medium'
      if (item.category === 'Modern Farming Techniques' || tags.includes('technology')) {
        priority = 'high'
      } else if (item.category === 'Traditional & Sustainable Techniques') {
        priority = 'medium'
      }

      // Set featured status for important topics
      const featured = [
        'precision-agriculture', 'hydroponics', 'drip-irrigation', 
        'smart-irrigation', 'composting', 'integrated-pest-management'
      ].includes(item.id)

      return {
        id: item.id,
        category: item.category,
        subcategory: subcategory,
        title: item.title,
        summary: item.summary,
        content: {
          en: item.summary.en + '\n\nThis comprehensive guide covers the essential aspects of ' + item.title.en.toLowerCase() + ', providing practical insights for farmers to implement these techniques effectively.',
          hi: item.summary.hi || ''
        },
        videoUrl: item.video || null,
        articleUrl: item.article || null,
        difficulty: difficulty,
        tags: tags,
        readTime: readTime,
        author: 'Smart Agri Expert Team',
        lastUpdated: new Date(item.updated),
        sourceType: item.sourceType || 'seeded',
        isActive: true,
        views: Math.floor(Math.random() * 1000) + 100, // Random initial views
        likes: Math.floor(Math.random() * 200) + 50,   // Random initial likes
        bookmarks: Math.floor(Math.random() * 100) + 20, // Random initial bookmarks
        priority: priority,
        featured: featured,
        imageUrl: null, // Can be added later
        relatedTopics: [] // Can be populated later with related IDs
      }
    })

    // Insert data in batches for better performance
    const batchSize = 50
    let insertedCount = 0
    
    for (let i = 0; i < processedData.length; i += batchSize) {
      const batch = processedData.slice(i, i + batchSize)
      try {
        const result = await Knowledge.insertMany(batch, { ordered: false })
        insertedCount += result.length
        console.log(`✅ Inserted batch ${Math.floor(i/batchSize) + 1}: ${result.length} items`)
      } catch (error) {
        console.error(`❌ Error inserting batch ${Math.floor(i/batchSize) + 1}:`, error.message)
        // Continue with next batch even if current batch fails
      }
    }

    console.log(`\n🎉 Knowledge Hub seeding completed successfully!`)
    console.log(`📊 Summary:`)
    console.log(`- ${insertedCount} knowledge items added`)
    console.log(`- Categories: ${[...new Set(processedData.map(item => item.category))].length}`)
    console.log(`- Languages supported: English, Hindi`)
    console.log(`- Difficulty levels: Beginner, Intermediate, Advanced`)
    
    // Generate some statistics
    const stats = await Knowledge.getCategoriesWithCounts()
    console.log(`\n📈 Category Distribution:`)
    stats.forEach(stat => {
      console.log(`- ${stat._id}: ${stat.count} items`)
    })

    const popularTags = await Knowledge.getPopularTags(10)
    console.log(`\n🏷️ Top Tags:`)
    popularTags.forEach(tag => {
      console.log(`- ${tag._id}: ${tag.count} items`)
    })

    console.log('\n✨ Knowledge Hub is ready for use!')

  } catch (error) {
    console.error('❌ Error seeding knowledge database:', error)
    process.exit(1)
  }
}

// Run the seeding function
seedKnowledgeDatabase()
  .then(() => {
    console.log('\n🔌 Seeding process completed')
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Seeding process failed:', error)
    process.exit(1)
  })