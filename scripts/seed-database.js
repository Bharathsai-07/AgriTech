// Database Seeding Script for Smart Agri Assistant
const mongoose = require('mongoose')
require('dotenv').config({ path: '.env.local' })

// Define schemas directly in this file for CommonJS compatibility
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
    enum: ['central', 'state', 'market', 'weather', 'technology', 'policy'],
    required: [true, 'Category is required'],
  },
  region: {
    type: String,
    required: [true, 'Region is required'],
  },
  source: {
    name: { type: String, required: true },
    url: { type: String, required: true },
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
  tags: [String],
  language: {
    type: String,
    enum: ['english', 'hindi'],
    default: 'english',
  },
  imageUrl: String,
  isActive: {
    type: Boolean,
    default: true,
  },
  views: {
    type: Number,
    default: 0,
  },
  likes: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
})

const SchemeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters'],
  },
  category: {
    type: String,
    enum: ['subsidy', 'loan', 'insurance', 'training', 'equipment', 'advisory', 'credit', 'development'],
    required: [true, 'Category is required'],
  },
  type: {
    type: String,
    enum: ['central', 'state'],
    required: [true, 'Type is required'],
  },
  region: {
    type: String,
    required: [true, 'Region is required'],
  },
  eligibility: [String],
  benefits: [String],
  applicationProcess: [String],
  documentsRequired: [String],
  applicationUrl: String,
  contactInfo: {
    phone: String,
    email: String,
    helpline: String,
  },
  startDate: Date,
  endDate: Date,
  budget: String,
  beneficiaries: String,
  status: {
    type: String,
    enum: ['active', 'inactive', 'upcoming', 'expired'],
    default: 'active',
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  tags: [String],
  language: {
    type: String,
    enum: ['english', 'hindi'],
    default: 'english',
  },
  views: {
    type: Number,
    default: 0,
  },
  applications: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
})

// Create models
const News = mongoose.model('News', NewsSchema)
const Scheme = mongoose.model('Scheme', SchemeSchema)

// Connect to MongoDB
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ Connected to MongoDB')
  } catch (error) {
    console.error('❌ MongoDB connection error:', error)
    process.exit(1)
  }
}

