import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongoose'
import CropCalendar from '@/models/CropCalendar'
import jwt from 'jsonwebtoken'

export const dynamic = 'force-dynamic'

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

// GET - Get urgent tasks for notifications
export async function GET(request) {
  try {
    try {
      await dbConnect()
    } catch (error) {
      if (isDbUnavailableError(error)) {
        return NextResponse.json({
          success: true,
          degraded: true,
          message: 'Database unavailable. Returning no urgent tasks.',
          urgentTasks: [],
          totalCount: 0,
        })
      }
      throw error
    }
    
    const userId = await verifyToken(request)
    const today = new Date()
    const twoDaysFromNow = new Date(today.getTime() + (2 * 24 * 60 * 60 * 1000))

    // Find all active crop calendars for the user
    const cropCalendars = await CropCalendar.find({
      userId: userId,
      isActive: true
    })

    const urgentTasks = []

    // Process each crop calendar to find urgent tasks
    cropCalendars.forEach(crop => {
      crop.activities.forEach(activity => {
        if (!activity.isCompleted) {
          const dueDate = new Date(activity.dueDate)
          const diffTime = dueDate.getTime() - today.getTime()
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
          
          // Consider tasks urgent if they're due within 2 days or overdue
          if (diffDays <= 2) {
            const status = diffDays < 0 ? 'overdue' : 'urgent'
            
            urgentTasks.push({
              id: `${crop._id}-${activity._id}`,
              cropId: crop._id,
              activityId: activity._id,
              cropName: crop.cropName,
              activityName: activity.name,
              description: activity.description,
              dueDate: activity.dueDate,
              daysUntilDue: diffDays,
              priority: activity.priority,
              stage: activity.stage,
              status: status,
              icon: activity.icon
            })
          }
        }
      })
    })

    // Sort by urgency (overdue first, then by days until due)
    urgentTasks.sort((a, b) => {
      if (a.status === 'overdue' && b.status !== 'overdue') return -1
      if (b.status === 'overdue' && a.status !== 'overdue') return 1
      return a.daysUntilDue - b.daysUntilDue
    })

    return NextResponse.json({
      success: true,
      urgentTasks: urgentTasks.slice(0, 10), // Limit to 10 most urgent tasks
      totalCount: urgentTasks.length
    })

  } catch (error) {
    console.error('Get urgent tasks error:', error)
    
    if (error.message === 'No token provided' || error.message === 'Invalid token') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to get urgent tasks', details: error.message },
      { status: 500 }
    )
  }
}