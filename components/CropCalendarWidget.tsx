'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/contexts/AuthContext'

import {
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle,
  ChevronRight,
  Sprout,
  Droplets,
  Bug,
  Leaf
} from 'lucide-react'

interface Activity {
  _id: string
  name: string
  description: string
  dueDate: string
  isCompleted: boolean
  priority: 'low' | 'medium' | 'high'
  stage: string
  status: 'completed' | 'urgent' | 'upcoming' | 'overdue'
}

interface CropCalendar {
  _id: string
  cropName: string
  variety: string
  season: string
  activities: Activity[]
  isActive: boolean
}

const stageIcons = {
  landPreparation: '🚜',
  sowing: '🌱',
  irrigation: '💧',
  pestControl: '🐛',
  fertilizing: '🍃',
  flowering: '🌻',
  harvesting: '🌾',
  postHarvest: '🧺'
}

const statusColors = {
  completed: 'text-green-600 bg-green-100',
  urgent: 'text-red-600 bg-red-100',
  upcoming: 'text-blue-600 bg-blue-100',
  overdue: 'text-red-800 bg-red-200'
}

interface CropCalendarWidgetProps {
  onViewTimeline?: () => void
  cropData?: any
  loading?: boolean
}

export default function CropCalendarWidget({ onViewTimeline, cropData, loading = false }: CropCalendarWidgetProps) {
  const { t } = useTranslation('common')
  
  // Use data from props if available, otherwise fetch independently
  const [cropCalendars, setCropCalendars] = useState<CropCalendar[]>([])
  const [upcomingActivities, setUpcomingActivities] = useState<any[]>([])
  const [internalLoading, setInternalLoading] = useState(true)
  const { token } = useAuth()

  useEffect(() => {
    if (cropData) {
      // Use data from props (from dashboard hook)
      setCropCalendars(cropData.cropCalendars || [])
      setUpcomingActivities(cropData.upcomingActivities || [])
      setInternalLoading(false)
    } else if (token) {
      // Fetch data independently if not provided
      fetchCropCalendars()
    }
  }, [cropData, token])

  const fetchCropCalendars = async () => {
    if (!token) {
      setInternalLoading(false)
      return
    }

    try {
      setInternalLoading(true)
      const response = await fetch('/api/crop-calendar', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setCropCalendars(data.cropCalendars || [])
        setUpcomingActivities(data.upcomingActivities || [])
      } else {
        console.error('Failed to fetch crop calendars:', response.status)
      }
    } catch (error) {
      console.error('Failed to fetch crop calendars:', error)
    } finally {
      setInternalLoading(false)
    }
  }

  const getCurrentSeason = () => {
    const month = new Date().getMonth() + 1
    if (month >= 6 && month <= 10) return 'Kharif'
    if (month >= 11 || month <= 3) return 'Rabi'
    return 'Zaid'
  }

  const getNextActivity = () => {
    if (upcomingActivities.length > 0) {
      const nextActivity = upcomingActivities[0]
      const daysUntilDue = Math.ceil(nextActivity.daysUntilDue)
      
      if (daysUntilDue === 0) return `${nextActivity.activity.name} due today`
      if (daysUntilDue === 1) return `${nextActivity.activity.name} due tomorrow`
      if (daysUntilDue > 0) return `${nextActivity.activity.name} due in ${daysUntilDue} days`
      return `${nextActivity.activity.name} overdue by ${Math.abs(daysUntilDue)} days`
    }
    return 'No upcoming activities'
  }

  const getActiveCrops = () => {
    return cropCalendars
      .filter(crop => crop.isActive)
      .map(crop => crop.cropName)
  }

  const getActivityStats = () => {
    const allActivities = cropCalendars.flatMap(crop => crop.activities)
    const completed = allActivities.filter(activity => activity.isCompleted).length
    const urgent = allActivities.filter(activity => activity.status === 'urgent' && !activity.isCompleted).length
    const upcoming = allActivities.filter(activity => activity.status === 'upcoming' && !activity.isCompleted).length
    const overdue = allActivities.filter(activity => activity.status === 'overdue' && !activity.isCompleted).length
    
    return { completed, urgent, upcoming, overdue, total: allActivities.length }
  }

  if (loading || internalLoading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  const activeCrops = getActiveCrops()
  const stats = getActivityStats()
  const currentSeason = getCurrentSeason()
  const nextActivity = getNextActivity()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">{t('dashboard.cropCalendar.title')}</h2>
        <div className="flex items-center space-x-2">
          {onViewTimeline && (
            <button
              onClick={onViewTimeline}
              className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center space-x-1"
            >
              <span>View Timeline</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
          <Calendar className="w-5 h-5 text-gray-400" />
        </div>
      </div>
      
      <div className="space-y-4">
        {/* Current Season & Next Activity */}
        <div className="flex items-center justify-between p-3 bg-primary-50 rounded-lg">
          <div className="flex-1">
            <p className="font-medium text-primary-900">
              {t('dashboard.cropCalendar.currentSeason')}: {currentSeason}
            </p>
            <p className="text-sm text-primary-700">{nextActivity}</p>
          </div>
          <div className="text-primary-600">
            <Calendar className="w-6 h-6" />
          </div>
        </div>
        
        {/* Active Crops */}
        <div>
          <h3 className="font-medium text-gray-900 mb-2">
            {t('dashboard.cropCalendar.activeCropsTitle')} ({activeCrops.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {activeCrops.length > 0 ? (
              activeCrops.map((crop: string, index: number) => (
                <span key={index} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm flex items-center space-x-1">
                  <Sprout className="w-3 h-3" />
                  <span>{crop}</span>
                </span>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No active crops</p>
            )}
          </div>
        </div>

        {/* Activity Stats */}
        <div className="grid grid-cols-4 gap-3 pt-4 border-t">
          <div className="text-center">
            <div className="text-lg font-bold text-green-600 flex items-center justify-center space-x-1">
              <CheckCircle className="w-4 h-4" />
              <span>{stats.completed}</span>
            </div>
            <div className="text-xs text-gray-500">Completed</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-red-600 flex items-center justify-center space-x-1">
              <AlertTriangle className="w-4 h-4" />
              <span>{stats.urgent}</span>
            </div>
            <div className="text-xs text-gray-500">Urgent</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600 flex items-center justify-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>{stats.upcoming}</span>
            </div>
            <div className="text-xs text-gray-500">Upcoming</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-red-800 flex items-center justify-center space-x-1">
              <AlertTriangle className="w-4 h-4" />
              <span>{stats.overdue}</span>
            </div>
            <div className="text-xs text-gray-500">Overdue</div>
          </div>
        </div>

        {/* Upcoming Activities Preview */}
        {upcomingActivities.length > 0 && (
          <div className="pt-4 border-t">
            <h3 className="font-medium text-gray-900 mb-2">Next Activities</h3>
            <div className="space-y-2">
              {upcomingActivities.slice(0, 3).map((item: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className="text-lg">
                      {stageIcons[item.activity.stage as keyof typeof stageIcons]}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{item.activity.name}</p>
                      <p className="text-xs text-gray-500">{item.cropName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[item.activity.status as keyof typeof statusColors]}`}>
                      {Math.ceil(item.daysUntilDue) === 0 ? 'Today' : 
                       Math.ceil(item.daysUntilDue) === 1 ? 'Tomorrow' :
                       Math.ceil(item.daysUntilDue) > 0 ? `${Math.ceil(item.daysUntilDue)}d` :
                       `${Math.abs(Math.ceil(item.daysUntilDue))}d overdue`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}


      </div>
    </motion.div>
  )
}