// Sample schemes data
const sampleSchemes = [
  {
    title: "PM-KISAN Samman Nidhi",
    description: "Direct income support of ₹6,000 per year to small and marginal farmers",
    category: "subsidy",
    type: "central",
    region: "National",
    eligibility: [
      "Small and marginal farmers with cultivable land up to 2 hectares",
      "Valid Aadhaar card required",
      "Bank account linked with Aadhaar"
    ],
    benefits: [
      "₹2,000 per installment (3 installments per year)",
      "Direct bank transfer",
      "No paperwork required after registration"
    ],
    applicationProcess: [
      "Visit PM-KISAN portal or nearest CSC",
      "Fill application form with land details",
      "Upload required documents",
      "Submit and get acknowledgment receipt"
    ],
    documentsRequired: [
      "Aadhaar Card",
      "Bank Account Details",
      "Land Ownership Documents",
      "Mobile Number"
    ],
    applicationUrl: "https://pmkisan.gov.in/",
    contactInfo: {
      phone: "155261",
      email: "pmkisan-ict@gov.in",
      helpline: "011-24300606"
    },
    startDate: new Date('2019-02-01'),
    endDate: null,
    budget: "75000 crores",
    beneficiaries: "12 crore farmers",
    status: "active",
    priority: "high",
    tags: ["income support", "direct transfer", "small farmers"],
    language: "english"
  },
  {
    title: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
    description: "Crop insurance scheme providing financial support to farmers in case of crop loss",
    category: "insurance",
    type: "central",
    region: "National",
    eligibility: [
      "All farmers growing notified crops",
      "Sharecroppers and tenant farmers eligible",
      "Both loanee and non-loanee farmers covered"
    ],
    benefits: [
      "Premium rates: 2% for Kharif, 1.5% for Rabi crops",
      "Coverage from sowing to post-harvest",
      "Quick settlement within 60 days"
    ],
    applicationProcess: [
      "Apply through banks, CSCs, or insurance companies",
      "Submit application before cut-off date",
      "Pay premium amount",
      "Get insurance certificate"
    ],
    documentsRequired: [
      "Aadhaar Card",
      "Bank Account Details",
      "Land Records",
      "Sowing Certificate"
    ],
    applicationUrl: "https://pmfby.gov.in/",
    contactInfo: {
      phone: "14447",
      email: "support@pmfby.gov.in",
      helpline: "011-23382012"
    },
    startDate: new Date('2016-04-01'),
    endDate: null,
    budget: "15695 crores",
    beneficiaries: "5.5 crore farmers",
    status: "active",
    priority: "high",
    tags: ["crop insurance", "risk management", "weather protection"],
    language: "english"
  },
  {
    title: "Soil Health Card Scheme",
    description: "Provides soil health cards to farmers with nutrient status and fertilizer recommendations",
    category: "advisory",
    type: "central",
    region: "National",
    eligibility: [
      "All farmers with agricultural land",
      "Individual and institutional farmers",
      "No land size restriction"
    ],
    benefits: [
      "Free soil testing",
      "Customized fertilizer recommendations",
      "Improved crop productivity",
      "Reduced input costs"
    ],
    applicationProcess: [
      "Contact local agriculture extension officer",
      "Provide soil samples as per guidelines",
      "Get soil health card within 30 days",
      "Follow recommendations for better yield"
    ],
    documentsRequired: [
      "Land ownership documents",
      "Aadhaar Card",
      "Mobile number for SMS updates"
    ],
    applicationUrl: "https://soilhealth.dac.gov.in/",
    contactInfo: {
      phone: "011-23382651",
      email: "soilhealth.dac@nic.in"
    },
    startDate: new Date('2015-02-19'),
    endDate: null,
    budget: "568 crores",
    beneficiaries: "22 crore farmers",
    status: "active",
    priority: "medium",
    tags: ["soil testing", "fertilizer recommendation", "productivity"],
    language: "english"
  },
  {
    title: "Kisan Credit Card (KCC)",
    description: "Credit facility for farmers to meet their agricultural and allied activities",
    category: "credit",
    type: "central",
    region: "National",
    eligibility: [
      "All farmers - individual/joint borrowers",
      "Tenant farmers, oral lessees, sharecroppers",
      "Self Help Group members"
    ],
    benefits: [
      "Credit limit based on cropping pattern",
      "Flexible repayment schedule",
      "Lower interest rates (7% per annum)",
      "Insurance coverage included"
    ],
    applicationProcess: [
      "Visit nearest bank branch",
      "Fill KCC application form",
      "Submit required documents",
      "Get credit limit sanctioned"
    ],
    documentsRequired: [
      "Identity Proof (Aadhaar/Voter ID)",
      "Address Proof",
      "Land documents",
      "Income certificate"
    ],
    applicationUrl: "https://www.nabard.org/content1.aspx?id=570",
    contactInfo: {
      phone: "022-26539895",
      email: "kcc@nabard.org"
    },
    startDate: new Date('1998-08-01'),
    endDate: null,
    budget: "2 lakh crores",
    beneficiaries: "7 crore farmers",
    status: "active",
    priority: "high",
    tags: ["credit", "agricultural loan", "flexible repayment"],
    language: "english"
  },
  {
    title: "Maharashtra Krishi Samruddhi Yojana",
    description: "State scheme for agricultural development and farmer welfare in Maharashtra",
    category: "development",
    type: "state",
    region: "Maharashtra",
    eligibility: [
      "Farmers residing in Maharashtra",
      "Small and marginal farmers priority",
      "Valid documents required"
    ],
    benefits: [
      "Subsidized seeds and fertilizers",
      "Irrigation support",
      "Market linkage assistance",
      "Technical guidance"
    ],
    applicationProcess: [
      "Apply through district collector office",
      "Submit application with documents",
      "Verification by local officials",
      "Approval and benefit disbursal"
    ],
    documentsRequired: [
      "Residence proof of Maharashtra",
      "Land documents",
      "Aadhaar Card",
      "Bank account details"
    ],
    applicationUrl: "https://krishi.maharashtra.gov.in/",
    contactInfo: {
      phone: "022-22026428",
      email: "agri.mah@gov.in"
    },
    startDate: new Date('2020-01-01'),
    endDate: new Date('2025-12-31'),
    budget: "5000 crores",
    beneficiaries: "50 lakh farmers",
    status: "active",
    priority: "medium",
    tags: ["state scheme", "agricultural development", "Maharashtra"],
    language: "english"
  }
]

