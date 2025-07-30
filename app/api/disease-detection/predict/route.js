import { NextResponse } from 'next/server'
import { writeFile, unlink } from 'fs/promises'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import FormData from 'form-data'
import fs from 'fs'
import http from 'http'

// Configuration
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5000'
const ML_SERVICE_TIMEOUT = 30000 // 30 seconds

// Validate image file
function validateImageFile(file, filename) {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp']
  const maxSize = 10 * 1024 * 1024 // 10MB
  
  // Get file extension
  const extension = filename.split('.').pop()?.toLowerCase()
  const mimeType = file.type
  
  if (!allowedTypes.includes(mimeType) && !['jpg', 'jpeg', 'png', 'gif', 'bmp'].includes(extension)) {
    throw new Error(`Invalid file type. Allowed types: jpg, jpeg, png, gif, bmp`)
  }
  
  if (file.size > maxSize) {
    throw new Error(`File too large. Maximum size: ${maxSize / (1024 * 1024)}MB`)
  }
  
  return true
}

// Parse multipart form data using native FormData
async function parseFormData(request) {
  try {
    const formData = await request.formData()
    const fields = {}
    const files = {}
    
    for (const [key, value] of formData.entries()) {
      if (value instanceof File) {
        files[key] = value
      } else {
        fields[key] = value
      }
    }
    
    return { fields, files }
  } catch (error) {
    throw new Error(`Failed to parse form data: ${error.message}`)
  }
}

// Call ML service for disease prediction
async function callMLService(filePath, originalFileName) {
  return new Promise((resolve, reject) => {
    const form = new FormData()
    const fileStream = fs.createReadStream(filePath)
    
    form.append('image', fileStream, {
      filename: originalFileName,
      contentType: 'image/jpeg'
    })

    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/predict',
      method: 'POST',
      headers: form.getHeaders(),
      timeout: ML_SERVICE_TIMEOUT
    }

    const req = http.request(options, (res) => {
      let data = ''
      
      res.on('data', (chunk) => {
        data += chunk
      })
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data)
          if (res.statusCode === 200 && jsonData.success) {
            resolve(jsonData.data)
          } else {
            reject(new Error(jsonData.error || `ML service responded with status: ${res.statusCode}`))
          }
        } catch (parseError) {
          reject(new Error(`Failed to parse ML service response: ${parseError.message}`))
        }
      })
    })

    req.on('error', (error) => {
      reject(new Error(`ML service request failed: ${error.message}`))
    })

    req.on('timeout', () => {
      req.destroy()
      reject(new Error('ML service request timeout'))
    })

    form.pipe(req)
  })
}

// Check ML service health
async function checkMLServiceHealth() {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/health',
      method: 'GET',
      timeout: 5000
    }

    const req = http.request(options, (res) => {
      let data = ''
      
      res.on('data', (chunk) => {
        data += chunk
      })
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data)
          resolve(res.statusCode === 200 && jsonData.model_loaded === true)
        } catch (error) {
          resolve(false)
        }
      })
    })

    req.on('error', () => {
      resolve(false)
    })

    req.on('timeout', () => {
      req.destroy()
      resolve(false)
    })

    req.end()
  })
}

