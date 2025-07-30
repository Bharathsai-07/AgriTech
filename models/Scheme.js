import mongoose from 'mongoose'

const SchemeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Scheme name is required'],
    maxlength: [200, 'Name cannot exceed 200 characters'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters'],
  },
  type: {
    type: String,
    enum: ['central', 'state'],
    required: [true, 'Scheme type is required'],
  },
  category: {
    type: String,
    enum: ['subsidy', 'loan', 'insurance', 'training', 'equipment'],
    required: [true, 'Category is required'],
  },
  region: {
    type: String,
    required: [true, 'Region is required'],
    default: 'National',
  },
  amount: {
    type: String,
    required: [true, 'Amount information is required'],
  },
  eligibility: [{
    type: String,
    required: true,
    maxlength: [200, 'Eligibility criteria cannot exceed 200 characters'],
  }],
  documents: [{
    type: String,
    required: true,
    maxlength: [100, 'Document name cannot exceed 100 characters'],
  }],
  applicationProcess: [{
    step: {
      type: Number,
      required: true,
    },
    description: {
      type: String,
      required: true,
      maxlength: [300, 'Step description cannot exceed 300 characters'],
    },
  }],
  deadline: {
    type: String,
    required: [true, 'Deadline information is required'],
  },
  actualDeadline: {
    type: Date,
  },
  status: {
    type: String,
    enum: ['active', 'upcoming', 'expired'],
    default: 'active',
  },
  beneficiaries: {
    type: String,
    required: [true, 'Beneficiaries information is required'],
  },
  officialUrl: {
    type: String,
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+/.test(v)
      },
      message: 'Please provide a valid URL'
    }
  },
  contactInfo: {
    phone: String,
    email: String,
    address: String,
  },
  language: {
    type: String,
    enum: ['en', 'hi', 'te', 'ta', 'bn', 'mr', 'pa'],
    default: 'en',
  },
  tags: [{
    type: String,
    maxlength: [30, 'Tag cannot exceed 30 characters'],
  }],
  views: {
    type: Number,
    default: 0,
  },
  applications: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
})

// Index for efficient queries
SchemeSchema.index({ type: 1, category: 1, region: 1 })
SchemeSchema.index({ status: 1, createdAt: -1 })
SchemeSchema.index({ region: 1, status: 1 })
SchemeSchema.index({ tags: 1 })

export default mongoose.models.Scheme || mongoose.model('Scheme', SchemeSchema)