import mongoose from 'mongoose'

const NewsSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  summary: {
    type: String,
    required: [true, 'Summary is required'],
    maxlength: [500, 'Summary cannot exceed 500 characters'],
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
  },
  category: {
    type: String,
    enum: ['central', 'state', 'market', 'weather', 'technology'],
    required: [true, 'Category is required'],
  },
  region: {
    type: String,
    required: [true, 'Region is required'],
    default: 'National',
  },
  language: {
    type: String,
    enum: ['en', 'hi', 'te', 'ta', 'bn', 'mr', 'pa'],
    default: 'en',
  },
  source: {
    name: {
      type: String,
      required: [true, 'Source name is required'],
    },
    url: {
      type: String,
      validate: {
        validator: function(v) {
          return /^https?:\/\/.+/.test(v)
        },
        message: 'Please provide a valid source URL'
      }
    },
  },
  imageUrl: {
    type: String,
  },
  publishDate: {
    type: Date,
    required: [true, 'Publish date is required'],
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  tags: [{
    type: String,
    maxlength: [30, 'Tag cannot exceed 30 characters'],
  }],
  views: {
    type: Number,
    default: 0,
  },
  likes: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  expiryDate: {
    type: Date,
  },
}, {
  timestamps: true,
})

// Index for efficient queries
NewsSchema.index({ category: 1, region: 1, publishDate: -1 })
NewsSchema.index({ publishDate: -1, isActive: 1 })
NewsSchema.index({ priority: 1, publishDate: -1 })
NewsSchema.index({ tags: 1 })

export default mongoose.models.News || mongoose.model('News', NewsSchema)