// POST handler for disease prediction
export async function POST(request) {
  try {
    console.log('Disease prediction request received')
    
    // Parse form data
    let fields, files
    try {
      const formData = await parseFormData(request)
      fields = formData.fields
      files = formData.files
      console.log('Form data parsed successfully')
      console.log('Files received:', Object.keys(files))
    } catch (parseError) {
      console.error('Form parsing error:', parseError)
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid form data',
          details: parseError.message,
          code: 'INVALID_FORM_DATA'
        },
        { status: 400 }
      )
    }

    // Get the uploaded image file
    const imageFile = files.image || files.file
    if (!imageFile) {
      return NextResponse.json(
        {
          success: false,
          error: 'No image file provided',
          code: 'NO_IMAGE_FILE'
        },
        { status: 400 }
      )
    }

    // Validate the image file
    try {
      validateImageFile(imageFile, imageFile.name)
      console.log(`Image file validated: ${imageFile.name}`)
    } catch (validationError) {
      console.error('File validation error:', validationError.message)
      return NextResponse.json(
        {
          success: false,
          error: validationError.message,
          code: 'INVALID_FILE'
        },
        { status: 400 }
      )
    }

    // Save the file temporarily for processing
    const tempFileName = `${uuidv4()}-${imageFile.name}`
    const tempFilePath = path.join(process.cwd(), 'tmp', tempFileName)
    
    try {
      // Ensure tmp directory exists
      const tmpDir = path.join(process.cwd(), 'tmp')
      await writeFile(path.join(tmpDir, '.gitkeep'), '')
      
      // Convert file to buffer and save
      const bytes = await imageFile.arrayBuffer()
      const buffer = Buffer.from(bytes)
      await writeFile(tempFilePath, buffer)
      
      console.log(`File saved temporarily: ${tempFilePath}`)
    } catch (fileError) {
      console.error('File save error:', fileError)
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to process uploaded file',
          code: 'FILE_PROCESSING_ERROR'
        },
        { status: 500 }
      )
    }

    // Extract location data if provided
    const location = fields.location ? JSON.parse(fields.location) : null

    console.log('Image upload processing completed successfully')
    
    // Call ML service for prediction
    let mlResult
    try {
      mlResult = await callMLService(tempFilePath, imageFile.name)
      console.log('ML prediction completed successfully:', mlResult)
    } catch (mlError) {
      console.error('ML service error:', mlError)
      
      // Clean up temp file
      try {
        await unlink(tempFilePath)
      } catch (cleanupError) {
        console.error('Cleanup error:', cleanupError)
      }
      
      return NextResponse.json(
        {
          success: false,
          error: 'Disease detection service unavailable. Please ensure the ML service is running.',
          code: 'ML_SERVICE_ERROR',
          details: process.env.NODE_ENV === 'development' ? mlError.message : undefined,
          retryable: true
        },
        { status: 503 }
      )
    }

    // Clean up temp file
    try {
      await unlink(tempFilePath)
      console.log('Temporary file cleaned up')
    } catch (cleanupError) {
      console.error('Cleanup error:', cleanupError)
    }
    
    // Return success response with ML results (no additional enrichment needed)
    return NextResponse.json({
      success: true,
      message: 'Disease detection completed successfully',
      data: {
        // Disease detection results from ML service
        disease: mlResult.disease,
        confidence: mlResult.confidence,
        severity: mlResult.severity,
        treatment: mlResult.treatment,
        prevention: mlResult.prevention,
        description: mlResult.description,
        processing_time: mlResult.processing_time,
        predicted_class: mlResult.predicted_class,
        
        // Additional metadata
        imageMetadata: {
          originalName: imageFile.name,
          size: imageFile.size,
          type: imageFile.type,
          uploadTime: new Date().toISOString()
        },
        location,
        timestamp: new Date().toISOString(),
        
        // API metadata
        apiVersion: '2.0',
        mlServiceUrl: ML_SERVICE_URL
      }
    })

  } catch (error) {
    console.error('Unexpected error in disease prediction:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        code: 'INTERNAL_ERROR',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    )
  }
}

// GET handler for health check
export async function GET() {
  const mlServiceHealthy = await checkMLServiceHealth()
  
  return NextResponse.json({
    success: true,
    message: 'Disease prediction API is running',
    ml_service: {
      url: ML_SERVICE_URL,
      healthy: mlServiceHealthy,
      status: mlServiceHealthy ? 'connected' : 'disconnected'
    },
    endpoints: {
      predict: 'POST /api/disease-detection/predict',
      health: 'GET /api/disease-detection/predict'
    },
    timestamp: new Date().toISOString()
  })
}