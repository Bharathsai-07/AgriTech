'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useAuth } from '../../contexts/AuthContext'
import { 
  ArrowLeft, 
  Search, 
  BookOpen, 
  Play, 
  Bookmark,
  BookmarkCheck,
  Heart,
  Filter,
  Globe,
  Clock,
  User,
  ExternalLink,
  CheckCircle,
  Sprout,
  Droplets,
  Cpu,
  Recycle,
  TestTube,
  Package
} from 'lucide-react'

interface KnowledgeItem {
  id: string
  title: string
  summary: string
  content: string
  category: string
  subcategory: string
  type: 'article' | 'video' | 'infographic'
  language: string
  readTime: number
  author: string
  publishDate: string
  lastUpdated: string
  isBookmarked: boolean
  likes: number
  isLiked: boolean
  isRead: boolean
  videoUrl?: string
  articleUrl?: string
  thumbnail?: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  tags: string[]
}



const languages = ['English', 'Hindi']

// Helper function to extract YouTube video ID from URL
const getYouTubeVideoId = (url: string): string | null => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
  const match = url.match(regExp)
  return (match && match[2].length === 11) ? match[2] : null
}

// Helper function to check if URL is a YouTube video
const isYouTubeUrl = (url: string): boolean => {
  return url.includes('youtube.com') || url.includes('youtu.be')
}

