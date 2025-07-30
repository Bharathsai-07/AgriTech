'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import TranslateButton from '../../components/TranslateButton'
import ProtectedRoute from '../../components/ProtectedRoute'
import { useNews } from '../../hooks/useRealTimeData'
import { useAuth } from '../../contexts/AuthContext'
import { 
  ArrowLeft, 
  Filter, 
  Search, 
  Calendar, 
  MapPin, 
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  TrendingUp,
  AlertCircle
} from 'lucide-react'

interface NewsItem {
  _id?: string
  id?: string
  title: string
  summary: string
  category: 'central' | 'state' | 'market' | 'weather' | 'technology'
  region: string
  publishDate?: string
  date?: string
  source: {
    name: string
    url: string
  } | string
  isBookmarked?: boolean
  priority: 'high' | 'medium' | 'low'
  tags?: string[]
  language?: string
}

const mockNews: NewsItem[] = [
  {
    id: '1',
    title: 'PM-KISAN 15th Installment Released: ₹2000 Credited to Farmer Accounts',
    summary: 'The government has released the 15th installment of PM-KISAN scheme, benefiting over 11 crore farmers across India.',
    category: 'central',
    region: 'National',
    date: '2024-01-15',
    source: {
      name: 'Ministry of Agriculture',
      url: 'https://agriculture.gov.in'
    },
    isBookmarked: false,
    priority: 'high',
    tags: ['PM-KISAN', 'Subsidy', 'Government Scheme']
  },
  {
    id: '2',
    title: 'Heavy Rainfall Alert: Farmers Advised to Protect Kharif Crops',
    summary: 'IMD issues heavy rainfall warning for Maharashtra, Karnataka, and Telangana. Farmers advised to take protective measures.',
    category: 'weather',
    region: 'Maharashtra',
    date: '2024-01-14',
    source: {
      name: 'India Meteorological Department',
      url: 'https://mausam.imd.gov.in'
    },
    isBookmarked: true,
    priority: 'high',
    tags: ['Rainfall', 'Weather Alert', 'Kharif Crops']
  },
  {
    id: '3',
    title: 'New Organic Farming Subsidy Scheme Launched in Punjab',
    summary: 'Punjab government announces 50% subsidy on organic fertilizers and bio-pesticides to promote sustainable farming.',
    category: 'state',
    region: 'Punjab',
    date: '2024-01-13',
    source: {
      name: 'Punjab Agriculture Department',
      url: 'https://punjab.gov.in'
    },
    isBookmarked: false,
    priority: 'medium',
    tags: ['Organic Farming', 'Subsidy', 'Punjab']
  },
  {
    id: '4',
    title: 'Wheat Prices Rise by 8% in Major Mandis Across North India',
    summary: 'Wheat prices show upward trend due to reduced supply and increased demand from flour mills.',
    category: 'market',
    region: 'North India',
    date: '2024-01-12',
    source: {
      name: 'Agricultural Marketing Division',
      url: 'https://agmarknet.gov.in'
    },
    isBookmarked: false,
    priority: 'medium',
    tags: ['Wheat', 'Market Prices', 'Mandi']
  },
  {
    id: '5',
    title: 'AI-Powered Drone Technology for Crop Monitoring Introduced',
    summary: 'New drone technology with AI capabilities launched to help farmers monitor crop health and detect diseases early.',
    category: 'technology',
    region: 'National',
    date: '2024-01-11',
    source: {
      name: 'AgTech India',
      url: 'https://agtechindia.com'
    },
    isBookmarked: true,
    priority: 'low',
    tags: ['AI', 'Drone Technology', 'Crop Monitoring']
  }
]

const categories = [
  { id: 'all', name: 'All News', color: 'bg-gray-100 text-gray-700' },
  { id: 'central', name: 'Central Schemes', color: 'bg-blue-100 text-blue-700' },
  { id: 'state', name: 'State Schemes', color: 'bg-green-100 text-green-700' },
  { id: 'market', name: 'Market Updates', color: 'bg-yellow-100 text-yellow-700' },
  { id: 'weather', name: 'Weather Alerts', color: 'bg-red-100 text-red-700' },
  { id: 'technology', name: 'Technology', color: 'bg-purple-100 text-purple-700' }
]

const regions = ['All Regions', 'National', 'Maharashtra', 'Punjab', 'Karnataka', 'Telangana', 'Uttar Pradesh', 'Gujarat', 'Bihar', 'Tamil Nadu', 'Andhra Pradesh', 'Kerala']

