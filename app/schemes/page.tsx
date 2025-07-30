'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import TranslateButton from '../../components/TranslateButton'
import ProtectedRoute from '../../components/ProtectedRoute'
import { useSchemes } from '../../hooks/useRealTimeData'
import { useAuth } from '../../contexts/AuthContext'
import { toggleBookmark } from '../../lib/bookmarks'
import { 
  ArrowLeft, 
  Filter, 
  Search, 
  Calendar, 
  MapPin, 
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  IndianRupee,
  Users,
  FileText,
  CheckCircle,
  Clock,
  Loader2
} from 'lucide-react'

interface Scheme {
  id: string
  name: string
  description: string
  type: 'central' | 'state'
  category: 'subsidy' | 'loan' | 'insurance' | 'training' | 'equipment'
  region: string
  amount: string
  eligibility: string[]
  documents: string[]
  deadline: string
  status: 'active' | 'upcoming' | 'expired'
  isBookmarked: boolean
  beneficiaries: string
}

const mockSchemes: Scheme[] = [
  {
    id: '1',
    name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    description: 'Direct income support of ₹6,000 per year to small and marginal farmers in three equal installments.',
    type: 'central',
    category: 'subsidy',
    region: 'National',
    amount: '₹6,000 per year',
    eligibility: ['Small and marginal farmers', 'Landholding up to 2 hectares', 'Valid Aadhaar card'],
    documents: ['Aadhaar Card', 'Bank Account Details', 'Land Records', 'Mobile Number'],
    deadline: 'Ongoing',
    status: 'active',
    isBookmarked: true,
    beneficiaries: '11+ Crore'
  },
  {
    id: '2',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    description: 'Crop insurance scheme providing financial support to farmers in case of crop failure due to natural calamities.',
    type: 'central',
    category: 'insurance',
    region: 'National',
    amount: 'Up to ₹2 Lakh coverage',
    eligibility: ['All farmers', 'Sharecroppers and tenant farmers', 'Notified crops only'],
    documents: ['Aadhaar Card', 'Bank Account', 'Land Records', 'Sowing Certificate'],
    deadline: '2024-03-31',
    status: 'active',
    isBookmarked: false,
    beneficiaries: '5.5 Crore'
  },
  {
    id: '3',
    name: 'Kisan Credit Card (KCC)',
    description: 'Credit facility for farmers to meet their agricultural and allied activities financing needs.',
    type: 'central',
    category: 'loan',
    region: 'National',
    amount: 'Up to ₹3 Lakh at 4% interest',
    eligibility: ['All farmers', 'Tenant farmers', 'Self Help Group members'],
    documents: ['Identity Proof', 'Address Proof', 'Land Documents', 'Income Certificate'],
    deadline: 'Ongoing',
    status: 'active',
    isBookmarked: true,
    beneficiaries: '7 Crore'
  },
  {
    id: '4',
    name: 'Maharashtra Organic Farming Scheme',
    description: '50% subsidy on organic fertilizers, bio-pesticides, and certification costs for organic farming.',
    type: 'state',
    category: 'subsidy',
    region: 'Maharashtra',
    amount: '50% subsidy up to ₹50,000',
    eligibility: ['Farmers in Maharashtra', 'Minimum 1 acre land', 'Organic farming commitment'],
    documents: ['Land Records', 'Aadhaar Card', 'Bank Details', 'Organic Farming Plan'],
    deadline: '2024-06-30',
    status: 'active',
    isBookmarked: false,
    beneficiaries: '2 Lakh'
  },
  {
    id: '5',
    name: 'Sub-Mission on Agricultural Mechanization (SMAM)',
    description: 'Financial assistance for purchase of agricultural machinery and equipment.',
    type: 'central',
    category: 'equipment',
    region: 'National',
    amount: '40-50% subsidy',
    eligibility: ['Individual farmers', 'Farmer groups', 'Custom Hiring Centers'],
    documents: ['Aadhaar Card', 'Bank Account', 'Land Records', 'Quotation'],
    deadline: '2024-12-31',
    status: 'active',
    isBookmarked: false,
    beneficiaries: '15 Lakh'
  },
  {
    id: '6',
    name: 'Digital Agriculture Mission',
    description: 'Promoting digital technologies in agriculture through training and technology adoption.',
    type: 'central',
    category: 'training',
    region: 'National',
    amount: 'Free training and equipment',
    eligibility: ['Progressive farmers', 'FPOs', 'Agricultural graduates'],
    documents: ['Educational Certificates', 'Aadhaar Card', 'Bank Details'],
    deadline: '2024-04-15',
    status: 'upcoming',
    isBookmarked: true,
    beneficiaries: '50,000'
  }
]

const categories = [
  { id: 'all', name: 'All Schemes', color: 'bg-gray-100 text-gray-700' },
  { id: 'subsidy', name: 'Subsidies', color: 'bg-green-100 text-green-700' },
  { id: 'loan', name: 'Loans', color: 'bg-blue-100 text-blue-700' },
  { id: 'insurance', name: 'Insurance', color: 'bg-purple-100 text-purple-700' },
  { id: 'training', name: 'Training', color: 'bg-yellow-100 text-yellow-700' },
  { id: 'equipment', name: 'Equipment', color: 'bg-red-100 text-red-700' }
]

