import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongoose'
import CropCalendar from '@/models/CropCalendar'
import jwt from 'jsonwebtoken'

const DEMO_TOKEN = 'demo-token'
const DEMO_USER_ID = '000000000000000000000001'

function isDbUnavailableError(error) {
  const message = String(error?.message || '')
  return message.includes('ECONNREFUSED') || message.includes('MONGODB_URI')
}

// Middleware to verify JWT token
async function verifyToken(request) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('No token provided')
  }

  const token = authHeader.substring(7)

  // Allow local demo mode token so dashboard widgets can render without auth setup.
  if (token === DEMO_TOKEN) {
    return DEMO_USER_ID
  }

  try {
    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET)
    return decoded.userId
  } catch (error) {
    throw new Error('Invalid token')
  }
}

// GET - Get user's crop calendar
export async function GET(request) {
  try {
    try {
      await dbConnect()
    } catch (error) {
      if (isDbUnavailableError(error)) {
        return NextResponse.json({
          success: true,
          degraded: true,
          message: 'Database unavailable. Returning empty calendar data.',
          cropCalendars: [],
          upcomingActivities: [],
          pagination: {
            page: 1,
            limit: 10,
            total: 0,
            pages: 0,
          },
        })
      }
      throw error
    }
    
    const userId = await verifyToken(request)
    const { searchParams } = new URL(request.url)
    const season = searchParams.get('season')
    const active = searchParams.get('active')
    const page = parseInt(searchParams.get('page')) || 1
    const limit = parseInt(searchParams.get('limit')) || 10

    let query = { userId }
    
    if (season) {
      query.season = season
    }
    
    if (active === 'true') {
      query.isActive = true
    }

    const cropCalendars = await CropCalendar.find(query)
      .sort({ plantingDate: -1 })
      .limit(limit)
      .skip((page - 1) * limit)

    const total = await CropCalendar.countDocuments(query)

    // Get upcoming activities
    const upcomingActivities = await CropCalendar.aggregate([
      { $match: { userId: userId, isActive: true } },
      { $unwind: '$activities' },
      { $match: { 'activities.isCompleted': false, 'activities.dueDate': { $gte: new Date() } } },
      { $sort: { 'activities.dueDate': 1 } },
      { $limit: 5 },
      {
        $project: {
          cropName: 1,
          activity: '$activities',
          daysUntilDue: {
            $divide: [
              { $subtract: ['$activities.dueDate', new Date()] },
              1000 * 60 * 60 * 24
            ]
          }
        }
      }
    ])

    return NextResponse.json({
      success: true,
      cropCalendars,
      upcomingActivities,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })

  } catch (error) {
    console.error('Get crop calendar error:', error)
    
    if (error.message === 'No token provided' || error.message === 'Invalid token') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to get crop calendar', details: error.message },
      { status: 500 }
    )
  }
}

// POST - Create new crop calendar entry
export async function POST(request) {
  try {
    await dbConnect()
    
    const userId = await verifyToken(request)
    const cropData = await request.json()

    // Validate required fields for the new model structure
    const requiredFields = [
      'cropType', 'cropName', 'season', 'soilType', 
      'plantingDate', 'expectedHarvestDate'
    ]
    
    for (const field of requiredFields) {
      if (!cropData[field]) {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 }
        )
      }
    }

    // Validate nested required fields
    if (!cropData.region?.state || !cropData.region?.district) {
      return NextResponse.json(
        { error: 'Region state and district are required' },
        { status: 400 }
      )
    }

    if (!cropData.fieldSize?.area) {
      return NextResponse.json(
        { error: 'Field size area is required' },
        { status: 400 }
      )
    }

    // Generate default activities based on crop and season
    const defaultActivities = generateDefaultActivities(cropData.cropName, cropData.season, new Date(cropData.plantingDate))

    // Map the data to match the model structure
    const cropCalendar = await CropCalendar.create({
      userId,
      region: {
        state: cropData.region.state,
        district: cropData.region.district,
        autoDetected: cropData.region.autoDetected || false
      },
      soilType: cropData.soilType,
      cropType: cropData.cropType,
      cropName: cropData.cropName,
      variety: cropData.variety || '',
      season: cropData.season,
      plantingDate: new Date(cropData.plantingDate),
      expectedHarvestDate: new Date(cropData.expectedHarvestDate),
      fieldSize: {
        area: parseFloat(cropData.fieldSize.area),
        unit: cropData.fieldSize.unit || 'acres'
      },
      fieldLocation: cropData.fieldLocation || {},
      languagePreference: cropData.languagePreference || 'en',
      activities: defaultActivities,
      currentStage: 'preparation',
      isActive: true
    })

    return NextResponse.json({
      success: true,
      message: 'Crop calendar created successfully',
      cropCalendar
    }, { status: 201 })

  } catch (error) {
    console.error('Create crop calendar error:', error)
    
    if (error.message === 'No token provided' || error.message === 'Invalid token') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message)
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create crop calendar', details: error.message },
      { status: 500 }
    )
  }
}