function NewsPageContent() {
  const { user, token } = useAuth()
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedRegion, setSelectedRegion] = useState('All Regions')
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [displayLimit, setDisplayLimit] = useState(10) // Show first 10 news items
  const [showAllNews, setShowAllNews] = useState(false)
  const [bookmarkedItems, setBookmarkedItems] = useState<Set<string>>(new Set())
  const [bookmarkLoading, setBookmarkLoading] = useState<Set<string>>(new Set())

  // Fetch real news data
  const { data: newsData, loading, error } = useNews({
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
    region: selectedRegion !== 'All Regions' ? selectedRegion : undefined,
    search: searchQuery || undefined
  })

  // Fetch user's bookmarks on component mount
  useEffect(() => {
    const fetchBookmarks = async () => {
      if (!user || !token) return
      
      try {
        const response = await fetch('/api/bookmarks', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })
        
        if (response.ok) {
          const data = await response.json()
          const bookmarkIds = new Set(data.bookmarks.map((bookmark: any) => bookmark.newsId))
          setBookmarkedItems(bookmarkIds)
          console.log('Bookmarks loaded:', bookmarkIds.size)
        } else if (response.status === 401) {
          console.error('Authentication error when fetching bookmarks - token may be invalid or expired')
        } else {
          console.error('Failed to fetch bookmarks:', response.status, response.statusText)
        }
      } catch (error) {
        console.error('Failed to fetch bookmarks:', error)
      }
    }

    fetchBookmarks()
  }, [user, token])

  const news = newsData?.news || []

  const filteredNews = news.filter((item: any) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory
    const matchesRegion = selectedRegion === 'All Regions' || item.region === selectedRegion
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.summary.toLowerCase().includes(searchQuery.toLowerCase())
    
    return matchesCategory && matchesRegion && matchesSearch
  })

  // Display news based on limit or show all
  const displayedNews = showAllNews ? filteredNews : filteredNews.slice(0, displayLimit)

  const handleLoadMore = () => {
    setShowAllNews(true)
  }

  const handleReadMore = (source: any) => {
    if (typeof source === 'object' && source.url) {
      window.open(source.url, '_blank', 'noopener,noreferrer')
    } else if (typeof source === 'string') {
      // If it's just a string, we can't open it as a URL
      console.log('Source URL not available')
    }
  }

  // Reset display when filters change
  const resetDisplay = () => {
    setShowAllNews(false)
  }

  // Reset display when category, region, or search changes
  useEffect(() => {
    resetDisplay()
  }, [selectedCategory, selectedRegion, searchQuery])

  const toggleBookmark = async (id: string) => {
    if (!user) {
      alert('Please log in to bookmark articles')
      return
    }

    if (!token) {
      alert('Authentication error. Please log in again.')
      return
    }

    // Prevent multiple simultaneous requests for the same item
    if (bookmarkLoading.has(id)) return

    try {
      setBookmarkLoading(prev => new Set([...prev, id]))
      
      const newsItem = [...news, ...mockNews].find((item: any) => 
        (item.id === id || item._id === id)
      )
      
      if (!newsItem) {
        console.error('News item not found')
        alert('News item not found')
        return
      }

      const isCurrentlyBookmarked = bookmarkedItems.has(id)
      
      if (isCurrentlyBookmarked) {
        // Remove bookmark
        const response = await fetch(`/api/bookmarks?newsId=${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })
        
        if (response.ok) {
          setBookmarkedItems(prev => {
            const newSet = new Set(prev)
            newSet.delete(id)
            return newSet
          })
          console.log('Bookmark removed successfully')
        } else {
          const error = await response.json()
          console.error('Failed to remove bookmark:', error.error)
          if (response.status === 401) {
            alert('Authentication error. Please log in again.')
          } else {
            alert(`Failed to remove bookmark: ${error.error || 'Please try again.'}`)
          }
        }
      } else {
        // Add bookmark
        const response = await fetch('/api/bookmarks', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ newsItem }),
        })
        
        if (response.ok) {
          setBookmarkedItems(prev => new Set([...prev, id]))
          console.log('Bookmark added successfully')
        } else {
          const error = await response.json()
          console.error('Failed to add bookmark:', error.error)
          if (response.status === 401) {
            alert('Authentication error. Please log in again.')
          } else if (error.error && error.error.includes('already bookmarked')) {
            setBookmarkedItems(prev => new Set([...prev, id]))
            console.log('Item was already bookmarked')
          } else {
            alert(`Failed to bookmark article: ${error.error || 'Please try again.'}`)
          }
        }
      }
    } catch (error) {
      console.error('Failed to toggle bookmark:', error)
      alert('Network error. Please check your connection and try again.')
    } finally {
      setBookmarkLoading(prev => {
        const newSet = new Set(prev)
        newSet.delete(id)
        return newSet
      })
    }
  }

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <AlertCircle className="w-4 h-4 text-red-500" />
      case 'medium': return <TrendingUp className="w-4 h-4 text-yellow-500" />
      default: return null
    }
  }

  const getCategoryStyle = (category: string) => {
    const cat = categories.find(c => c.id === category)
    return cat ? cat.color : 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="p-2 hover:bg-gray-100 rounded-lg">
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Agricultural News</h1>
                {filteredNews.length > 0 && (
                  <p className="text-sm text-gray-600">
                    {showAllNews ? `Showing all ${filteredNews.length} articles` : `Showing ${displayedNews.length} of ${filteredNews.length} articles`}
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search news..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                <Filter className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="card mb-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                        selectedCategory === category.id
                          ? 'bg-primary-600 text-white'
                          : category.color
                      }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Region</label>
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {regions.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </motion.div>
        )}

        {/* News Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {displayedNews.map((item: any, index: number) => (
            <motion.div
              key={item.id || item._id || index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card hover:shadow-lg transition-shadow duration-300"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  {getPriorityIcon(item.priority)}
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryStyle(item.category)}`}>
                    {categories.find(c => c.id === item.category)?.name}
                  </span>
                </div>
                
                <button
                  onClick={() => toggleBookmark(item.id || item._id || '')}
                  className="p-1 hover:bg-gray-100 rounded disabled:opacity-50"
                  disabled={bookmarkLoading.has(item.id || item._id || '')}
                  title={bookmarkedItems.has(item.id || item._id || '') ? 'Remove bookmark' : 'Add bookmark'}
                >
                  {bookmarkedItems.has(item.id || item._id || '') ? (
                    <BookmarkCheck className="w-5 h-5 text-primary-600" />
                  ) : (
                    <Bookmark className="w-5 h-5 text-gray-400" />
                  )}
                </button>
              </div>
              
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 flex-1">
                  {item.title}
                </h3>
                <TranslateButton
                  text={item.title}
                  variant="icon"
                  size="sm"
                  className="ml-2 flex-shrink-0"
                />
              </div>
              
              <div className="flex items-start justify-between mb-4">
                <p className="text-gray-600 line-clamp-3 flex-1">
                  {item.summary}
                </p>
                <TranslateButton
                  text={item.summary}
                  variant="icon"
                  size="sm"
                  className="ml-2 flex-shrink-0"
                />
              </div>
              
              <div className="flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(item.date || item.publishDate || '').toLocaleDateString()}</span>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4" />
                    <span>{item.region}</span>
                  </div>
                </div>
                
                <button 
                  onClick={() => handleReadMore(item.source)}
                  className={`flex items-center space-x-1 ${
                    typeof item.source === 'object' && item.source.url
                      ? 'text-primary-600 hover:text-primary-700'
                      : 'text-gray-400 cursor-not-allowed'
                  }`}
                  disabled={!(typeof item.source === 'object' && item.source.url)}
                  title={typeof item.source === 'object' && item.source.url ? 'Open source article' : 'Source link not available'}
                >
                  <span>Read more</span>
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
              
              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Source: {typeof item.source === 'string' ? item.source : item.source.name}
                  {typeof item.source === 'object' && item.source.url && (
                    <a 
                      href={item.source.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="ml-1 text-primary-600 hover:text-primary-700"
                    >
                      ↗
                    </a>
                  )}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {displayedNews.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No news found</h3>
            <p className="text-gray-600">
              Try adjusting your search criteria or filters
            </p>
          </div>
        )}

        {/* Load More Button */}
        {filteredNews.length > displayLimit && !showAllNews && (
          <div className="text-center mt-8">
            <button 
              onClick={handleLoadMore}
              className="btn-primary px-8 py-3"
            >
              Load More News ({filteredNews.length - displayLimit} more)
            </button>
          </div>
        )}

        {/* Show All News Status */}
        {showAllNews && filteredNews.length > 0 && (
          <div className="text-center mt-8">
            <p className="text-gray-600">
              Showing all {filteredNews.length} news articles
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function NewsPage() {
  return (
    <ProtectedRoute>
      <NewsPageContent />
    </ProtectedRoute>
  )
}