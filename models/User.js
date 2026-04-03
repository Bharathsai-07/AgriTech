import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const UserSchema = new mongoose.Schema({
  clerkId: {
    type: String,
    required: [true, 'Clerk ID is required'],
    unique: true,
    index: true,
  },
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    maxlength: [60, 'Name cannot be more than 60 characters'],
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
  },
  phone: {
    type: String,
    maxlength: [15, 'Phone number cannot be more than 15 characters'],
  },
  region: {
    type: String,
    required: [true, 'Please provide a region'],
    enum: [
      'Andhra Pradesh', 'Bihar', 'Gujarat', 'Haryana', 'Karnataka', 
      'Madhya Pradesh', 'Maharashtra', 'Punjab', 'Rajasthan', 'Tamil Nadu',
      'Telangana', 'Uttar Pradesh', 'West Bengal'
    ],
  },
  language: {
    type: String,
    required: [true, 'Please provide a preferred language'],
    enum: ['en', 'hi', 'te', 'ta', 'bn', 'mr', 'pa'],
    default: 'en',
  },
  profilePicture: {
    type: String,
    default: null,
  },
  notifications: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: false },
    push: { type: Boolean, default: true },
    weather: { type: Boolean, default: true },
    schemes: { type: Boolean, default: true },
    diseases: { type: Boolean, default: true },
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  lastLogin: {
    type: Date,
    default: Date.now,
  },
  bookmarkedNews: [{
    newsId: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    summary: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    region: {
      type: String,
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    source: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    priority: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'medium',
    },
    bookmarkedAt: {
      type: Date,
      default: Date.now,
    },
  }],
}, {
  timestamps: true,
})

// Remove password field and related methods (handled by Clerk)
// Keep only the toJSON method for response formatting
UserSchema.methods.toJSON = function() {
  const userObject = this.toObject()
  return userObject
}

export default mongoose.models.User || mongoose.model('User', UserSchema)