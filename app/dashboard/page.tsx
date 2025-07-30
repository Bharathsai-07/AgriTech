'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import TTSButton from '../../components/TTSButton'
import WeatherWidget from '../../components/WeatherWidget'
import { useAuth } from '../../contexts/AuthContext'
import { useCropCalendar, useDiseaseDetections, useNews } from '../../hooks/useRealTimeData'
import ProtectedRoute from '../../components/ProtectedRoute'
import LanguageSwitcher from '../../components/LanguageSwitcher'
import { useTranslation } from 'react-i18next'
import CropCalendarTimeline from '../../components/CropCalendarTimeline'
import CropCalendarWidget from '../../components/CropCalendarWidget'
import NotificationDropdown from '../../components/NotificationDropdown'
import Navigation from '../../components/Navigation'

import { 
  Calendar, 
  Camera, 
  MessageCircle, 
  Newspaper, 
  BookOpen, 
  User,
  Sun,
  Cloud,
  Droplets,
  Thermometer,
  AlertTriangle,
  TrendingUp,
  Plus,
  Bell,
  Settings,
  Loader2
} from 'lucide-react'

function DashboardPageContent() {
  const { user, loading: authLoading, token } = useAuth()
  const router = useRouter()
  const { t } = useTranslation('common')
  const [currentTime] = useState(new Date())
  const [showCropCalendar, setShowCropCalendar] = useState(false)
  
  // Fetch real-time data
  const { data: cropData, loading: cropLoading } = useCropCalendar()
  const { data: diseaseData, loading: diseaseLoading } = useDiseaseDetections()
  const { data: newsData, loading: newsLoading } = useNews({ category: 'central' })
  
  // Fetch weather data for stats
  const [weatherData, setWeatherData] = useState<any>(null)
  
  useEffect(() => {
    if (user?.region) {
      fetch(`/api/weather?region=${user.region}`)
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setWeatherData(data.data)
          }
        })
        .catch(err => console.error('Failed to fetch weather:', err))
    }
  }, [user?.region])

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !token) {
      router.push('/login')
    }
  }, [authLoading, token, router])

  // Listen for custom event to show crop calendar
  useEffect(() => {
    const handleShowCropCalendar = () => {
      setShowCropCalendar(true)
    }

    window.addEventListener('showCropCalendar', handleShowCropCalendar)
    return () => window.removeEventListener('showCropCalendar', handleShowCropCalendar)
  }, [])

  const getGreeting = () => {
    const hour = currentTime.getHours()
    if (hour < 12) return t('dashboard.greeting.morning')
    if (hour < 17) return t('dashboard.greeting.afternoon')
    return t('dashboard.greeting.evening')
  }

  // Process real-time data
  const cropCalendarData = {
    currentSeason: getCurrentSeason(),
    nextActivity: getNextActivity(),
    activeCrops: getActiveCrops()
  }

  function getCurrentSeason() {
    const month = new Date().getMonth() + 1
    if (month >= 6 && month <= 10) return 'Kharif'
    if (month >= 11 || month <= 3) return 'Rabi'
    return 'Zaid'
  }

  function getNextActivity() {
    if (cropData?.cropCalendars?.length > 0) {
      const upcomingActivities = cropData.cropCalendars
        .flatMap((crop: any) => crop.activities)
        .filter((activity: any) => !activity.isCompleted)
        .sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      
      if (upcomingActivities.length > 0) {
        const nextActivity = upcomingActivities[0]
        const dueDate = new Date(nextActivity.dueDate)
        const today = new Date()
        const diffTime = dueDate.getTime() - today.getTime()
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        
        if (diffDays === 0) return `${nextActivity.name} due today`
        if (diffDays === 1) return `${nextActivity.name} due tomorrow`
        if (diffDays > 0) return `${nextActivity.name} due in ${diffDays} days`
        return `${nextActivity.name} overdue by ${Math.abs(diffDays)} days`
      }
    }
    return 'No upcoming activities'
  }

  function getActiveCrops() {
    if (cropData?.cropCalendars?.length > 0) {
      return cropData.cropCalendars
        .filter((crop: any) => crop.isActive)
        .map((crop: any) => crop.cropName)
    }
    return []
  }

  // Enhanced recent news with more items and details
  const recentNews = newsData?.news?.slice(0, 6) || [
    {
      title: "New PM-KISAN Scheme Benefits Announced for 2024",
      summary: "Government increases direct benefit transfer amount to ₹8,000 per year for eligible farmers",
      category: "Government Schemes",
      date: "2 hours ago",
      priority: "high"
    },
    {
      title: "Monsoon Forecast: Above Normal Rainfall Expected",
      summary: "IMD predicts 106% of normal rainfall this season, beneficial for Kharif crops",
      category: "Weather",
      date: "4 hours ago",
      priority: "medium"
    },
    {
      title: "Rice Export Policy Revised - New Guidelines Released",
      summary: "Export restrictions on non-basmati rice lifted, boosting farmer income prospects",
      category: "Market Updates",
      date: "6 hours ago",
      priority: "high"
    },
    {
      title: "Digital Agriculture Mission Launched in 100 Districts",
      summary: "AI-powered crop monitoring and precision farming tools now available",
      category: "Technology",
      date: "8 hours ago",
      priority: "medium"
    },
    {
      title: "Organic Farming Subsidies Increased by 40%",
      summary: "Enhanced support for organic certification and bio-fertilizer adoption",
      category: "Subsidies",
      date: "12 hours ago",
      priority: "medium"
    },
    {
      title: "Crop Insurance Claims Processing Accelerated",
      summary: "New digital platform reduces claim settlement time to 15 days",
      category: "Insurance",
      date: "1 day ago",
      priority: "low"
    }
  ]
  
  // Get real disease alerts from detection data
  const realDiseaseAlerts = diseaseData?.detections
    ?.filter((detection: any) => !detection.isResolved)
    ?.slice(0, 2)
    ?.map((detection: any) => ({
      id: detection._id,
      message: `${detection.detectedDisease} detected in ${detection.cropType}`,
      severity: detection.severity,
      date: detection.createdAt,
      type: 'detection'
    })) || []

  // Add sample rice disease alerts for demonstration
  const riceDiseaseSamples = [
    {
      id: 'rice-blast-alert',
      message: '🌾 Rice Blast disease risk is high in current weather conditions',
      severity: 'high',
      date: new Date().toISOString(),
      type: 'warning',
      description: 'Humid conditions favor Rice Blast development. Monitor young leaves for diamond-shaped lesions with gray centers.',
      prevention: 'Apply preventive fungicide spray (Tricyclazole) and ensure proper field drainage. Avoid excessive nitrogen fertilization.'
    },
    {
      id: 'brown-spot-alert', 
      message: '🍂 Brown Spot disease detected in nearby rice fields',
      severity: 'medium',
      date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      type: 'advisory',
      description: 'Brown Spot causes circular brown lesions on leaves and can reduce grain quality by up to 45%.',
      prevention: 'Maintain balanced nutrition (avoid potassium deficiency) and avoid water stress. Remove infected plant debris and apply copper-based fungicides.'
    }
  ]

  // Combine real alerts with rice disease samples
  const diseaseAlerts = [...realDiseaseAlerts, ...riceDiseaseSamples].slice(0, 3)

  // Show loading screen while authenticating
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-green-50 flex items-center justify-center">
        <div className="text-center animate-bounce-in">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-3xl flex items-center justify-center mb-6 mx-auto shadow-2xl animate-pulse-glow">
            <Loader2 className="w-10 h-10 animate-spin text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gradient mb-2">Loading Agri AI</h2>
          <p className="text-gray-600 font-medium">{t('common.loading')}</p>
          <div className="mt-4 w-32 h-1 bg-gray-200 rounded-full mx-auto overflow-hidden">
            <div className="h-full bg-gradient-to-r from-primary-500 to-primary-400 rounded-full animate-shimmer"></div>
          </div>
        </div>
      </div>
    )
  }

  // Don't render if not authenticated (will redirect)
  if (!user || !token) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-green-50">
      {/* Header */}
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Greeting Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-12"
        >
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary-600 to-secondary-600 rounded-3xl blur opacity-20 animate-pulse-glow"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-4xl font-bold text-gradient font-display mb-3">
                    {getGreeting()}, {user.name}! 
                    <span className="inline-block ml-2 animate-float">🌾</span>
                  </h1>
                  <p className="text-gray-600 text-lg font-medium">
                    {t('dashboard.greeting.subtitle')}
                  </p>
                  <div className="flex items-center space-x-4 mt-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span>System Online</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date().toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </div>
                  </div>
                </div>
                <div className="hidden lg:block">
                  <div className="w-24 h-24 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center shadow-2xl animate-float">
                    <span className="text-3xl">🚜</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>



        {/* Compact Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.4, ease: "easeOut" }}
            className="group"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <div className="absolute top-0 right-0 w-12 h-12 bg-white/10 rounded-full -mr-6 -mt-6"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <Thermometer className="w-4 h-4 text-white" />
                  </div>
                  <div className="text-white/60 text-xs font-medium">
                    {t('dashboard.stats.temperature')}
                  </div>
                </div>
                <div className="text-2xl font-bold text-white mb-1">
                  {weatherData?.current?.temperature ? `${weatherData.current.temperature}°C` : '--°C'}
                </div>
                <div className="text-white/80 text-xs">
                  Feels like {weatherData?.current?.feelsLike || '--'}°C
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.4, ease: "easeOut" }}
            className="group"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <div className="absolute top-0 right-0 w-12 h-12 bg-white/10 rounded-full -mr-6 -mt-6"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <Droplets className="w-4 h-4 text-white" />
                  </div>
                  <div className="text-white/60 text-xs font-medium">
                    {t('dashboard.stats.humidity')}
                  </div>
                </div>
                <div className="text-2xl font-bold text-white mb-1">
                  {weatherData?.current?.humidity ? `${weatherData.current.humidity}%` : '--%'}
                </div>
                <div className="text-white/80 text-xs">
                  Optimal for crops
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.4, ease: "easeOut" }}
            className="group"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <div className="absolute top-0 right-0 w-12 h-12 bg-white/10 rounded-full -mr-6 -mt-6"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <Sun className="w-4 h-4 text-white" />
                  </div>
                  <div className="text-white/60 text-xs font-medium">
                    {t('dashboard.stats.season')}
                  </div>
                </div>
                <div className="text-2xl font-bold text-white mb-1">
                  {cropCalendarData.currentSeason}
                </div>
                <div className="text-white/80 text-xs">
                  Current season
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.4, ease: "easeOut" }}
            className="group"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <div className="absolute top-0 right-0 w-12 h-12 bg-white/10 rounded-full -mr-6 -mt-6"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-white" />
                  </div>
                  <div className="text-white/60 text-xs font-medium">
                    {t('dashboard.stats.activeCrops')}
                  </div>
                </div>
                <div className="text-2xl font-bold text-white mb-1">
                  {cropCalendarData.activeCrops.length}
                </div>
                <div className="text-white/80 text-xs">
                  Growing strong
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Modern Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="card-hover"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-gradient font-display mb-2">
                    {t('dashboard.quickActions.title')}
                  </h2>
                  <p className="text-gray-600">Quick access to your farming tools</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center shadow-lg animate-float">
                  <span className="text-xl">⚡</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                <Link href="/detect" className="group relative h-48 rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-rotate-1">
                  <img 
                    src="/photos/crop disece.jpg" 
                    alt="Detect Disease" 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300"></div>
                  <div className="absolute top-4 left-4">
                    <div className="bg-white/20 backdrop-blur-md rounded-2xl px-3 py-1.5 border border-white/30">
                      <span className="text-white font-bold text-sm drop-shadow-lg">
                        {t('dashboard.quickActions.detectDisease')}
                      </span>
                    </div>
                  </div>
                </Link>
                
                <Link href="/chatbot" className="group relative h-48 rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:rotate-1">
                  <img 
                    src="/photos/chatbot.png" 
                    alt="Ask AgriBot" 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300"></div>
                  <div className="absolute top-4 left-4">
                    <div className="bg-white/20 backdrop-blur-md rounded-2xl px-3 py-1.5 border border-white/30">
                      <span className="text-white font-bold text-sm drop-shadow-lg">
                        {t('dashboard.quickActions.askAgriBot')}
                      </span>
                    </div>
                  </div>
                </Link>
                
                <Link href="/news" className="group relative h-48 rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-rotate-1">
                  <img 
                    src="/photos/news.jpg" 
                    alt="Latest News" 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300"></div>
                  <div className="absolute top-4 left-4">
                    <div className="bg-white/20 backdrop-blur-md rounded-2xl px-3 py-1.5 border border-white/30">
                      <span className="text-white font-bold text-sm drop-shadow-lg">
                        {t('dashboard.quickActions.latestNews')}
                      </span>
                    </div>
                  </div>
                </Link>
                
                <Link href="/hub" className="group relative h-48 rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:rotate-1">
                  <img 
                    src="/photos/knowledge hub.jpg" 
                    alt="Knowledge Hub" 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300"></div>
                  <div className="absolute top-4 left-4">
                    <div className="bg-white/20 backdrop-blur-md rounded-2xl px-3 py-1.5 border border-white/30">
                      <span className="text-white font-bold text-sm drop-shadow-lg">
                        {t('dashboard.quickActions.knowledgeHub')}
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            </motion.div>

            {/* Enhanced Crop Calendar Widget */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <CropCalendarWidget 
                onViewTimeline={() => setShowCropCalendar(!showCropCalendar)} 
                cropData={cropData}
                loading={cropLoading}
              />
            </motion.div>

            {/* Recent News */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">{t('dashboard.latestUpdates.title')}</h2>
                <Link href="/news" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                  {t('dashboard.latestUpdates.viewAll')}
                </Link>
              </div>
              
              <div className="space-y-3">
                {recentNews.map((news: any, index: number) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center mt-0.5">
                      <Newspaper className="w-4 h-4 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-gray-900 mb-1">{news.title}</h4>
                      <p className="text-xs text-gray-600 mb-2">{news.summary}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">{news.date}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          news.priority === 'high' ? 'bg-red-100 text-red-700' :
                          news.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {news.category}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Weather Widget */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 }}
            >
              <WeatherWidget 
                region={user.region || "Maharashtra"}
                showForecast={false}
                showAlerts={true}
                compact={false}
              />
            </motion.div>

            {/* Disease Alerts */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">{t('dashboard.diseaseAlerts.title')}</h2>
                <AlertTriangle className="w-5 h-5 text-orange-500" />
              </div>
              
              <div className="space-y-3">
                {diseaseAlerts.length > 0 ? diseaseAlerts.map((alert: any) => {
                  const isHighSeverity = alert.severity === 'high'
                  const bgColor = isHighSeverity ? 'bg-red-50 border-red-200' : 'bg-orange-50 border-orange-200'
                  const textColor = isHighSeverity ? 'text-red-800' : 'text-orange-800'
                  const iconColor = isHighSeverity ? 'text-red-500' : 'text-orange-500'
                  const dateColor = isHighSeverity ? 'text-red-600' : 'text-orange-600'
                  
                  return (
                    <div key={alert.id} className={`p-3 rounded-lg border ${bgColor}`}>
                      <div className="flex items-start space-x-3">
                        <AlertTriangle className={`w-5 h-5 mt-0.5 ${iconColor}`} />
                        <div className="flex-1">
                          <p className={`text-sm font-medium ${textColor}`}>{alert.message}</p>
                          {alert.description && (
                            <p className={`text-xs mt-1 ${textColor} opacity-90`}>{alert.description}</p>
                          )}
                          {alert.prevention && (
                            <p className={`text-xs mt-2 ${textColor} bg-white bg-opacity-50 p-2 rounded`}>
                              <strong>Prevention:</strong> {alert.prevention}
                            </p>
                          )}
                          <div className="flex items-center justify-between mt-2">
                            <p className={`text-xs ${dateColor}`}>
                              {new Date(alert.date).toLocaleDateString()}
                            </p>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              alert.type === 'warning' ? 'bg-red-100 text-red-700' :
                              alert.type === 'advisory' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-blue-100 text-blue-700'
                            }`}>
                              {alert.type || 'detection'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                }) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-gray-500">{t('dashboard.diseaseAlerts.noAlerts')}</p>
                  </div>
                )}
              </div>
              
              <Link href="/detect" className="block mt-4 text-center btn-primary">
                {t('dashboard.diseaseAlerts.checkCrops')}
              </Link>
            </motion.div>

            {/* Quick Chat */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.0 }}
              className="card"
            >
              <h2 className="text-xl font-semibold text-gray-900 mb-4">{t('dashboard.agriBot.title')}</h2>
              <p className="text-gray-600 text-sm mb-4">
                {t('dashboard.agriBot.subtitle')}
              </p>
              <Link href="/chatbot" className="block text-center btn-secondary">
                {t('dashboard.agriBot.startChat')}
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Full Crop Calendar Timeline */}
        {showCropCalendar && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8"
          >
            <CropCalendarTimeline />
          </motion.div>
        )}
      </div>

      {/* Modern Floating Action Button */}
      <div className="fixed bottom-8 right-8 z-40">
        <button 
          onClick={() => setShowCropCalendar(!showCropCalendar)}
          className="group relative w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white rounded-2xl shadow-2xl hover:shadow-glow flex items-center justify-center transition-all duration-300 transform hover:scale-110 animate-float"
          title={showCropCalendar ? 'Hide Crop Calendar' : 'Show Crop Calendar'}
        >
          <div className="absolute inset-0 bg-white/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative z-10 transform group-hover:rotate-180 transition-transform duration-300">
            {showCropCalendar ? <Calendar className="w-7 h-7" /> : <Plus className="w-7 h-7" />}
          </div>
          
          {/* Ripple effect */}
          <div className="absolute inset-0 rounded-2xl bg-white/30 scale-0 group-active:scale-100 transition-transform duration-200"></div>
          
          {/* Notification badge */}
          {cropData?.cropCalendars?.some((crop: any) => crop.hasUrgentTasks) && (
            <div className="notification-badge">
              !
            </div>
          )}
        </button>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardPageContent />
    </ProtectedRoute>
  )
}