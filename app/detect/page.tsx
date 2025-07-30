'use client'

import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { 
  Camera, 
  Upload, 
  ArrowLeft, 
  Loader2, 
  CheckCircle, 
  AlertTriangle,
  Download,
  RefreshCw,
  Info,
  ShoppingCart,
  Star,
  ExternalLink,
  Volume2
} from 'lucide-react'
import toast from 'react-hot-toast'
import { getRecommendedProducts } from '@/lib/shoppingLinks'

interface DetectionResult {
  disease: string
  confidence: number
  treatment: string[]
  prevention: string[]
  severity: 'low' | 'medium' | 'high'
  description: string
  processing_time: number
  predicted_class: number
  raw_disease_name?: string
}

interface Product {
  id: string
  name: string
  description: string
  price: string
  image: string
  links: Array<{
    store: string
    url: string
    price: string
  }>
  rating: number
  reviews: number
}

export default function DetectPage() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<DetectionResult | null>(null)
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp']
      if (!allowedTypes.includes(file.type)) {
        toast.error('Please select a valid image file (JPG, PNG, GIF, BMP)')
        return
      }

      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB')
        return
      }

      setSelectedFile(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string)
        setResult(null)
        setRecommendedProducts([])
      }
      reader.readAsDataURL(file)
    }
  }

  const analyzeImage = async () => {
    if (!selectedFile) {
      toast.error('Please select an image first')
      return
    }

    console.log('Starting image analysis...', {
      fileName: selectedFile.name,
      fileSize: selectedFile.size,
      fileType: selectedFile.type
    })

    setIsAnalyzing(true)
    
    try {
      // Create form data
      const formData = new FormData()
      formData.append('image', selectedFile)
      
      console.log('FormData created, making API call...')
      
      // Add location if available
      if (navigator.geolocation) {
        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 })
          })
          
          formData.append('location', JSON.stringify({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          }))
          console.log('Location added to request')
        } catch (geoError) {
          console.log('Location not available:', geoError)
        }
      }

      // Call the API
      const response = await fetch('/api/disease-detection/predict', {
        method: 'POST',
        body: formData
      })

      console.log('API response received:', {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries())
      })

      const data = await response.json()
      console.log('API response data:', data)

      if (response.ok && data.success) {
        const detectionResult: DetectionResult = data.data
        console.log('Detection successful:', detectionResult)
        setResult(detectionResult)
        
        // Get recommended products
        const products = getRecommendedProducts(detectionResult.disease)
        setRecommendedProducts(products)
        
        toast.success(`Disease detected: ${detectionResult.disease} (${detectionResult.confidence}% confidence)`)
      } else {
        console.error('API Error:', data)
        
        if (data.code === 'ML_SERVICE_ERROR') {
          toast.error('Disease detection service is temporarily unavailable. Please ensure the ML service is running.')
        } else if (data.code === 'INVALID_FILE') {
          toast.error(data.error || 'Invalid image file. Please select a different image.')
        } else if (data.code === 'NO_IMAGE_FILE') {
          toast.error('No image file detected. Please select an image.')
        } else if (data.code === 'FILE_PROCESSING_ERROR') {
          toast.error('Failed to process the uploaded file. Please try again.')
        } else {
          toast.error(data.error || 'Analysis failed. Please try again.')
        }
      }
    } catch (error) {
      console.error('Analysis error:', error)
      toast.error('Network error. Please check your connection and try again.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'text-green-600 bg-green-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'high': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const speakResult = () => {
    if (!result) return
    
    const textToSpeak = `
      Disease detected: ${result.disease}. 
      Confidence level: ${result.confidence} percent. 
      Severity: ${result.severity}. 
      Treatment recommendations: ${result.treatment.join('. ')}. 
      Prevention measures: ${result.prevention.join('. ')}
    `
    
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(textToSpeak)
      utterance.rate = 0.8
      utterance.pitch = 1
      speechSynthesis.speak(utterance)
      toast.success('Reading results aloud')
    } else {
      toast.error('Text-to-speech not supported in this browser')
    }
  }

  const downloadReport = () => {
    if (!result) return
    
    const reportContent = `
Disease Detection Report
========================

Disease: ${result.disease}
Confidence: ${result.confidence}%
Severity: ${result.severity.toUpperCase()}
${result.description ? `Description: ${result.description}` : ''}
${result.processing_time ? `Processing Time: ${result.processing_time}s` : ''}

Treatment Recommendations:
${result.treatment.map((t, i) => `${i + 1}. ${t}`).join('\n')}

Prevention Measures:
${result.prevention.map((p, i) => `${i + 1}. ${p}`).join('\n')}



Generated by Smart Agri Assistant
Date: ${new Date().toLocaleDateString()}
Time: ${new Date().toLocaleTimeString()}
    `
    
    const blob = new Blob([reportContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `disease-report-${Date.now()}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    toast.success('Report downloaded!')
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
              <h1 className="text-2xl font-bold text-gray-900">Disease Detection</h1>
            </div>
            <div className="flex items-center space-x-2">
              <Info className="w-5 h-5 text-gray-400" />
              <span className="text-sm text-gray-600">Powered by CultiKure AI</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Upload Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Upload Plant Image</h2>
              
              {!selectedImage ? (
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-400 transition-colors">
                    <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">
                      Take a photo or upload an image of the affected plant
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <button
                        onClick={() => cameraInputRef.current?.click()}
                        className="btn-primary flex items-center justify-center space-x-2"
                      >
                        <Camera className="w-5 h-5" />
                        <span>Take Photo</span>
                      </button>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="btn-secondary flex items-center justify-center space-x-2"
                      >
                        <Upload className="w-5 h-5" />
                        <span>Upload Image</span>
                      </button>
                    </div>
                  </div>
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative">
                    <img
                      src={selectedImage}
                      alt="Selected plant"
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => {
                        setSelectedImage(null)
                        setSelectedFile(null)
                        setResult(null)
                        setRecommendedProducts([])
                      }}
                      className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <button
                    onClick={analyzeImage}
                    disabled={isAnalyzing}
                    className="w-full btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isAnalyzing ? (
                      <div className="flex items-center justify-center space-x-2">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Analyzing...</span>
                      </div>
                    ) : (
                      'Analyze Image'
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Tips */}
            <div className="card bg-blue-50 border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">Tips for Better Results</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Ensure good lighting when taking photos</li>
                <li>• Focus on the affected area of the plant</li>
                <li>• Avoid blurry or distant images</li>
                <li>• Include leaves, stems, or fruits showing symptoms</li>
              </ul>
            </div>
          </motion.div>

          {/* Results Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {result ? (
              <>
                <div className="card">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-gray-900">Detection Results</h2>
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-900">Disease Detected:</span>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getSeverityColor(result.severity)}`}>
                          {result.severity.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-red-600">{result.disease}</p>
                      <div className="flex items-center justify-between text-sm text-gray-600 mt-1">
                        <span>Confidence: {result.confidence}%</span>
                        {result.processing_time && (
                          <span>Processing: {result.processing_time}s</span>
                        )}
                      </div>
                      {result.description && (
                        <p className="text-sm text-gray-700 mt-2 p-3 bg-gray-50 rounded-lg">
                          {result.description}
                        </p>
                      )}
                    </div>
                    
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${
                          result.confidence >= 80 ? 'bg-green-500' :
                          result.confidence >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${result.confidence}%` }}
                      />
                    </div>

                    <div className="p-3 bg-blue-50 border-l-4 border-blue-400 rounded">
                      <p className="text-sm text-blue-800">
                        <strong>Confidence Level:</strong> {
                          result.confidence >= 80 ? 'High - Very confident in diagnosis' :
                          result.confidence >= 60 ? 'Medium - Moderately confident' :
                          result.confidence >= 40 ? 'Low - Consider additional testing' :
                          'Very Low - Professional diagnosis recommended'
                        }
                      </p>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <AlertTriangle className="w-5 h-5 text-orange-500 mr-2" />
                    Treatment Recommendations
                  </h3>
                  <ul className="space-y-2">
                    {result.treatment.map((treatment, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <span className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </span>
                        <span className="text-gray-700">{treatment}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="card">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                    Prevention Measures
                  </h3>
                  <ul className="space-y-2">
                    {result.prevention.map((prevention, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <span className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </span>
                        <span className="text-gray-700">{prevention}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="card">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <Info className="w-5 h-5 text-blue-500 mr-2" />
                    Additional Information
                  </h3>
                  <div className="space-y-2 text-sm text-gray-700">
                    <p><strong>Processing Time:</strong> {result.processing_time}s</p>
                    <p><strong>Severity Level:</strong> <span className={`font-medium ${
                      result.severity === 'high' ? 'text-red-600' :
                      result.severity === 'medium' ? 'text-yellow-600' : 'text-green-600'
                    }`}>{result.severity.toUpperCase()}</span></p>
                    {result.raw_disease_name && (
                      <p><strong>Technical Name:</strong> {result.raw_disease_name}</p>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={speakResult}
                    className="flex-1 btn-secondary py-3 flex items-center justify-center space-x-2"
                  >
                    <Volume2 className="w-5 h-5" />
                    <span>Listen</span>
                  </button>
                  <button
                    onClick={downloadReport}
                    className="flex-1 btn-secondary py-3 flex items-center justify-center space-x-2"
                  >
                    <Download className="w-5 h-5" />
                    <span>Download</span>
                  </button>
                </div>

                {/* Recommended Products */}
                {recommendedProducts.length > 0 && (
                  <div className="card mt-6">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <ShoppingCart className="w-5 h-5 text-green-500 mr-2" />
                      Recommended Treatment Products
                    </h3>
                    <div className="space-y-4">
                      {recommendedProducts.map((product) => (
                        <div key={product.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-start space-x-4">
                            <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                              <ShoppingCart className="w-8 h-8 text-gray-400" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900">{product.name}</h4>
                              <p className="text-sm text-gray-600 mt-1">{product.description}</p>
                              <div className="flex items-center mt-2">
                                <div className="flex items-center">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`w-4 h-4 ${
                                        i < Math.floor(product.rating)
                                          ? 'text-yellow-400 fill-current'
                                          : 'text-gray-300'
                                      }`}
                                    />
                                  ))}
                                  <span className="text-sm text-gray-600 ml-1">
                                    {product.rating} ({product.reviews} reviews)
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center justify-between mt-3">
                                <span className="text-lg font-semibold text-green-600">
                                  {product.price}
                                </span>
                                <div className="flex space-x-2">
                                  {product.links.slice(0, 2).map((link, index) => (
                                    <a
                                      key={index}
                                      href={link.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-full hover:bg-blue-200 transition-colors flex items-center space-x-1"
                                    >
                                      <span>{link.store}</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-800">
                        💡 <strong>Tip:</strong> Always read product labels and follow application instructions. 
                        Consult with local agricultural experts for best results.
                      </p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="card text-center py-12">
                <Camera className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Analysis Yet</h3>
                <p className="text-gray-600">
                  Upload an image of your plant to get started with disease detection
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}