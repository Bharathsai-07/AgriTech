import mongoose from 'mongoose'

const BookmarkSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  itemType: {
    type: String,
    enum: ['article', 'news', 'scheme', 'video'],
    required: [true, 'Item type is required'],
  },
  itemId: {
    type: String,
    required: [true, 'Item ID is required'],
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  url: {
    type: String,
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+/.test(v)
      },
      message: 'Please provide a valid URL'
    }
  },
  imageUrl: {
    type: String,
  },
  category: {
    type: String,
    maxlength: [50, 'Category cannot exceed 50 characters'],
  },
  tags: [{
    type: String,
    maxlength: [30, 'Tag cannot exceed 30 characters'],
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
})

// Compound index to prevent duplicate bookmarks
BookmarkSchema.index({ userId: 1, itemType: 1, itemId: 1 }, { unique: true })
BookmarkSchema.index({ userId: 1, createdAt: -1 })

export default mongoose.models.Bookmark || mongoose.model('Bookmark', BookmarkSchema)