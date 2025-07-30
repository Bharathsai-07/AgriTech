'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/contexts/AuthContext'
import {
  Bell,
  BellRing,
  Clock,
  AlertTriangle,
  CheckCircle,
  Calendar,
  X,
  Eye
} from 'lucide-react'

interface UrgentTask {
  id: string
  cropName: string
  activityName: string
  description: string
  dueDate: string
  daysUntilDue: number
  priority: 'high' | 'medium' | 'low'
  stage: string
  status: 'urgent' | 'overdue'
}

interface NotificationDropdownProps {
  className?: string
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

export default function NotificationDropdown({ className = '' }: NotificationDropdownProps) {
  const { t } = useTranslation('common')
  const { token } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [urgentTasks, setUrgentTasks] = useState<UrgentTask[]>([])
  const [loading, setLoading] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchUrgentTasks()
  }, [token])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const fetchUrgentTasks = async () => {
    if (!token) return

    try {
      setLoading(true)
      const response = await fetch('/api/crop-calendar/urgent-tasks', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setUrgentTasks(data.urgentTasks || [])
        setUnreadCount(data.urgentTasks?.length || 0)
      }
    } catch (error) {
      console.error('Failed to fetch urgent tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDaysUntilDue = (daysUntilDue: number): string => {
    if (daysUntilDue === 0) return 'Due today'
    if (daysUntilDue === 1) return 'Due tomorrow'
    if (daysUntilDue > 0) return `Due in ${daysUntilDue} days`
    return `Overdue by ${Math.abs(daysUntilDue)} days`
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'urgent':
        return 'text-orange-600 bg-orange-100'
      case 'overdue':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const markAsRead = async (taskId: string) => {
    // In a real implementation, you would mark the notification as read
    setUrgentTasks(prev => prev.filter(task => task.id !== taskId))
    setUnreadCount(prev => Math.max(0, prev - 1))
  }

  const markAllAsRead = () => {
    setUrgentTasks([])
    setUnreadCount(0)
  }

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Notification Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
      >
        {unreadCount > 0 ? (
          <BellRing className="w-5 h-5 text-orange-500" />
        ) : (
          <Bell className="w-5 h-5" />
        )}
        
        {/* Notification Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Urgent Farm Tasks
              </h3>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  Mark all read
                </button>
              )}
            </div>

            {/* Notifications List */}
            <div className="max-h-96 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
                </div>
              ) : urgentTasks.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {urgentTasks.map((task) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start space-x-3">
                        {/* Task Icon */}
                        <div className="flex-shrink-0 w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                          <span className="text-sm">
                            {stageIcons[task.stage as keyof typeof stageIcons] || '📋'}
                          </span>
                        </div>

                        {/* Task Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {task.activityName}
                            </p>
                            <button
                              onClick={() => markAsRead(task.id)}
                              className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-1">
                            {task.cropName}
                          </p>
                          
                          <p className="text-xs text-gray-500 mb-2 line-clamp-2">
                            {task.description}
                          </p>

                          <div className="flex items-center justify-between">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                              <Clock className="w-3 h-3 mr-1" />
                              {formatDaysUntilDue(task.daysUntilDue)}
                            </span>
                            
                            <span className="text-xs text-gray-400">
                              {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">
                    No urgent tasks right now
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    You're all caught up! 🎉
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            {urgentTasks.length > 0 && (
              <div className="p-3 border-t border-gray-200 bg-gray-50">
                <button
                  onClick={() => {
                    setIsOpen(false)
                    // Navigate to crop calendar timeline
                    window.dispatchEvent(new CustomEvent('showCropCalendar'))
                  }}
                  className="w-full text-center text-sm text-primary-600 hover:text-primary-700 font-medium py-2"
                >
                  View All Tasks in Calendar
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}