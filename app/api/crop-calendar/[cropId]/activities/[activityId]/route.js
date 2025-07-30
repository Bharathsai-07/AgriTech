import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongoose'
import CropCalendar from '@/models/CropCalendar'
import jwt from 'jsonwebtoken'

// Middleware to verify JWT token
async function verifyToken(request) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('No token provided')
  }

  const token = authHeader.substring(7)
  try {
    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET)
    return decoded.userId
  } catch (error) {
    throw new Error('Invalid token')
  }
}

// PATCH - Update activity
export async function PATCH(request, { params }) {
  try {
    await dbConnect()
    
    const userId = await verifyToken(request)
    const { cropId, activityId } = params
    const updateData = await request.json()

    // Find the crop calendar and update the specific activity
    const cropCalendar = await CropCalendar.findOne({
      _id: cropId,
      userId: userId
    })

    if (!cropCalendar) {
      return NextResponse.json(
        { error: 'Crop calendar not found' },
        { status: 404 }
      )
    }

    // Find and update the activity
    const activity = cropCalendar.activities.id(activityId)
    if (!activity) {
      return NextResponse.json(
        { error: 'Activity not found' },
        { status: 404 }
      )
    }

    // Update activity properties
    Object.keys(updateData).forEach(key => {
      if (key === 'isCompleted' && updateData[key]) {
        activity.completedAt = new Date()
        activity.status = 'completed'
      } else if (key === 'isCompleted' && !updateData[key]) {
        activity.completedAt = null
        // Recalculate status based on due date
        const today = new Date()
        const diffDays = Math.ceil((activity.dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
        
        if (diffDays < 0) {
          activity.status = 'overdue'
        } else if (diffDays <= 2) {
          activity.status = 'urgent'
        } else {
          activity.status = 'upcoming'
        }
      }
      activity[key] = updateData[key]
    })

    await cropCalendar.save()

    return NextResponse.json({
      success: true,
      message: 'Activity updated successfully',
      activity
    })

  } catch (error) {
    console.error('Update activity error:', error)
    
    if (error.message === 'No token provided' || error.message === 'Invalid token') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to update activity', details: error.message },
      { status: 500 }
    )
  }
}

// DELETE - Delete activity
export async function DELETE(request, { params }) {
  try {
    await dbConnect()
    
    const userId = await verifyToken(request)
    const { cropId, activityId } = params

    // Find the crop calendar and remove the specific activity
    const cropCalendar = await CropCalendar.findOne({
      _id: cropId,
      userId: userId
    })

    if (!cropCalendar) {
      return NextResponse.json(
        { error: 'Crop calendar not found' },
        { status: 404 }
      )
    }

    // Remove the activity
    cropCalendar.activities.id(activityId).remove()
    await cropCalendar.save()

    return NextResponse.json({
      success: true,
      message: 'Activity deleted successfully'
    })

  } catch (error) {
    console.error('Delete activity error:', error)
    
    if (error.message === 'No token provided' || error.message === 'Invalid token') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to delete activity', details: error.message },
      { status: 500 }
    )
  }
}