export default function KnowledgeHubPage() {
  const { user, token } = useAuth()
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedLanguage, setSelectedLanguage] = useState('English')
  const [selectedType, setSelectedType] = useState('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [items, setItems] = useState<KnowledgeItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [bookmarkLoading, setBookmarkLoading] = useState<string | null>(null)

  const [expandedCategories, setExpandedCategories] = useState<string[]>(['modern-techniques'])
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [expandedVideos, setExpandedVideos] = useState<string[]>([])
  const [categoriesData, setCategoriesData] = useState<any>({
    stats: { total: 0, featured: 0 },
    categories: [],
    tags: [],
    difficulty: []
  })

  // Dynamic categories based on API data using useMemo
  const categories = React.useMemo(() => {
    const baseCategories = [
      { 
        id: 'all', 
        name: 'All Topics', 
        icon: BookOpen,
        color: 'bg-gray-100 text-gray-700',
        count: categoriesData?.stats?.total || 0
      }
    ]

    // Default categories as fallback
    const defaultCategories = [
      { id: 'modern-farming-techniques', name: 'Modern Farming Techniques', icon: Sprout, color: 'bg-green-100 text-green-700', count: 0 },
      { id: 'traditional-sustainable-techniques', name: 'Traditional & Sustainable', icon: Recycle, color: 'bg-emerald-100 text-emerald-700', count: 0 },
      { id: 'water-irrigation-methods', name: 'Water & Irrigation', icon: Droplets, color: 'bg-blue-100 text-blue-700', count: 0 },
      { id: 'soil-fertility-management', name: 'Soil & Fertility', icon: TestTube, color: 'bg-amber-100 text-amber-700', count: 0 },
      { id: 'post-harvest-storage', name: 'Post-Harvest & Storage', icon: Package, color: 'bg-purple-100 text-purple-700', count: 0 }
    ]

    if (categoriesData?.categories && Array.isArray(categoriesData.categories) && categoriesData.categories.length > 0) {
      const categoryMap = {
        'Modern Farming Techniques': { icon: Sprout, color: 'bg-green-100 text-green-700' },
        'Traditional & Sustainable Techniques': { icon: Recycle, color: 'bg-emerald-100 text-emerald-700' },
        'Water & Irrigation Methods': { icon: Droplets, color: 'bg-blue-100 text-blue-700' },
        'Soil & Fertility Management': { icon: TestTube, color: 'bg-amber-100 text-amber-700' },
        'Post-Harvest & Storage': { icon: Package, color: 'bg-purple-100 text-purple-700' },
        'Agri-Tech Innovations': { icon: Cpu, color: 'bg-indigo-100 text-indigo-700' }
      }

      const dynamicCategories = categoriesData.categories.map((cat: any) => {
        // Create consistent category IDs
        const categoryId = cat._id.toLowerCase()
          .replace(/\s+&\s+/g, '-') // Replace " & " with "-"
          .replace(/\s+/g, '-') // Replace spaces with "-"
          .replace(/[^a-z0-9-]/g, '') // Remove special characters except hyphens
        
        return {
          id: categoryId,
          name: cat._id,
          icon: categoryMap[cat._id as keyof typeof categoryMap]?.icon || BookOpen,
          color: categoryMap[cat._id as keyof typeof categoryMap]?.color || 'bg-gray-100 text-gray-700',
          count: cat.count
        }
      })

      return [...baseCategories, ...dynamicCategories]
    }

    // Return default categories if API data is not available
    return [...baseCategories, ...defaultCategories]
  }, [categoriesData])

  // Since we're fetching filtered data from API, we can use items directly
  // But we still need client-side filtering for type since API doesn't handle it
  const filteredItems = items.filter(item => {
    const matchesType = selectedType === 'all' || item.type === selectedType
    return matchesType
  })

  const toggleBookmark = async (item: KnowledgeItem) => {
    if (!user || !token) {
      alert('Please login to bookmark items')
      return
    }

    setBookmarkLoading(item.id)
    
    try {
      const response = await fetch('/api/bookmarks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          itemType: 'knowledge',
          itemId: item.id,
          title: item.title,
          description: item.summary,
          url: item.articleUrl || item.videoUrl,
          category: item.category,
          tags: item.tags
        })
      })

      const data = await response.json()

      if (data.success) {
        // Update local state
        setItems(prev => prev.map(i => 
          i.id === item.id ? { ...i, isBookmarked: data.bookmarked } : i
        ))
        
        // Show success message
        if (data.bookmarked) {
          alert('✅ Bookmarked! You can find this in your profile.')
        } else {
          alert('❌ Bookmark removed.')
        }
      } else {
        alert('Failed to bookmark item: ' + data.error)
      }
    } catch (error) {
      console.error('Bookmark error:', error)
      alert('Failed to bookmark item. Please try again.')
    } finally {
      setBookmarkLoading(null)
    }
  }

  const toggleLike = (id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { 
        ...item, 
        isLiked: !item.isLiked,
        likes: item.isLiked ? item.likes - 1 : item.likes + 1
      } : item
    ))
  }

  const markAsRead = (id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, isRead: true } : item
    ))
  }

  const toggleCategoryExpansion = (categoryId: string) => {
    setExpandedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    )
  }

  const toggleVideoExpansion = (itemId: string) => {
    setExpandedVideos(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    )
  }

  // Fetch knowledge data from API
  const fetchKnowledgeData = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (selectedCategory !== 'all') params.append('category', selectedCategory)
      if (selectedDifficulty !== 'all') params.append('difficulty', selectedDifficulty)
      if (searchQuery) params.append('search', searchQuery)
      
      const language = selectedLanguage === 'Hindi' ? 'hi' : 'en'
      params.append('language', language)
      
      const response = await fetch(`/api/knowledge?${params}`)
      const data = await response.json()
      
      if (data.success) {
        console.log('Knowledge Hub - API Response:', data)
        // Transform API data to match our interface
        const transformedItems: KnowledgeItem[] = data.data.map((item: any) => ({
          id: item.id,
          title: item.title,
          summary: item.summary,
          content: item.content || '',
          category: item.category.toLowerCase().replace(/\s+/g, '-'),
          subcategory: item.subcategory || '',
          type: item.videoUrl ? 'video' : 'article',
          language: selectedLanguage,
          readTime: item.readTime,
          author: item.author,
          publishDate: new Date().toISOString().split('T')[0],
          lastUpdated: item.lastUpdated,
          isBookmarked: false,
          likes: item.likes,
          isLiked: false,
          isRead: false,
          videoUrl: item.videoUrl,
          articleUrl: item.articleUrl,
          difficulty: item.difficulty,
          tags: item.tags
        }))
        
        console.log('Knowledge Hub - Transformed items:', transformedItems)
        setItems(transformedItems)
      }
    } catch (error) {
      console.error('Error fetching knowledge data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Fetch categories data
  const fetchCategoriesData = async () => {
    try {
      const response = await fetch('/api/knowledge/categories')
      const data = await response.json()
      
      if (data.success) {
        setCategoriesData(data.data)
      } else {
        console.error('Failed to fetch categories:', data.error)
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
      // Keep default categoriesData on error
    }
  }

  // Fetch user bookmarks to show which items are bookmarked
  const fetchUserBookmarks = async () => {
    if (!user || !token) return

    try {
      const response = await fetch('/api/bookmarks?itemType=knowledge', {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      })
      const data = await response.json()
      
      if (data.success) {
        const bookmarkedIds = data.data.map((bookmark: any) => bookmark.itemId)
        
        // Update items to show bookmark status
        setItems(prev => prev.map(item => ({
          ...item,
          isBookmarked: bookmarkedIds.includes(item.id)
        })))
      }
    } catch (error) {
      console.error('Error fetching bookmarks:', error)
    }
  }

  // Debounced search effect
  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchKnowledgeData()
    }, searchQuery ? 500 : 0) // 500ms delay for search, immediate for other filters

    return () => clearTimeout(timeoutId)
  }, [selectedCategory, selectedDifficulty, searchQuery, selectedLanguage])

  React.useEffect(() => {
    fetchCategoriesData()
  }, [])

  // Fetch bookmarks when items change and user is logged in
  React.useEffect(() => {
    if (items.length > 0 && user && token) {
      fetchUserBookmarks()
    }
  }, [items.length, user, token])



  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return <Play className="w-4 h-4" />
      case 'infographic': return <BookOpen className="w-4 h-4" />
      default: return <BookOpen className="w-4 h-4" />
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'video': return 'bg-red-100 text-red-700'
      case 'infographic': return 'bg-purple-100 text-purple-700'
      default: return 'bg-blue-100 text-blue-700'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="p-2 hover:bg-gray-100 rounded-lg">
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">🌾 Knowledge Hub</h1>
                <p className="text-sm text-gray-600">Comprehensive farming guides & tutorials</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search techniques, guides..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 w-80 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`p-2 rounded-lg transition-colors ${showFilters ? 'bg-primary-100 text-primary-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Filter className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Navigation */}
        <div className="mb-8">
          {loading && !categoriesData ? (
            <div className="flex gap-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="animate-pulse bg-gray-200 rounded-xl h-12 w-32"></div>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {categories.map((category) => {
                const IconComponent = category.icon
                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`flex items-center space-x-3 px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                      selectedCategory === category.id
                        ? 'bg-primary-600 text-white shadow-lg scale-105'
                        : `${category.color} hover:shadow-md hover:scale-102 border border-gray-200`
                    }`}
                  >
                    <IconComponent className="w-5 h-5" />
                    <span>{category.name}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      selectedCategory === category.id 
                        ? 'bg-white bg-opacity-20 text-white' 
                        : 'bg-white bg-opacity-60'
                    }`}>
                      {category.count}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Advanced Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="card mb-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Content Type</label>
                  <div className="flex flex-wrap gap-2">
                    {['all', 'article', 'video', 'infographic'].map((type) => (
                      <button
                        key={type}
                        onClick={() => setSelectedType(type)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          selectedType === type
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Difficulty Level</label>
                  <div className="flex flex-wrap gap-2">
                    {['all', 'beginner', 'intermediate', 'advanced'].map((level) => (
                      <button
                        key={level}
                        onClick={() => setSelectedDifficulty(level)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          selectedDifficulty === level
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {level === 'all' ? 'All Levels' : level.charAt(0).toUpperCase() + level.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Language</label>
                  <div className="flex gap-2">
                    {languages.map((language) => (
                      <button
                        key={language}
                        onClick={() => setSelectedLanguage(language)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          selectedLanguage === language
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {language}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">View Mode</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        viewMode === 'grid'
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Grid
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        viewMode === 'list'
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      List
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <span className="ml-4 text-gray-600">Loading knowledge items...</span>
          </div>
        )}

        {/* Knowledge Items Display */}
        {!loading && (
          <div className={`${viewMode === 'grid' ? 'grid grid-cols-1 lg:grid-cols-2 gap-6' : 'space-y-4'}`}>
            {filteredItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`card hover:shadow-lg transition-all duration-300 ${item.isRead ? 'bg-gray-50' : 'bg-white'} ${viewMode === 'list' ? 'flex items-center space-x-6' : ''}`}
            >
              {/* Item Header */}
              <div className={`${viewMode === 'list' ? 'flex-1' : ''}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2 flex-wrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getTypeColor(item.type)}`}>
                      {getTypeIcon(item.type)}
                      <span>{item.type.charAt(0).toUpperCase() + item.type.slice(1)}</span>
                    </span>
                    
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      item.difficulty === 'beginner' ? 'bg-green-100 text-green-700' :
                      item.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {item.difficulty.charAt(0).toUpperCase() + item.difficulty.slice(1)}
                    </span>
                    


                    {item.isRead && (
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3" />
                        <span>Read</span>
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => toggleBookmark(item)}
                      disabled={bookmarkLoading === item.id}
                      className="p-1 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                      title={item.isBookmarked ? "Remove bookmark" : "Bookmark this item"}
                    >
                      {bookmarkLoading === item.id ? (
                        <div className="w-4 h-4 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
                      ) : item.isBookmarked ? (
                        <BookmarkCheck className="w-4 h-4 text-primary-600" />
                      ) : (
                        <Bookmark className="w-4 h-4 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>

                <h3 className={`font-bold text-gray-900 mb-3 ${viewMode === 'list' ? 'text-lg' : 'text-xl'} line-clamp-2`}>
                  🟩 {item.title}
                </h3>
                
                <p className={`text-gray-600 mb-4 ${viewMode === 'list' ? 'line-clamp-2' : 'line-clamp-3'}`}>
                  📄 {item.summary}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {item.tags.slice(0, 3).map((tag, tagIndex) => (
                    <span key={tagIndex} className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-xs">
                      #{tag}
                    </span>
                  ))}
                  {item.tags.length > 3 && (
                    <span className="px-2 py-1 bg-gray-50 text-gray-500 rounded text-xs">
                      +{item.tags.length - 3} more
                    </span>
                  )}
                </div>
                
                {/* Video Embedding */}
                {item.videoUrl && (
                  <div className="mb-4">
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Play className="w-4 h-4 text-red-600" />
                          <span className="text-sm font-medium text-gray-900">🎥 Introduction Video</span>
                        </div>
                        <button
                          onClick={() => toggleVideoExpansion(item.id)}
                          className="flex items-center space-x-1 text-sm text-primary-600 hover:text-primary-700 font-medium"
                        >
                          <span>{expandedVideos.includes(item.id) ? 'Hide Video' : 'Show Video'}</span>
                          <motion.div
                            animate={{ rotate: expandedVideos.includes(item.id) ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </motion.div>
                        </button>
                      </div>
                      
                      <AnimatePresence>
                        {expandedVideos.includes(item.id) && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                          >
                            {isYouTubeUrl(item.videoUrl) ? (
                              <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                                <iframe
                                  className="absolute top-0 left-0 w-full h-full rounded-lg"
                                  src={`https://www.youtube.com/embed/${getYouTubeVideoId(item.videoUrl)}?rel=0&modestbranding=1`}
                                  title={item.title}
                                  frameBorder="0"
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                  allowFullScreen
                                />
                              </div>
                            ) : (
                              <div className="bg-gray-100 rounded-lg p-8 text-center">
                                <Play className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                <p className="text-gray-600 mb-4">Video preview not available</p>
                                <a
                                  href={item.videoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center space-x-2 text-primary-600 hover:text-primary-700 font-medium"
                                >
                                  <span>Watch on External Site</span>
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                )}

                {/* Article Link */}
                {item.articleUrl && (
                  <div className="mb-4">
                    <a
                      href={item.articleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 text-sm font-medium bg-blue-50 rounded-lg p-3 hover:bg-blue-100 transition-colors"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>📖 Read Full Guide</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
                
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <User className="w-4 h-4" />
                      <span>{item.author}</span>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{item.readTime} min read</span>
                    </div>
                  </div>
                  
                  <span>📅 Last Updated: {new Date(item.lastUpdated).toLocaleDateString()}</span>
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => toggleLike(item.id)}
                      className={`flex items-center space-x-1 text-sm ${
                        item.isLiked ? 'text-red-600' : 'text-gray-500'
                      } hover:text-red-600 transition-colors`}
                    >
                      <Heart className={`w-4 h-4 ${item.isLiked ? 'fill-current' : ''}`} />
                      <span>{item.likes}</span>
                    </button>

                    {!item.isRead && (
                      <button
                        onClick={() => markAsRead(item.id)}
                        className="flex items-center space-x-1 text-sm text-gray-500 hover:text-green-600 transition-colors"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Mark as Read</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
            ))}
          </div>
        )}

        {!loading && filteredItems.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-medium text-gray-900 mb-3">No knowledge items found</h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your search criteria or filters to find relevant farming techniques and guides.
            </p>
            <button
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('all')
                setSelectedType('all')
                setSelectedDifficulty('all')
                setSelectedLanguage('English')
              }}
              className="btn-primary px-6 py-3"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Load More Button */}
        {!loading && filteredItems.length > 0 && (
          <div className="text-center mt-12">
            <div className="mb-4 text-sm text-gray-600">
              Showing {filteredItems.length} knowledge items
            </div>
            <button className="btn-primary px-8 py-3">
              Load More Content
            </button>
          </div>
        )}

        {/* Quick Stats */}
        {!loading && categoriesData && (
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-white rounded-xl shadow-sm">
              <div className="text-3xl font-bold text-primary-600 mb-2">{categoriesData.stats.total}</div>
              <div className="text-gray-600">Total Guides</div>
            </div>
            <div className="text-center p-6 bg-white rounded-xl shadow-sm">
              <div className="text-3xl font-bold text-green-600 mb-2">{categoriesData.categories.length}</div>
              <div className="text-gray-600">Categories</div>
            </div>
            <div className="text-center p-6 bg-white rounded-xl shadow-sm">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {categoriesData.stats.featured}
              </div>
              <div className="text-gray-600">Featured Items</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}