// Sample news data
const sampleNews = [
  {
    title: "New Agricultural Technology Boosts Crop Yields by 30%",
    summary: "Revolutionary precision farming techniques using IoT sensors and AI analytics help farmers increase productivity while reducing resource consumption.",
    content: "A groundbreaking study conducted across multiple states shows that farmers using precision agriculture technology have achieved 30% higher crop yields compared to traditional methods. The technology combines IoT sensors, satellite imagery, and AI-powered analytics to optimize irrigation, fertilization, and pest management. Early adopters report significant cost savings and improved crop quality.",
    category: "technology",
    region: "National",
    source: {
      name: "Agricultural Times",
      url: "https://example.com/news/precision-farming"
    },
    publishDate: new Date(),
    priority: "high",
    tags: ["precision farming", "IoT", "AI", "crop yield"],
    language: "english",
    imageUrl: "https://example.com/images/precision-farming.jpg",
    isActive: true
  },
  {
    title: "Government Announces ₹10,000 Crore Package for Organic Farming",
    summary: "New initiative aims to convert 1 million hectares to organic farming over next 3 years with comprehensive support for farmers.",
    content: "The Ministry of Agriculture announced a comprehensive ₹10,000 crore package to promote organic farming across India. The scheme includes subsidies for organic inputs, certification support, market linkage assistance, and training programs. Priority will be given to small and marginal farmers in tribal and hilly areas.",
    category: "policy",
    region: "National",
    source: {
      name: "Government Press Release",
      url: "https://pib.gov.in/organic-farming-package"
    },
    publishDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
    priority: "high",
    tags: ["organic farming", "government scheme", "subsidy"],
    language: "english",
    imageUrl: "https://example.com/images/organic-farming.jpg",
    isActive: true
  },
  {
    title: "Monsoon Forecast: Normal Rainfall Expected This Season",
    summary: "IMD predicts normal monsoon with 96% of long period average rainfall, bringing relief to farmers across the country.",
    content: "The India Meteorological Department (IMD) has forecast normal monsoon rainfall for the current season, with precipitation expected to be 96% of the long period average. This positive forecast brings relief to farmers who were concerned about water availability for Kharif crops. Regional variations show above-normal rainfall expected in central and western India.",
    category: "weather",
    region: "National",
    source: {
      name: "Weather India",
      url: "https://example.com/weather/monsoon-forecast"
    },
    publishDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    priority: "medium",
    tags: ["monsoon", "rainfall", "weather forecast", "Kharif"],
    language: "english",
    imageUrl: "https://example.com/images/monsoon.jpg",
    isActive: true
  }
]

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...\n')

    // Clear existing data
    console.log('🧹 Clearing existing data...')
    await News.deleteMany({})
    await Scheme.deleteMany({})
    console.log('✅ Existing data cleared\n')

    // Seed schemes
    console.log('📋 Seeding schemes...')
    const schemes = await Scheme.insertMany(sampleSchemes)
    console.log(`✅ ${schemes.length} schemes added\n`)

    // Seed news
    console.log('📰 Seeding news...')
    const news = await News.insertMany(sampleNews)
    console.log(`✅ ${news.length} news articles added\n`)

    console.log('🎉 Database seeding completed successfully!')
    console.log('\n📊 Summary:')
    console.log(`- ${schemes.length} government schemes added`)
    console.log(`- ${news.length} news articles added`)
    console.log('- All data is ready for API consumption')

  } catch (error) {
    console.error('❌ Error seeding database:', error)
  } finally {
    await mongoose.connection.close()
    console.log('\n🔌 Database connection closed')
  }
}

// Run seeding
connectDB().then(seedDatabase)