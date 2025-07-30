'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Bell, 
  Shield, 
  Camera,
  Edit3,
  Save,
  X,
  History,
  Bookmark,
  Heart,
  Download,
  Settings,
  Loader2,
  LogOut,
  ExternalLink
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { useAuth } from '../../contexts/AuthContext'
import ProtectedRoute from '../../components/ProtectedRoute'
import Navigation from '../../components/Navigation'
import { useDiseaseDetections, useBookmarks } from '../../hooks/useRealTimeData'

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  region: z.string().min(1, 'Please select your region'),
  language: z.string().min(1, 'Please select your preferred language'),
})

type ProfileForm = z.infer<typeof profileSchema>

const regions = [
  'Andhra Pradesh', 'Bihar', 'Gujarat', 'Haryana', 'Karnataka', 
  'Madhya Pradesh', 'Maharashtra', 'Punjab', 'Rajasthan', 'Tamil Nadu',
  'Telangana', 'Uttar Pradesh', 'West Bengal'
]

const languages = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिंदी (Hindi)' },
  { code: 'te', name: 'తెలుగు (Telugu)' },
  { code: 'ta', name: 'தமிழ் (Tamil)' },
  { code: 'bn', name: 'বাংলা (Bengali)' },
  { code: 'mr', name: 'मराठी (Marathi)' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ (Punjabi)' },
]

const mockDiseaseHistory = [
  { id: '1', crop: 'Tomato', disease: 'Leaf Blight', date: '2024-01-10', severity: 'Medium' },
  { id: '2', crop: 'Rice', disease: 'Brown Spot', date: '2024-01-05', severity: 'Low' },
  { id: '3', crop: 'Cotton', disease: 'Bollworm', date: '2023-12-28', severity: 'High' },
]

const mockBookmarks = [
  { id: '1', title: 'Modern Drip Irrigation Techniques', type: 'Article', date: '2024-01-08' },
  { id: '2', title: 'PM-KISAN Scheme Details', type: 'Scheme', date: '2024-01-06' },
  { id: '3', title: 'Organic Pest Control Methods', type: 'Video', date: '2024-01-04' },
]

