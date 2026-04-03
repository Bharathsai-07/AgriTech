'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/contexts/AuthContext'

import {
  Calendar,
  Plus,
  MapPin,
  Droplets,
  Sprout,
  Bug,
  Leaf,
  Flower,
  Scissors,
  Package,
  CheckCircle,
  AlertCircle,
  Clock,
  Bell,
  BellOff,
  Settings,
  Edit,
  Trash2,
  Eye,
  Filter,
  Search,
  ChevronDown,
  ChevronRight,
  X
} from 'lucide-react'

interface Activity {
  _id: string
  name: string
  description: string
  dueDate: string
  isCompleted: boolean
  priority: 'low' | 'medium' | 'high'
  stage: string
  icon: string
  alertEnabled: boolean
  status: 'completed' | 'urgent' | 'upcoming' | 'overdue'
  tips: string[]
}

interface CropCalendar {
  _id: string
  cropName: string
  variety: string
  season: string
  cropType: string
  soilType: string
  region: {
    state: string
    district: string
  }
  fieldSize: {
    area: number
    unit: string
  }
  plantingDate: string
  expectedHarvestDate: string
  activities: Activity[]
  currentStage: string
  isActive: boolean
  languagePreference: string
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

const stageColors = {
  landPreparation: 'bg-amber-100 text-amber-800 border-amber-200',
  sowing: 'bg-green-100 text-green-800 border-green-200',
  irrigation: 'bg-blue-100 text-blue-800 border-blue-200',
  pestControl: 'bg-red-100 text-red-800 border-red-200',
  fertilizing: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  flowering: 'bg-pink-100 text-pink-800 border-pink-200',
  harvesting: 'bg-orange-100 text-orange-800 border-orange-200',
  postHarvest: 'bg-purple-100 text-purple-800 border-purple-200'
}

const statusColors = {
  completed: 'bg-green-500',
  urgent: 'bg-red-500',
  upcoming: 'bg-yellow-500',
  overdue: 'bg-red-600'
}

export default function CropCalendarTimeline() {
  const { t } = useTranslation('common')
  const { user, token } = useAuth()
  const [cropCalendars, setCropCalendars] = useState<CropCalendar[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCrop, setSelectedCrop] = useState<string | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [filterStage, setFilterStage] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedActivities, setExpandedActivities] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetchCropCalendars()
  }, [token])

  const fetchCropCalendars = async () => {
    if (!token) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const response = await fetch('/api/crop-calendar', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setCropCalendars(data.cropCalendars || [])
      } else {
        console.error('Failed to fetch crop calendars for timeline:', response.status)
      }
    } catch (error) {
      console.error('Failed to fetch crop calendars for timeline:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleActivityExpansion = (activityId: string) => {
    const newExpanded = new Set(expandedActivities)
    if (newExpanded.has(activityId)) {
      newExpanded.delete(activityId)
    } else {
      newExpanded.add(activityId)
    }
    setExpandedActivities(newExpanded)
  }

  const toggleActivityCompletion = async (cropId: string, activityId: string, isCompleted: boolean) => {
    try {
      const response = await fetch(`/api/crop-calendar/${cropId}/activities/${activityId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isCompleted: !isCompleted })
      })

      if (response.ok) {
        fetchCropCalendars()
      }
    } catch (error) {
      console.error('Failed to update activity:', error)
    }
  }

  const toggleAlert = async (cropId: string, activityId: string, alertEnabled: boolean) => {
    try {
      const response = await fetch(`/api/crop-calendar/${cropId}/activities/${activityId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ alertEnabled: !alertEnabled })
      })

      if (response.ok) {
        fetchCropCalendars()
      }
    } catch (error) {
      console.error('Failed to update alert:', error)
    }
  }

  const getActivityStatus = (activity: Activity): keyof typeof statusColors => {
    if (activity.isCompleted) return 'completed'
    
    const today = new Date()
    const dueDate = new Date(activity.dueDate)
    const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    
    if (diffDays < 0) return 'overdue'
    if (diffDays <= 2) return 'urgent'
    return 'upcoming'
  }

  const formatDaysUntilDue = (dueDate: string): string => {
    const today = new Date()
    const due = new Date(dueDate)
    const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) return t('dashboard.cropCalendar.timeline.dueToday')
    if (diffDays === 1) return t('dashboard.cropCalendar.timeline.dueTomorrow')
    if (diffDays > 0) return t('dashboard.cropCalendar.timeline.dueInDays', { days: diffDays })
    return t('dashboard.cropCalendar.timeline.overdueDays', { days: Math.abs(diffDays) })
  }

  const filteredCropCalendars = cropCalendars.filter(crop => {
    if (searchQuery && !crop.cropName.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false
    }
    return true
  })

  const getFilteredActivities = (activities: Activity[]) => {
    return activities.filter(activity => {
      if (filterStage !== 'all' && activity.stage !== filterStage) return false
      if (filterStatus !== 'all' && getActivityStatus(activity) !== filterStatus) return false
      return true
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('dashboard.cropCalendar.title')}</h2>
          <p className="text-gray-600 mt-1">{t('dashboard.cropCalendar.subtitle')}</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>{t('dashboard.cropCalendar.addCrop')}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border p-4">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex-1 min-w-64">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder={t('dashboard.cropCalendar.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <select
            value={filterStage}
            onChange={(e) => setFilterStage(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">{t('dashboard.cropCalendar.filters.allStages')}</option>
            <option value="landPreparation">{t('dashboard.cropCalendar.stages.landPreparation')}</option>
            <option value="sowing">{t('dashboard.cropCalendar.stages.sowing')}</option>
            <option value="irrigation">{t('dashboard.cropCalendar.stages.irrigation')}</option>
            <option value="pestControl">{t('dashboard.cropCalendar.stages.pestControl')}</option>
            <option value="fertilizing">{t('dashboard.cropCalendar.stages.fertilizing')}</option>
            <option value="flowering">{t('dashboard.cropCalendar.stages.flowering')}</option>
            <option value="harvesting">{t('dashboard.cropCalendar.stages.harvesting')}</option>
            <option value="postHarvest">{t('dashboard.cropCalendar.stages.postHarvest')}</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">{t('dashboard.cropCalendar.filters.allStatus')}</option>
            <option value="completed">{t('dashboard.cropCalendar.status.completed')}</option>
            <option value="urgent">{t('dashboard.cropCalendar.status.urgent')}</option>
            <option value="upcoming">{t('dashboard.cropCalendar.status.upcoming')}</option>
            <option value="overdue">{t('dashboard.cropCalendar.status.overdue')}</option>
          </select>
        </div>
      </div>

      {/* Crop Calendar Timeline */}
      <div className="space-y-6">
        {filteredCropCalendars.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {t('dashboard.cropCalendar.noCrops.title')}
            </h3>
            <p className="text-gray-600 mb-4">
              {t('dashboard.cropCalendar.noCrops.description')}
            </p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn-primary"
            >
              {t('dashboard.cropCalendar.addFirstCrop')}
            </button>
          </div>
        ) : (
          filteredCropCalendars.map((crop) => {
            const filteredActivities = getFilteredActivities(crop.activities)
            
            return (
              <motion.div
                key={crop._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-lg border overflow-hidden"
              >
                {/* Crop Header */}
                <div className="p-6 border-b bg-gradient-to-r from-primary-50 to-primary-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center">
                        <Sprout className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">
                          {crop.cropName} {crop.variety && `(${crop.variety})`}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                          <span className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>{crop.season}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <MapPin className="w-4 h-4" />
                            <span>{crop.region.district}, {crop.region.state}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <span>🌱</span>
                            <span>{crop.soilType} Soil</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <span>📏</span>
                            <span>{crop.fieldSize.area} {crop.fieldSize.unit}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">

                      <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                        <Settings className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <div className="p-6">
                  <div className="relative">
                    {/* Timeline Line */}
                    <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                    
                    <div className="space-y-6">
                      {filteredActivities.map((activity, index) => {
                        const status = getActivityStatus(activity)
                        const isExpanded = expandedActivities.has(activity._id)
                        
                        return (
                          <motion.div
                            key={activity._id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="relative flex items-start space-x-4"
                          >
                            {/* Timeline Dot */}
                            <div className={`relative z-10 w-12 h-12 rounded-full border-4 border-white shadow-lg flex items-center justify-center ${statusColors[status]}`}>
                              <span className="text-white text-lg">
                                {stageIcons[activity.stage as keyof typeof stageIcons]}
                              </span>
                            </div>

                            {/* Activity Card */}
                            <div className="flex-1 bg-gray-50 rounded-lg border">
                              <div className="p-4">
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-3">
                                      <h4 className="font-semibold text-gray-900">
                                        {activity.name}
                                      </h4>
                                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${stageColors[activity.stage as keyof typeof stageColors]}`}>
                                        {t(`dashboard.cropCalendar.stages.${activity.stage}`)}
                                      </span>
                                      <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${statusColors[status]}`}>
                                        {t(`dashboard.cropCalendar.status.${status}`)}
                                      </span>
                                    </div>
                                    <p className="text-gray-600 text-sm mt-1">
                                      {activity.description}
                                    </p>
                                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                                      <span className="flex items-center space-x-1">
                                        <Clock className="w-4 h-4" />
                                        <span>{formatDaysUntilDue(activity.dueDate)}</span>
                                      </span>
                                      <span className="flex items-center space-x-1">
                                        <Calendar className="w-4 h-4" />
                                        <span>{new Date(activity.dueDate).toLocaleDateString()}</span>
                                      </span>
                                    </div>
                                  </div>

                                  <div className="flex items-center space-x-2">
                                    <button
                                      onClick={() => toggleAlert(crop._id, activity._id, activity.alertEnabled)}
                                      className={`p-2 rounded-lg transition-colors ${
                                        activity.alertEnabled 
                                          ? 'text-primary-600 hover:bg-primary-100' 
                                          : 'text-gray-400 hover:bg-gray-100'
                                      }`}
                                      title={activity.alertEnabled ? t('dashboard.cropCalendar.disableAlert') : t('dashboard.cropCalendar.enableAlert')}
                                    >
                                      {activity.alertEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                                    </button>
                                    
                                    <button
                                      onClick={() => toggleActivityCompletion(crop._id, activity._id, activity.isCompleted)}
                                      className={`p-2 rounded-lg transition-colors ${
                                        activity.isCompleted 
                                          ? 'text-green-600 hover:bg-green-100' 
                                          : 'text-gray-400 hover:bg-gray-100'
                                      }`}
                                      title={activity.isCompleted ? t('dashboard.cropCalendar.markIncomplete') : t('dashboard.cropCalendar.markComplete')}
                                    >
                                      <CheckCircle className="w-4 h-4" />
                                    </button>

                                    <button
                                      onClick={() => toggleActivityExpansion(activity._id)}
                                      className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                                    >
                                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                                    </button>


                                  </div>
                                </div>

                                {/* Expanded Content */}
                                <AnimatePresence>
                                  {isExpanded && (
                                    <motion.div
                                      initial={{ opacity: 0, height: 0 }}
                                      animate={{ opacity: 1, height: 'auto' }}
                                      exit={{ opacity: 0, height: 0 }}
                                      className="mt-4 pt-4 border-t border-gray-200"
                                    >
                                      {activity.tips && activity.tips.length > 0 && (
                                        <div>
                                          <h5 className="font-medium text-gray-900 mb-2">
                                            {t('dashboard.cropCalendar.tips')}
                                          </h5>
                                          <ul className="space-y-1">
                                            {activity.tips.map((tip, tipIndex) => (
                                              <li key={tipIndex} className="text-sm text-gray-600 flex items-start space-x-2">
                                                <span className="text-primary-600 mt-1">•</span>
                                                <span>{tip}</span>
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </div>
                          </motion.div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })
        )}
      </div>

      {/* Create Crop Form Modal */}
      <AnimatePresence>
        {showCreateForm && (
          <CreateCropModal
            onClose={() => setShowCreateForm(false)}
            onSuccess={() => {
              setShowCreateForm(false)
              fetchCropCalendars()
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

// Create Crop Modal Component
function CreateCropModal({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) {
  const { t } = useTranslation('common')
  const { token } = useAuth()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    cropType: '',
    cropName: '',
    variety: '',
    season: '',
    soilType: '',
    region: {
      state: '',
      district: ''
    },
    fieldSize: {
      area: '',
      unit: 'acres'
    },
    plantingDate: '',
    expectedHarvestDate: '',
    languagePreference: 'en'
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const submitData = {
        ...formData,
        fieldSize: {
          ...formData.fieldSize,
          area: parseFloat(formData.fieldSize.area)
        }
      }

      const response = await fetch('/api/crop-calendar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(submitData)
      })

      if (response.ok) {
        onSuccess()
      } else {
        const errorData = await response.json()
        console.error('Failed to create crop calendar:', errorData)
        // You could add a toast notification here instead of alert
        alert(`Failed to create crop calendar: ${errorData.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error creating crop calendar:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">
              {t('dashboard.cropCalendar.createCrop.title')}
            </h3>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Crop Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('dashboard.cropCalendar.createCrop.cropType')}
                </label>
                <select
                  value={formData.cropType}
                  onChange={(e) => setFormData({ ...formData, cropType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="">{t('dashboard.cropCalendar.createCrop.selectCropType')}</option>
                  <option value="Rice">Rice</option>
                  <option value="Wheat">Wheat</option>
                  <option value="Cotton">Cotton</option>
                  <option value="Sugarcane">Sugarcane</option>
                  <option value="Maize">Maize</option>
                  <option value="Pulses">Pulses</option>
                  <option value="Oilseeds">Oilseeds</option>
                  <option value="Fruits">Fruits</option>
                  <option value="Vegetables">Vegetables</option>
                  <option value="Spices">Spices</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('dashboard.cropCalendar.createCrop.cropName')}
                </label>
                <input
                  type="text"
                  value={formData.cropName}
                  onChange={(e) => setFormData({ ...formData, cropName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('dashboard.cropCalendar.createCrop.variety')}
                </label>
                <input
                  type="text"
                  value={formData.variety}
                  onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('dashboard.cropCalendar.createCrop.season')}
                </label>
                <select
                  value={formData.season}
                  onChange={(e) => setFormData({ ...formData, season: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="">{t('dashboard.cropCalendar.createCrop.selectSeason')}</option>
                  <option value="Kharif">Kharif</option>
                  <option value="Rabi">Rabi</option>
                  <option value="Zaid">Zaid</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('dashboard.cropCalendar.createCrop.soilType')}
                </label>
                <select
                  value={formData.soilType}
                  onChange={(e) => setFormData({ ...formData, soilType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="">{t('dashboard.cropCalendar.createCrop.selectSoilType')}</option>
                  <option value="Alluvial">Alluvial</option>
                  <option value="Black">Black</option>
                  <option value="Red">Red</option>
                  <option value="Laterite">Laterite</option>
                  <option value="Desert">Desert</option>
                  <option value="Mountain">Mountain</option>
                  <option value="Saline">Saline</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('dashboard.cropCalendar.createCrop.state')}
                </label>
                <input
                  type="text"
                  value={formData.region.state}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    region: { ...formData.region, state: e.target.value }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('dashboard.cropCalendar.createCrop.district')}
                </label>
                <input
                  type="text"
                  value={formData.region.district}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    region: { ...formData.region, district: e.target.value }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('dashboard.cropCalendar.createCrop.fieldSize')}
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={formData.fieldSize.area}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      fieldSize: { ...formData.fieldSize, area: e.target.value }
                    })}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    required
                  />
                  <select
                    value={formData.fieldSize.unit}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      fieldSize: { ...formData.fieldSize, unit: e.target.value }
                    })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="acres">Acres</option>
                    <option value="hectares">Hectares</option>
                    <option value="bigha">Bigha</option>
                    <option value="katha">Katha</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('dashboard.cropCalendar.createCrop.plantingDate')}
                </label>
                <input
                  type="date"
                  value={formData.plantingDate}
                  onChange={(e) => setFormData({ ...formData, plantingDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('dashboard.cropCalendar.createCrop.expectedHarvestDate')}
                </label>
                <input
                  type="date"
                  value={formData.expectedHarvestDate}
                  onChange={(e) => setFormData({ ...formData, expectedHarvestDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-6 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
              >
                {loading ? t('common.creating') : t('dashboard.cropCalendar.createCrop.create')}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  )
}