import mongoose from 'mongoose'

const KnowledgeSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  category: {
    type: String,
    required: true,
    enum: [
      'Modern Farming Techniques',
      'Traditional & Sustainable Techniques', 
      'Water & Irrigation Methods',
      'Soil & Fertility Management',
      'Post-Harvest & Storage',
      'Agri-Tech Innovations'
    ]
  },
  subcategory: {
    type: String,
    required: false
  },
  title: {
    en: { type: String, required: true },
    hi: { type: String, required: false },
    te: { type: String, required: false },
    ta: { type: String, required: false },
    bn: { type: String, required: false },
    mr: { type: String, required: false },
    pa: { type: String, required: false }
  },
  summary: {
    en: { type: String, required: true },
    hi: { type: String, required: false },
    te: { type: String, required: false },
    ta: { type: String, required: false },
    bn: { type: String, required: false },
    mr: { type: String, required: false },
    pa: { type: String, required: false }
  },
  content: {
    en: { type: String, required: false },
    hi: { type: String, required: false },
    te: { type: String, required: false },
    ta: { type: String, required: false },
    bn: { type: String, required: false },
    mr: { type: String, required: false },
    pa: { type: String, required: false }
  },
  videoUrl: {
    type: String,
    required: false,
    validate: {
      validator: function(v) {
        return !v || /^https?:\/\/.+/.test(v)
      },
      message: 'Video URL must be a valid HTTP/HTTPS URL'
    }
  },
  articleUrl: {
    type: String,
    required: false,
    validate: {
      validator: function(v) {
        return !v || /^https?:\/\/.+/.test(v)
      },
      message: 'Article URL must be a valid HTTP/HTTPS URL'
    }
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  tags: [{
    type: String,
    trim: true
  }],
  readTime: {
    type: Number,
    default: 5,
    min: 1,
    max: 60
  },
  author: {
    type: String,
    default: 'Smart Agri Team'
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  sourceType: {
    type: String,
    enum: ['seeded', 'user-generated', 'expert-reviewed'],
    default: 'seeded'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  views: {
    type: Number,
    default: 0
  },
  likes: {
    type: Number,
    default: 0
  },
  bookmarks: {
    type: Number,
    default: 0
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  featured: {
    type: Boolean,
    default: false
  },
  imageUrl: {
    type: String,
    required: false
  },
  relatedTopics: [{
    type: String,
    ref: 'Knowledge'
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes for better query performance
KnowledgeSchema.index({ category: 1, isActive: 1 })
KnowledgeSchema.index({ tags: 1 })
KnowledgeSchema.index({ difficulty: 1 })
KnowledgeSchema.index({ featured: 1, priority: -1 })
KnowledgeSchema.index({ 'title.en': 'text', 'summary.en': 'text', tags: 'text' })

// Virtual for estimated read time based on content length
KnowledgeSchema.virtual('estimatedReadTime').get(function() {
  if (this.content && this.content.en) {
    const wordsPerMinute = 200
    const wordCount = this.content.en.split(' ').length
    return Math.ceil(wordCount / wordsPerMinute)
  }
  return this.readTime || 5
})

// Method to get localized content
KnowledgeSchema.methods.getLocalizedContent = function(language = 'en') {
  const supportedLanguages = ['en', 'hi', 'te', 'ta', 'bn', 'mr', 'pa']
  const lang = supportedLanguages.includes(language) ? language : 'en'
  
  return {
    title: this.title[lang] || this.title.en,
    summary: this.summary[lang] || this.summary.en,
    content: this.content[lang] || this.content.en
  }
}

// Static method to get categories with counts
KnowledgeSchema.statics.getCategoriesWithCounts = async function() {
  return await this.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ])
}

// Static method to get popular tags
KnowledgeSchema.statics.getPopularTags = async function(limit = 20) {
  return await this.aggregate([
    { $match: { isActive: true } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: limit }
  ])
}

// Pre-save middleware to update lastUpdated
KnowledgeSchema.pre('save', function(next) {
  if (this.isModified() && !this.isNew) {
    this.lastUpdated = new Date()
  }
  next()
})

const Knowledge = mongoose.models.Knowledge || mongoose.model('Knowledge', KnowledgeSchema)

export default Knowledge