function ProfilePageContent() {
  const { user, loading: authLoading, token, updateProfile, logout } = useAuth()
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  
  // Fetch real data
  const { data: diseaseData, loading: diseaseLoading } = useDiseaseDetections()
  const { data: bookmarksData, loading: bookmarksLoading } = useBookmarks()
  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    push: true,
    weather: true,
    schemes: true,
    diseases: true
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema)
  })

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !token) {
      router.push('/login')
    }
  }, [authLoading, token, router])

  // Update form when user data loads
  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        region: user.region,
        language: user.language
      })
      setNotifications(user.notifications)
    }
  }, [user, reset])

  // Helper functions for bookmarks
  const getCategoryColor = (category: string) => {
    const colors = {
      central: 'bg-blue-100 text-blue-700',
      state: 'bg-green-100 text-green-700',
      market: 'bg-yellow-100 text-yellow-700',
      weather: 'bg-red-100 text-red-700',
      technology: 'bg-purple-100 text-purple-700'
    }
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-700'
  }

  const getCategoryName = (category: string) => {
    const names = {
      central: 'Central Schemes',
      state: 'State Schemes',
      market: 'Market Updates',
      weather: 'Weather Alerts',
      technology: 'Technology'
    }
    return names[category as keyof typeof names] || category
  }

  const removeBookmark = async (newsId: string) => {
    try {
      const response = await fetch(`/api/bookmarks?newsId=${newsId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
      
      if (response.ok) {
        toast.success('Bookmark removed successfully')
        // Refresh bookmarks data
        window.location.reload()
      } else {
        const error = await response.json()
        toast.error(error.error || 'Failed to remove bookmark')
      }
    } catch (error) {
      console.error('Failed to remove bookmark:', error)
      toast.error('Failed to remove bookmark. Please try again.')
    }
  }

  // Show loading screen while authenticating
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </div>
    )
  }

  // Don't render if not authenticated (will redirect)
  if (!user || !token) {
    return null
  }

  const onSubmit = async (data: ProfileForm) => {
    try {
      await updateProfile(data)
      setIsEditing(false)
      toast.success('Profile updated successfully!')
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile')
    }
  }



  const updateNotifications = async (key: string, value: boolean) => {
    try {
      const updatedNotifications = { ...notifications, [key]: value }
      setNotifications(updatedNotifications)
      await updateProfile({ notifications: updatedNotifications })
      toast.success('Notification preferences updated')
    } catch (error: any) {
      toast.error('Failed to update notification preferences')
      // Revert the change
      setNotifications(notifications)
    }
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      toast.success('Profile updated successfully!')
      setIsEditing(false)
    } catch (error) {
      toast.error('Failed to update profile. Please try again.')
    }
  }

  const handleCancel = () => {
    reset()
    setIsEditing(false)
  }

  const updateNotificationSetting = (key: string, value: boolean) => {
    setNotifications(prev => ({ ...prev, [key]: value }))
    toast.success('Notification settings updated!')
  }

  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'history', name: 'Disease History', icon: History },
    { id: 'bookmarks', name: 'Bookmarks', icon: Bookmark },
    { id: 'settings', name: 'Settings', icon: Settings }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <Navigation />
      
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-4 py-3">
            <Link href="/dashboard" className="p-2 hover:bg-gray-100 rounded-lg">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card">
              {/* Profile Picture */}
              <div className="text-center mb-6">
                <div className="relative inline-block">
                  <div className="w-24 h-24 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <User className="w-12 h-12 text-white" />
                  </div>
                  <button className="absolute bottom-0 right-0 w-8 h-8 bg-white border-2 border-gray-200 rounded-full flex items-center justify-center hover:bg-gray-50">
                    <Camera className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{user.name}</h2>
                <p className="text-gray-600">Farmer • {user.region}</p>
              </div>

              {/* Navigation */}
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                        activeTab === tab.id
                          ? 'bg-primary-50 text-primary-700 border border-primary-200'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{tab.name}</span>
                    </button>
                  )
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === 'profile' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-gray-900">Personal Information</h3>
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={handleCancel}
                        className="flex items-center space-x-2 text-gray-600 hover:text-gray-700"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  )}
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name
                      </label>
                      {isEditing ? (
                        <div>
                          <input
                            {...register('name')}
                            className="input-field"
                            placeholder="Enter your full name"
                          />
                          {errors.name && (
                            <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                          <User className="w-5 h-5 text-gray-400" />
                          <span className="text-gray-900">{user.name}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                      </label>
                      {isEditing ? (
                        <div>
                          <input
                            {...register('email')}
                            type="email"
                            className="input-field"
                            placeholder="Enter your email"
                          />
                          {errors.email && (
                            <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                          <Mail className="w-5 h-5 text-gray-400" />
                          <span className="text-gray-900">{user.email}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number
                      </label>
                      {isEditing ? (
                        <input
                          {...register('phone')}
                          type="tel"
                          className="input-field"
                          placeholder="Enter your phone number"
                        />
                      ) : (
                        <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                          <Phone className="w-5 h-5 text-gray-400" />
                          <span className="text-gray-900">{user.phone || 'Not provided'}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Region/State
                      </label>
                      {isEditing ? (
                        <div>
                          <select {...register('region')} className="input-field">
                            {regions.map((region) => (
                              <option key={region} value={region}>
                                {region}
                              </option>
                            ))}
                          </select>
                          {errors.region && (
                            <p className="mt-1 text-sm text-red-600">{errors.region.message}</p>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                          <MapPin className="w-5 h-5 text-gray-400" />
                          <span className="text-gray-900">{user.region}</span>
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Preferred Language
                      </label>
                      {isEditing ? (
                        <div>
                          <select {...register('language')} className="input-field">
                            {languages.map((lang) => (
                              <option key={lang.code} value={lang.code}>
                                {lang.name}
                              </option>
                            ))}
                          </select>
                          {errors.language && (
                            <p className="mt-1 text-sm text-red-600">{errors.language.message}</p>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                          <Globe className="w-5 h-5 text-gray-400" />
                          <span className="text-gray-900">
                            {languages.find(lang => lang.code === user.language)?.name || user.language}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {isEditing && (
                    <div className="flex justify-end">
                      <button type="submit" className="btn-primary flex items-center space-x-2">
                        <Save className="w-4 h-4" />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  )}
                </form>
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card"
              >
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Disease Detection History</h3>
                
                <div className="space-y-4">
                  {diseaseLoading ? (
                    <div className="text-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-primary-600 mx-auto mb-2" />
                      <p className="text-gray-600">Loading disease history...</p>
                    </div>
                  ) : diseaseData?.detections?.length > 0 ? (
                    diseaseData.detections.map((record: any) => (
                      <div key={record._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                            <Camera className="w-6 h-6 text-red-600" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{record.cropType} - {record.detectedDisease}</h4>
                            <p className="text-sm text-gray-600">{new Date(record.createdAt).toLocaleDateString()}</p>
                            <p className="text-xs text-gray-500">{record.confidence}% confidence</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            record.severity === 'high' ? 'bg-red-100 text-red-700' :
                            record.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {record.severity}
                          </span>
                          
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            record.isResolved ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                          }`}>
                            {record.isResolved ? 'Resolved' : 'Active'}
                          </span>
                          
                          <button className="p-2 text-gray-400 hover:text-gray-600">
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No disease detection history found</p>
                      <Link href="/detect" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                        Start detecting diseases
                      </Link>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'bookmarks' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card"
              >
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Saved Resources</h3>
                
                <div className="space-y-4">
                  {bookmarksLoading ? (
                    <div className="text-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-primary-600 mx-auto mb-2" />
                      <p className="text-gray-600">Loading bookmarks...</p>
                    </div>
                  ) : bookmarksData?.bookmarks?.length > 0 ? (
                    bookmarksData.bookmarks.map((bookmark: any, index: number) => (
                      <div key={bookmark.newsId || index} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(bookmark.category)}`}>
                                {getCategoryName(bookmark.category)}
                              </span>
                              <span className="text-xs text-gray-500">
                                {bookmark.region}
                              </span>
                            </div>
                            
                            <h4 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                              {bookmark.title}
                            </h4>
                            
                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                              {bookmark.summary}
                            </p>
                            
                            <div className="flex items-center justify-between text-xs text-gray-500">
                              <span>
                                Bookmarked on {new Date(bookmark.bookmarkedAt).toLocaleDateString()}
                              </span>
                              <span>
                                Published: {new Date(bookmark.date).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2 ml-4">
                            {typeof bookmark.source === 'object' && bookmark.source.url && (
                              <a 
                                href={bookmark.source.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center space-x-1"
                              >
                                <span>View</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                            <button 
                              onClick={() => removeBookmark(bookmark.newsId)}
                              className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                              title="Remove bookmark"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Bookmark className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No bookmarks saved yet</p>
                      <p className="text-sm text-gray-500">Start bookmarking news articles from the news section</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Notification Settings */}
                <div className="card">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">Notification Preferences</h3>
                  
                  <div className="space-y-4">
                    {Object.entries({
                      push: 'Push Notifications',
                      weather: 'Weather Alerts',
                      schemes: 'New Schemes & Updates',
                      diseases: 'Disease Alerts'
                    }).map(([key, label]) => (
                      <div key={key} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Bell className="w-5 h-5 text-gray-400" />
                          <span className="text-gray-900">{label}</span>
                        </div>
                        
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notifications[key as keyof typeof notifications]}
                            onChange={(e) => updateNotificationSetting(key, e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Privacy & Security */}
                <div className="card">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">Privacy & Security</h3>
                  
                  <div className="space-y-4">
                    <button className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center space-x-3">
                        <Shield className="w-5 h-5 text-gray-400" />
                        <span className="text-gray-900">Change Password</span>
                      </div>
                      <span className="text-gray-400">›</span>
                    </button>
                    
                    <button className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center space-x-3">
                        <Shield className="w-5 h-5 text-gray-400" />
                        <span className="text-gray-900">Privacy Settings</span>
                      </div>
                      <span className="text-gray-400">›</span>
                    </button>
                    
                    <button className="w-full flex items-center justify-between p-3 bg-red-50 rounded-lg hover:bg-red-100 transition-colors text-red-600">
                      <div className="flex items-center space-x-3">
                        <X className="w-5 h-5" />
                        <span>Delete Account</span>
                      </div>
                      <span className="text-red-400">›</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfilePageContent />
    </ProtectedRoute>
  )
}