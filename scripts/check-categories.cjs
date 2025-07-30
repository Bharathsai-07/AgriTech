// Check categories in database
require('dotenv').config({ path: '.env.local' })
const mongoose = require('mongoose')

const MONGODB_URI = process.env.MONGODB_URI

const KnowledgeSchema = new mongoose.Schema({
  id: String,
  category: String,
  title: { en: String, hi: String },
  summary: { en: String, hi: String }
}, { timestamps: true })

const Knowledge = mongoose.model('Knowledge', KnowledgeSchema)

async function checkCategories() {
  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    // Get all unique categories
    const categories = await Knowledge.distinct('category')
    console.log('\n📋 Categories in database:')
    categories.forEach(cat => console.log(`- "${cat}"`))

    // Get count per category
    const categoryCounts = await Knowledge.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])
    
    console.log('\n📊 Category counts:')
    categoryCounts.forEach(cat => console.log(`- ${cat._id}: ${cat.count} items`))

    // Get a few sample items
    const samples = await Knowledge.find({}).limit(3).select('id category title.en')
    console.log('\n📝 Sample items:')
    samples.forEach(item => console.log(`- ${item.id}: "${item.category}" - ${item.title.en}`))

  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await mongoose.connection.close()
    console.log('\n🔌 Database connection closed')
  }
}

checkCategories()