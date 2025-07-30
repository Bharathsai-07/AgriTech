// Production Database Seeding Script for Smart Agri Assistant
const mongoose = require('mongoose')
require('dotenv').config({ path: '.env.local' })

// Define schemas directly for compatibility
const NewsSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 200 },
  summary: { type: String, required: true, maxlength: 500 },
  content: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['central', 'state', 'market', 'weather', 'technology', 'policy'],
    required: true 
  },
  region: { type: String, required: true },
  source: {
    name: { type: String, required: true },
    url: { type: String, required: true }
  },
  publishDate: { type: Date, required: true },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  tags: [String],
  language: { type: String, enum: ['english', 'hindi'], default: 'english' },
  imageUrl: String,
  isActive: { type: Boolean, default: true },
  views: { type: Number, default: 0 },
  likes: { type: Number, default: 0 }
}, { timestamps: true })

const SchemeSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 200 },
  description: { type: String, required: true, maxlength: 1000 },
  category: { 
    type: String, 
    enum: ['subsidy', 'loan', 'insurance', 'training', 'equipment', 'advisory', 'credit', 'development'],
    required: true 
  },
  type: { type: String, enum: ['central', 'state'], required: true },
  region: { type: String, required: true },
  eligibility: [String],
  benefits: [String],
  applicationProcess: [String],
  documentsRequired: [String],
  applicationUrl: String,
  contactInfo: {
    phone: String,
    email: String,
    helpline: String
  },
  startDate: Date,
  endDate: Date,
  budget: String,
  beneficiaries: String,
  status: { type: String, enum: ['active', 'inactive', 'upcoming', 'expired'], default: 'active' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  tags: [String],
  language: { type: String, enum: ['english', 'hindi'], default: 'english' },
  views: { type: Number, default: 0 },
  applications: { type: Number, default: 0 }
}, { timestamps: true })

// Create models
const News = mongoose.model('News', NewsSchema)
const Scheme = mongoose.model('Scheme', SchemeSchema)// Con
nect to MongoDB Atlas
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ Connected to MongoDB Atlas')
  } catch (error) {
    console.error('❌ MongoDB connection error:', error)
    process.exit(1)
  }
}

// Comprehensive Government Schemes Data
const productionSchemes = [
  {
    title: "PM-KISAN Samman Nidhi",
    description: "Direct income support of ₹6,000 per year to small and marginal farmers in three equal installments of ₹2,000 each.",
    category: "subsidy",
    type: "central",
    region: "National",
    eligibility: [
      "Small and marginal farmers with cultivable land up to 2 hectares",
      "Valid Aadhaar card required",
      "Bank account linked with Aadhaar",
      "Land ownership documents required"
    ],
    benefits: [
      "₹2,000 per installment (3 installments per year)",
      "Direct bank transfer to farmer's account",
      "No paperwork required after initial registration",
      "Covers all small and marginal farmers"
    ],
    applicationProcess: [
      "Visit PM-KISAN portal or nearest Common Service Center",
      "Fill application form with personal and land details",
      "Upload required documents (Aadhaar, bank details, land records)",
      "Submit application and get acknowledgment receipt",
      "Track application status online"
    ],
    documentsRequired: [
      "Aadhaar Card",
      "Bank Account Details with IFSC code",
      "Land Ownership Documents (Khata/Khatauni)",
      "Mobile Number for SMS updates"
    ],
    applicationUrl: "https://pmkisan.gov.in/",
    contactInfo: {
      phone: "155261",
      email: "pmkisan-ict@gov.in",
      helpline: "011-24300606"
    },
    startDate: new Date('2019-02-01'),
    endDate: null,
    budget: "75000 crores annually",
    beneficiaries: "12 crore farmers",
    status: "active",
    priority: "high",
    tags: ["income support", "direct transfer", "small farmers", "marginal farmers"],
    language: "english"
  },