const regions = ['All Regions', 'National', 'Maharashtra', 'Punjab', 'Karnataka', 'Telangana', 'Uttar Pradesh', 'Gujarat']

function SchemesPageContent() {
  const { user } = useAuth()
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedRegion, setSelectedRegion] = useState('All Regions')
  const [selectedType, setSelectedType] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  // Fetch real schemes data
  const { data: schemesData, loading, error } = useSchemes({
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
    type: selectedType !== 'all' ? selectedType : undefined,
    search: searchQuery || undefined
  })

  const schemes = schemesData?.schemes || []

  const filteredSchemes = schemes.filter((scheme: any) => {
    const matchesCategory = selectedCategory === 'all' || scheme.category === selectedCategory
    const matchesRegion = selectedRegion === 'All Regions' || scheme.region === selectedRegion
    const matchesType = selectedType === 'all' || scheme.type === selectedType
    const matchesSearch = scheme.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         scheme.description.toLowerCase().includes(searchQuery.toLowerCase())
    
    return matchesCategory && matchesRegion && matchesType && matchesSearch
  })

  const handleToggleBookmark = async (id: string) => {
    const scheme = schemes.find((scheme: any) => scheme.id === id)
    if (!scheme) return

    const bookmarked = await toggleBookmark({
      itemType: 'scheme',
      itemId: id,
      title: scheme.title,
      description: scheme.description,
      category: scheme.category
    })

    // Update local state if needed
    // Note: In a real app, you'd want to update the schemes state here
    // For now, the bookmark status is just visual feedback
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'upcoming': return 'bg-blue-100 text-blue-800'
      case 'expired': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4" />
      case 'upcoming': return <Clock className="w-4 h-4" />
      case 'expired': return <Clock className="w-4 h-4" />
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
              <h1 className="text-2xl font-bold text-gray-900">Government Schemes</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search schemes..."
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                <div className="flex gap-2">
                  {['all', 'central', 'state'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setSelectedType(type)}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                        selectedType === type
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {type === 'all' ? 'All' : type === 'central' ? 'Central' : 'State'}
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

        {/* Schemes Grid */}
        <div className="space-y-6">
          {filteredSchemes.map((scheme: any, index: number) => (
            <motion.div
              key={scheme.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card hover:shadow-lg transition-shadow duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryStyle(scheme.category)}`}>
                    {categories.find(c => c.id === scheme.category)?.name}
                  </span>
                  
                  <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(scheme.status)}`}>
                    {getStatusIcon(scheme.status)}
                    <span>{scheme.status.charAt(0).toUpperCase() + scheme.status.slice(1)}</span>
                  </span>
                  
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    scheme.type === 'central' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                  }`}>
                    {scheme.type === 'central' ? 'Central' : 'State'} Scheme
                  </span>
                </div>
                
                <button
                  onClick={() => handleToggleBookmark(scheme.id)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  {scheme.isBookmarked ? (
                    <BookmarkCheck className="w-5 h-5 text-primary-600" />
                  ) : (
                    <Bookmark className="w-5 h-5 text-gray-400" />
                  )}
                </button>
              </div>
              
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-xl font-semibold text-gray-900 flex-1">
                  {scheme.name}
                </h3>
                <TranslateButton
                  text={scheme.name}
                  variant="icon"
                  size="sm"
                  className="ml-2 flex-shrink-0"
                />
              </div>
              
              <div className="flex items-start justify-between mb-4">
                <p className="text-gray-600 flex-1">
                  {scheme.description}
                </p>
                <TranslateButton
                  text={scheme.description}
                  variant="icon"
                  size="sm"
                  className="ml-2 flex-shrink-0"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="flex items-center space-x-2">
                  <IndianRupee className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-sm text-gray-600">Amount</p>
                    <p className="font-medium text-gray-900">{scheme.amount}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-sm text-gray-600">Beneficiaries</p>
                    <p className="font-medium text-gray-900">{scheme.beneficiaries}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-purple-600" />
                  <div>
                    <p className="text-sm text-gray-600">Deadline</p>
                    <p className="font-medium text-gray-900">{scheme.deadline}</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Eligibility</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {scheme.eligibility.slice(0, 3).map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Required Documents</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {scheme.documents.slice(0, 3).map((doc: string, idx: number) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <FileText className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4" />
                    <span>{scheme.region}</span>
                  </div>
                </div>
                
                <div className="flex space-x-3">
                  <button className="btn-secondary px-4 py-2 text-sm">
                    View Details
                  </button>
                  <button className="btn-primary px-4 py-2 text-sm flex items-center space-x-1">
                    <span>Apply Now</span>
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredSchemes.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No schemes found</h3>
            <p className="text-gray-600">
              Try adjusting your search criteria or filters
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function SchemesPage() {
  return (
    <ProtectedRoute>
      <SchemesPageContent />
    </ProtectedRoute>
  )
}