// Database seeding script for Smart Agri Assistant
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

// Load environment variables
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
dotenv.config({ path: join(__dirname, '../.env.local') })

import dbConnect from '../lib/mongoose.js'
import News from '../models/News.js'
import Scheme from '../models/Scheme.js'
import Knowledge from '../models/Knowledge.js'
import fs from 'fs'
import path from 'path'

async function seedDatabase() {
  try {
    await dbConnect()
    console.log('Connected to MongoDB')

    // Clear existing data
    await News.deleteMany({})
    await Scheme.deleteMany({})
    await Knowledge.deleteMany({})
    console.log('Cleared existing data')

    // Seed News Data
    const newsData = [
      {
        title: 'PM-KISAN 15th Installment Released: ₹2000 Credited to Farmer Accounts',
        summary: 'The government has released the 15th installment of PM-KISAN scheme, benefiting over 11 crore farmers across India.',
        content: 'The Prime Minister Kisan Samman Nidhi (PM-KISAN) scheme has released its 15th installment, providing direct income support of ₹2000 to eligible farmers. This installment benefits over 11 crore farmers across the country, with the total amount disbursed reaching ₹22,000 crores. The scheme aims to provide income support to small and marginal farmer families having combined land holding/ownership of up to 2 hectares.',
        category: 'central',
        region: 'National',
        source: {
          name: 'Ministry of Agriculture & Farmers Welfare',
          url: 'https://pmkisan.gov.in'
        },
        publishDate: new Date('2024-01-15'),
        priority: 'high',
        tags: ['PM-KISAN', 'subsidy', 'farmers', 'income support'],
        language: 'en'
      },
      {
        title: 'Heavy Rainfall Alert: Farmers Advised to Protect Kharif Crops',
        summary: 'IMD issues heavy rainfall warning for Maharashtra, Karnataka, and Telangana. Farmers advised to take protective measures.',
        content: 'The India Meteorological Department (IMD) has issued a heavy rainfall warning for Maharashtra, Karnataka, and Telangana for the next 48 hours. Farmers are advised to take immediate protective measures for their Kharif crops including rice, cotton, and sugarcane. The department recommends ensuring proper drainage in fields, avoiding harvesting operations during heavy rain, and protecting stored grains from moisture.',
        category: 'weather',
        region: 'Maharashtra',
        source: {
          name: 'India Meteorological Department',
          url: 'https://mausam.imd.gov.in'
        },
        publishDate: new Date('2024-01-14'),
        priority: 'high',
        tags: ['weather', 'rainfall', 'kharif', 'crops', 'alert'],
        language: 'en'
      },
      {
        title: 'New Organic Farming Subsidy Scheme Launched in Punjab',
        summary: 'Punjab government announces 50% subsidy on organic fertilizers and bio-pesticides to promote sustainable farming.',
        content: 'The Punjab government has launched a new organic farming subsidy scheme providing 50% subsidy on organic fertilizers, bio-pesticides, and organic certification costs. The scheme aims to promote sustainable farming practices and reduce chemical dependency. Farmers can avail subsidies up to ₹50,000 per hectare for organic farming inputs. The initiative is part of the state\'s commitment to environmental sustainability and farmer welfare.',
        category: 'state',
        region: 'Punjab',
        source: {
          name: 'Punjab Agriculture Department',
          url: 'https://agri.punjab.gov.in'
        },
        publishDate: new Date('2024-01-13'),
        priority: 'medium',
        tags: ['organic farming', 'subsidy', 'punjab', 'sustainable agriculture'],
        language: 'en'
      },
      {
        title: 'Wheat Prices Rise by 8% in Major Mandis Across North India',
        summary: 'Wheat prices show upward trend due to reduced supply and increased demand from flour mills.',
        content: 'Wheat prices have increased by 8% in major mandis across North India including Delhi, Punjab, Haryana, and Uttar Pradesh. The price rise is attributed to reduced supply due to lower procurement and increased demand from flour mills. Current average price stands at ₹2,150 per quintal compared to ₹1,990 last month. Market experts suggest farmers to hold their stock for better prices in coming weeks.',
        category: 'market',
        region: 'North India',
        source: {
          name: 'Agricultural Marketing Division',
          url: 'https://agmarknet.gov.in'
        },
        publishDate: new Date('2024-01-12'),
        priority: 'medium',
        tags: ['wheat', 'prices', 'market', 'mandis', 'north india'],
        language: 'en'
      },
      {
        title: 'AI-Powered Drone Technology for Crop Monitoring Introduced',
        summary: 'New drone technology with AI capabilities launched to help farmers monitor crop health and detect diseases early.',
        content: 'A new AI-powered drone technology has been introduced to help farmers monitor crop health and detect diseases at early stages. The drones are equipped with multispectral cameras and AI algorithms that can identify pest attacks, nutrient deficiencies, and water stress in crops. The technology is being piloted in 100 villages across 10 states with plans for nationwide rollout. Farmers can rent these drones at subsidized rates through farmer producer organizations.',
        category: 'technology',
        region: 'National',
        source: {
          name: 'AgTech India',
          url: 'https://agtech.gov.in'
        },
        publishDate: new Date('2024-01-11'),
        priority: 'low',
        tags: ['AI', 'drone', 'technology', 'crop monitoring', 'precision agriculture'],
        language: 'en'
      }
    ]

    await News.insertMany(newsData)
    console.log('News data seeded successfully')

    // Seed Schemes Data
    const schemesData = [
      {
        name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
        description: 'Direct income support of ₹6,000 per year to small and marginal farmers in three equal installments of ₹2,000 each.',
        type: 'central',
        category: 'subsidy',
        region: 'National',
        amount: '₹6,000 per year',
        eligibility: [
          'Small and marginal farmers with landholding up to 2 hectares',
          'Valid Aadhaar card linked to bank account',
          'Land ownership documents',
          'Active bank account'
        ],
        documents: [
          'Aadhaar Card',
          'Bank Account Details',
          'Land Records (Khatauni/Khesra)',
          'Mobile Number for OTP verification'
        ],
        applicationProcess: [
          { step: 1, description: 'Visit PM-KISAN portal or nearest CSC center' },
          { step: 2, description: 'Fill application form with required details' },
          { step: 3, description: 'Upload necessary documents' },
          { step: 4, description: 'Submit application and note registration number' },
          { step: 5, description: 'Track application status online' }
        ],
        deadline: 'Ongoing registration',
        status: 'active',
        beneficiaries: '11+ Crore farmers',
        officialUrl: 'https://pmkisan.gov.in',
        contactInfo: {
          phone: '155261',
          email: 'pmkisan-ict@gov.in'
        },
        tags: ['income support', 'direct benefit transfer', 'small farmers'],
        language: 'en'
      },
      {
        name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
        description: 'Comprehensive crop insurance scheme providing financial support to farmers in case of crop failure due to natural calamities, pests, and diseases.',
        type: 'central',
        category: 'insurance',
        region: 'National',
        amount: 'Up to ₹2 Lakh coverage per farmer',
        eligibility: [
          'All farmers including sharecroppers and tenant farmers',
          'Farmers growing notified crops in notified areas',
          'Compulsory for loanee farmers',
          'Voluntary for non-loanee farmers'
        ],
        documents: [
          'Aadhaar Card',
          'Bank Account Details',
          'Land Records',
          'Sowing Certificate',
          'Loan Sanction Letter (for loanee farmers)'
        ],
        applicationProcess: [
          { step: 1, description: 'Visit nearest bank branch or insurance company office' },
          { step: 2, description: 'Fill crop insurance application form' },
          { step: 3, description: 'Submit required documents' },
          { step: 4, description: 'Pay premium amount (2% for Kharif, 1.5% for Rabi)' },
          { step: 5, description: 'Receive insurance certificate' }
        ],
        deadline: 'Before sowing season cutoff dates',
        actualDeadline: new Date('2024-07-31'),
        status: 'active',
        beneficiaries: '5.5 Crore farmers',
        officialUrl: 'https://pmfby.gov.in',
        contactInfo: {
          phone: '14447',
          email: 'support@pmfby.gov.in'
        },
        tags: ['crop insurance', 'risk management', 'natural calamities'],
        language: 'en'
      },
      {
        name: 'Kisan Credit Card (KCC)',
        description: 'Credit facility for farmers to meet their agricultural and allied activities financing needs including crop production, post-harvest expenses, and family consumption.',
        type: 'central',
        category: 'loan',
        region: 'National',
        amount: 'Up to ₹3 Lakh at 4% interest rate',
        eligibility: [
          'All farmers including tenant farmers',
          'Self Help Group members engaged in farming',
          'Farmers engaged in allied activities like dairy, fishery, poultry',
          'Age between 18-75 years'
        ],
        documents: [
          'Identity Proof (Aadhaar/Voter ID/Passport)',
          'Address Proof',
          'Land Documents',
          'Income Certificate',
          'Passport size photographs'
        ],
        applicationProcess: [
          { step: 1, description: 'Visit nearest bank branch' },
          { step: 2, description: 'Fill KCC application form' },
          { step: 3, description: 'Submit required documents' },
          { step: 4, description: 'Bank verification and field inspection' },
          { step: 5, description: 'KCC approval and card issuance' }
        ],
        deadline: 'Ongoing',
        status: 'active',
        beneficiaries: '7 Crore farmers',
        officialUrl: 'https://kcc.gov.in',
        contactInfo: {
          phone: '1800-180-1551',
          email: 'kcc@nabard.org'
        },
        tags: ['credit', 'agricultural loan', 'working capital'],
        language: 'en'
      },
      {
        name: 'Sub-Mission on Agricultural Mechanization (SMAM)',
        description: 'Financial assistance for purchase of agricultural machinery and equipment to increase farm mechanization and reduce drudgery of farm operations.',
        type: 'central',
        category: 'equipment',
        region: 'National',
        amount: '40-50% subsidy on agricultural machinery',
        eligibility: [
          'Individual farmers',
          'Farmer Producer Organizations (FPOs)',
          'Self Help Groups',
          'Custom Hiring Centers'
        ],
        documents: [
          'Aadhaar Card',
          'Bank Account Details',
          'Land Records',
          'Quotation from authorized dealer',
          'Caste Certificate (if applicable)'
        ],
        applicationProcess: [
          { step: 1, description: 'Register on SMAM portal' },
          { step: 2, description: 'Select desired machinery and dealer' },
          { step: 3, description: 'Submit online application with documents' },
          { step: 4, description: 'Verification by district authorities' },
          { step: 5, description: 'Purchase machinery and claim subsidy' }
        ],
        deadline: 'March 31, 2024',
        actualDeadline: new Date('2024-03-31'),
        status: 'active',
        beneficiaries: '15 Lakh farmers',
        officialUrl: 'https://agrimachinery.nic.in',
        contactInfo: {
          phone: '011-23382012',
          email: 'smam-dac@nic.in'
        },
        tags: ['mechanization', 'machinery', 'equipment subsidy'],
        language: 'en'
      },
      {
        name: 'Paramparagat Krishi Vikas Yojana (PKVY)',
        description: 'Promotion of organic farming through cluster approach and PGS certification to improve soil health and organic produce.',
        type: 'central',
        category: 'subsidy',
        region: 'National',
        amount: '₹50,000 per hectare for 3 years',
        eligibility: [
          'Farmers willing to adopt organic farming',
          'Minimum cluster size of 50 acres',
          'Commitment for 3 years organic farming',
          'Participation in Participatory Guarantee System (PGS)'
        ],
        documents: [
          'Aadhaar Card',
          'Land Records',
          'Bank Account Details',
          'Cluster Formation Certificate',
          'Organic Farming Commitment Letter'
        ],
        applicationProcess: [
          { step: 1, description: 'Form cluster of minimum 50 acres' },
          { step: 2, description: 'Apply through State Agriculture Department' },
          { step: 3, description: 'Training on organic farming practices' },
          { step: 4, description: 'PGS certification process' },
          { step: 5, description: 'Receive financial assistance in installments' }
        ],
        deadline: 'Ongoing',
        status: 'active',
        beneficiaries: '8.75 Lakh farmers',
        officialUrl: 'https://pgsindia-ncof.gov.in',
        contactInfo: {
          phone: '011-23070204',
          email: 'ncof@nic.in'
        },
        tags: ['organic farming', 'soil health', 'sustainable agriculture'],
        language: 'en'
      }
    ]

    await Scheme.insertMany(schemesData)
    console.log('Schemes data seeded successfully')

    // Seed Knowledge Hub Data
    console.log('Seeding Knowledge Hub data...')
    
    // Read knowledge data from JSON file
    const knowledgeDataPath = path.join(process.cwd(), 'knowledge.json')
    const rawKnowledgeData = fs.readFileSync(knowledgeDataPath, 'utf8')
    const knowledgeItems = JSON.parse(rawKnowledgeData)
    
    // Transform knowledge data for database
    const transformedKnowledgeData = knowledgeItems.map((item, index) => {
      // Helper function to determine difficulty
      const determineDifficulty = (summary, id) => {
        const advancedKeywords = ['AI', 'IoT', 'blockchain', 'precision', 'automation', 'sensors']
        const intermediateKeywords = ['system', 'technology', 'management', 'control']
        
        const text = (summary + ' ' + id).toLowerCase()
        
        if (advancedKeywords.some(keyword => text.includes(keyword.toLowerCase()))) {
          return 'advanced'
        } else if (intermediateKeywords.some(keyword => text.includes(keyword.toLowerCase()))) {
          return 'intermediate'
        }
        return 'beginner'
      }

      // Extract tags from summary
      const extractTags = (summary) => {
        const commonTags = ['water-saving', 'efficiency', 'sustainable', 'organic', 'technology', 'irrigation', 'soil health', 'pest control']
        const extractedTags = []
        const text = summary.toLowerCase()
        
        commonTags.forEach(tag => {
          if (text.includes(tag.replace('-', ' '))) {
            extractedTags.push(tag)
          }
        })
        
        return extractedTags
      }

      const tags = extractTags(item.summary.en)
      const difficulty = determineDifficulty(item.summary.en, item.id)
      const readTime = Math.max(3, Math.ceil(item.summary.en.split(' ').length / 200))

      return {
        id: item.id,
        category: item.category,
        subcategory: item.id.replace(/-/g, '_'),
        title: item.title,
        summary: item.summary,
        content: {
          en: item.summary.en + '\n\nThis comprehensive guide provides detailed information about ' + item.title.en.toLowerCase() + ' and its practical applications in modern agriculture.',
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
        views: Math.floor(Math.random() * 500) + 100,
        likes: Math.floor(Math.random() * 100) + 25,
        bookmarks: Math.floor(Math.random() * 50) + 10,
        priority: ['precision-agriculture', 'hydroponics', 'drip-irrigation'].includes(item.id) ? 'high' : 'medium',
        featured: ['precision-agriculture', 'hydroponics', 'smart-irrigation'].includes(item.id),
        imageUrl: null,
        relatedTopics: []
      }
    })

    await Knowledge.insertMany(transformedKnowledgeData)
    console.log(`Knowledge Hub data seeded successfully - ${transformedKnowledgeData.length} items added`)

    console.log('Database seeding completed successfully!')
    console.log(`Summary:`)
    console.log(`- ${newsData.length} news articles`)
    console.log(`- ${schemesData.length} government schemes`)
    console.log(`- ${transformedKnowledgeData.length} knowledge items`)
    process.exit(0)

  } catch (error) {
    console.error('Error seeding database:', error)
    process.exit(1)
  }
}

// Run the seeding function
seedDatabase()