// Generate default activities based on crop type
function generateDefaultActivities(cropName, season, plantingDate) {
  const activities = []
  const crop = cropName.toLowerCase()
  
  // Enhanced activities with stages, icons, and tips
  const commonActivities = [
    { 
      name: 'Land Preparation', 
      days: -7, 
      priority: 'high',
      stage: 'landPreparation',
      icon: '🚜',
      description: 'Prepare the field by tilling, plowing, and adding organic matter',
      tips: [
        'Test soil pH and nutrient levels',
        'Remove weeds and crop residues',
        'Apply farmyard manure or compost'
      ]
    },
    { 
      name: 'Sowing/Planting', 
      days: 0, 
      priority: 'high',
      stage: 'sowing',
      icon: '🌱',
      description: 'Plant seeds or seedlings with proper spacing and depth',
      tips: [
        'Use certified seeds for better yield',
        'Maintain proper seed depth and spacing',
        'Ensure adequate soil moisture'
      ]
    },
    { 
      name: 'First Irrigation', 
      days: 3, 
      priority: 'medium',
      stage: 'irrigation',
      icon: '💧',
      description: 'Provide initial watering to support germination',
      tips: [
        'Water early morning or evening',
        'Avoid overwatering to prevent root rot',
        'Check soil moisture before watering'
      ]
    },
    { 
      name: 'Weeding', 
      days: 15, 
      priority: 'medium',
      stage: 'pestControl',
      icon: '🌿',
      description: 'Remove weeds that compete with crops for nutrients',
      tips: [
        'Hand weeding is most effective',
        'Remove weeds when soil is moist',
        'Use mulching to prevent weed growth'
      ]
    },
    { 
      name: 'Fertilizer Application', 
      days: 20, 
      priority: 'medium',
      stage: 'fertilizing',
      icon: '🍃',
      description: 'Apply balanced fertilizers based on soil test results',
      tips: [
        'Follow soil test recommendations',
        'Apply fertilizer in split doses',
        'Water after fertilizer application'
      ]
    },
    { 
      name: 'Pest Monitoring', 
      days: 25, 
      priority: 'medium',
      stage: 'pestControl',
      icon: '🐛',
      description: 'Regular inspection for pests and diseases',
      tips: [
        'Check plants weekly for symptoms',
        'Use integrated pest management',
        'Apply treatments only when necessary'
      ]
    },
    { 
      name: 'Second Irrigation', 
      days: 30, 
      priority: 'medium',
      stage: 'irrigation',
      icon: '💧',
      description: 'Continue regular watering schedule',
      tips: [
        'Adjust frequency based on weather',
        'Use drip irrigation for efficiency',
        'Monitor soil moisture levels'
      ]
    },
  ]

  // Enhanced crop-specific activities
  const cropSpecificActivities = {
    rice: [
      { 
        name: 'Transplanting', 
        days: 25, 
        priority: 'high',
        stage: 'sowing',
        icon: '🌱',
        description: 'Transplant rice seedlings to main field',
        tips: ['Transplant 21-day old seedlings', 'Maintain 2-3 seedlings per hill', 'Keep 2-3 cm water level']
      },
      { 
        name: 'Panicle Initiation', 
        days: 60, 
        priority: 'medium',
        stage: 'flowering',
        icon: '🌾',
        description: 'Critical stage for grain formation',
        tips: ['Ensure adequate water supply', 'Apply potassium fertilizer', 'Monitor for pests']
      },
      { 
        name: 'Flowering', 
        days: 90, 
        priority: 'low',
        stage: 'flowering',
        icon: '🌻',
        description: 'Rice plants flower and pollinate',
        tips: ['Avoid water stress', 'Protect from birds', 'Monitor weather conditions']
      },
      { 
        name: 'Harvesting', 
        days: 120, 
        priority: 'high',
        stage: 'harvesting',
        icon: '🌾',
        description: 'Harvest mature rice grains',
        tips: ['Harvest at 80% maturity', 'Use sharp sickles', 'Dry immediately after harvest']
      }
    ],
    wheat: [
      { 
        name: 'Crown Root Initiation', 
        days: 21, 
        priority: 'medium',
        stage: 'sowing',
        icon: '🌱',
        description: 'Development of secondary root system',
        tips: ['Ensure adequate moisture', 'Apply nitrogen fertilizer', 'Control weeds']
      },
      { 
        name: 'Tillering', 
        days: 45, 
        priority: 'medium',
        stage: 'fertilizing',
        icon: '🌿',
        description: 'Formation of tillers from main stem',
        tips: ['Apply top dressing of nitrogen', 'Irrigate if needed', 'Monitor for aphids']
      },
      { 
        name: 'Jointing', 
        days: 75, 
        priority: 'medium',
        stage: 'flowering',
        icon: '🌾',
        description: 'Stem elongation and joint formation',
        tips: ['Critical irrigation stage', 'Apply final nitrogen dose', 'Spray for rust if needed']
      },
      { 
        name: 'Harvesting', 
        days: 110, 
        priority: 'high',
        stage: 'harvesting',
        icon: '🌾',
        description: 'Harvest mature wheat grains',
        tips: ['Harvest when grains are hard', 'Choose dry weather', 'Store in moisture-free conditions']
      }
    ],
    tomato: [
      { 
        name: 'Transplanting', 
        days: 30, 
        priority: 'high',
        stage: 'sowing',
        icon: '🍅',
        description: 'Transplant tomato seedlings to field',
        tips: ['Transplant 4-6 week old seedlings', 'Plant in evening hours', 'Water immediately after transplanting']
      },
      { 
        name: 'Staking', 
        days: 35, 
        priority: 'medium',
        stage: 'sowing',
        icon: '🪴',
        description: 'Provide support to growing plants',
        tips: ['Use bamboo or wooden stakes', 'Tie plants gently', 'Check ties regularly']
      },
      { 
        name: 'Flowering', 
        days: 50, 
        priority: 'low',
        stage: 'flowering',
        icon: '🌻',
        description: 'Tomato plants start flowering',
        tips: ['Ensure adequate pollination', 'Remove suckers', 'Maintain consistent watering']
      },
      { 
        name: 'First Harvest', 
        days: 80, 
        priority: 'high',
        stage: 'harvesting',
        icon: '🍅',
        description: 'Begin harvesting ripe tomatoes',
        tips: ['Harvest when fruits turn color', 'Pick regularly to encourage production', 'Handle fruits carefully']
      },
      { 
        name: 'Final Harvest', 
        days: 120, 
        priority: 'high',
        stage: 'harvesting',
        icon: '🍅',
        description: 'Complete harvest of remaining fruits',
        tips: ['Harvest all mature fruits', 'Process or store properly', 'Prepare field for next crop']
      }
    ],
    cotton: [
      { 
        name: 'Thinning', 
        days: 20, 
        priority: 'medium',
        stage: 'sowing',
        icon: '🌱',
        description: 'Remove excess plants for proper spacing',
        tips: ['Keep 1-2 plants per hill', 'Remove weak plants', 'Maintain proper plant population']
      },
      { 
        name: 'Squaring', 
        days: 45, 
        priority: 'medium',
        stage: 'flowering',
        icon: '🔲',
        description: 'Formation of flower buds (squares)',
        tips: ['Monitor for bollworm', 'Apply balanced fertilizer', 'Ensure adequate moisture']
      },
      { 
        name: 'Flowering', 
        days: 65, 
        priority: 'low',
        stage: 'flowering',
        icon: '🌻',
        description: 'Cotton plants flower and pollinate',
        tips: ['Protect flowers from pests', 'Avoid water stress', 'Monitor for pink bollworm']
      },
      { 
        name: 'Boll Formation', 
        days: 85, 
        priority: 'medium',
        stage: 'flowering',
        icon: '🌰',
        description: 'Development of cotton bolls',
        tips: ['Critical watering period', 'Apply potassium fertilizer', 'Control bollworm effectively']
      },
      { 
        name: 'Harvesting', 
        days: 150, 
        priority: 'high',
        stage: 'harvesting',
        icon: '☁️',
        description: 'Harvest mature cotton bolls',
        tips: ['Pick when bolls are fully open', 'Harvest in dry weather', 'Store cotton properly']
      }
    ]
  }

  // Combine common and crop-specific activities
  const allActivities = [...commonActivities, ...(cropSpecificActivities[crop] || [])]

  // Generate activities with dates and enhanced properties
  allActivities.forEach(activity => {
    const dueDate = new Date(plantingDate)
    dueDate.setDate(dueDate.getDate() + activity.days)

    // Determine status based on due date
    const today = new Date()
    const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    let status = 'upcoming'
    
    if (activity.days < 0) {
      status = 'completed'
    } else if (diffDays < 0) {
      status = 'overdue'
    } else if (diffDays <= 2) {
      status = 'urgent'
    }

    activities.push({
      name: activity.name,
      description: activity.description || `${activity.name} for ${cropName}`,
      dueDate,
      priority: activity.priority,
      stage: activity.stage,
      icon: activity.icon || '🌱',
      alertEnabled: true,
      status,
      tips: activity.tips || [],
      isCompleted: activity.days < 0 // Past activities are marked as completed
    })
  })

  return activities.sort((a, b) => a.dueDate - b.dueDate)
}