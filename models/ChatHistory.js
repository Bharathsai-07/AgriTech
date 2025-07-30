import mongoose from 'mongoose'

const MessageSchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, 'Message text is required'],
    maxlength: [5000, 'Message cannot exceed 5000 characters'],
  },
  sender: {
    type: String,
    enum: ['user', 'bot'],
    required: [true, 'Sender is required'],
  },
  language: {
    type: String,
    enum: ['en', 'hi', 'te', 'ta', 'bn', 'mr', 'pa'],
    default: 'en',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
})

const ChatHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  sessionId: {
    type: String,
    required: [true, 'Session ID is required'],
  },
  messages: [MessageSchema],
  topic: {
    type: String,
    maxlength: [100, 'Topic cannot exceed 100 characters'],
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  lastActivity: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
})

// Index for efficient queries
ChatHistorySchema.index({ userId: 1, lastActivity: -1 })
ChatHistorySchema.index({ sessionId: 1 })

// Update lastActivity when messages are added
ChatHistorySchema.pre('save', function(next) {
  if (this.isModified('messages')) {
    this.lastActivity = new Date()
  }
  next()
})

export default mongoose.models.ChatHistory || mongoose.model('ChatHistory', ChatHistorySchema)