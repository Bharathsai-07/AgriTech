# Design Document

## Overview

This design integrates the CultiKure machine learning disease detection service into the existing AgriAI platform. The integration maintains the current Next.js frontend architecture while establishing a connection to the Flask ML service through a dedicated API proxy. The system leverages the existing disease detection UI and database models while enhancing them to work with the actual CultiKure ML predictions.

The architecture follows a microservices pattern where the Flask ML service operates independently, allowing for separate scaling and maintenance. The Next.js application acts as the primary interface and orchestrator, handling user authentication, data persistence, and result presentation.

## Architecture

### System Components

```mermaid
graph TB
    A[Next.js Frontend] --> B[Next.js API Routes]
    B --> C[Flask ML Service]
    B --> D[MongoDB Database]
    C --> E[CultiKure ML Model]
    A --> F[File Upload Handler]
    F --> B
    B --> G[Image Processing]
    G --> C
    C --> H[Disease Prediction]
    H --> B
    B --> I[Result Storage]
    I --> D
```

### Data Flow

1. **Image Upload**: User uploads image through React frontend
2. **API Proxy**: Next.js API route receives image and forwards to Flask service
3. **ML Processing**: Flask service processes image using CultiKure model
4. **Result Processing**: Next.js API enriches ML results with additional data
5. **Data Persistence**: Results stored in MongoDB with user context
6. **Response**: Formatted results returned to frontend for display

### Service Architecture

- **Frontend Layer**: React components with existing UI patterns
- **API Gateway Layer**: Next.js API routes acting as proxy and orchestrator
- **ML Service Layer**: Flask application with CultiKure model
- **Data Layer**: MongoDB for persistence and user history

## Components and Interfaces

### Frontend Components

#### Enhanced DetectPage Component
- **Purpose**: Main interface for disease detection
- **Current State**: Mock implementation exists
- **Enhancements Needed**:
  - Real API integration replacing mock data
  - Enhanced error handling for ML service failures
  - Progress indicators for ML processing
  - Camera capture optimization for mobile devices

#### ImageUpload Component
- **Purpose**: Handle file selection and camera capture
- **Features**:
  - Drag-and-drop file upload
  - Camera capture for mobile devices
  - Image validation and preprocessing
  - Preview functionality

#### ResultDisplay Component
- **Purpose**: Show disease detection results
- **Features**:
  - Disease information with confidence scores
  - Treatment recommendations
  - Prevention measures
  - Severity indicators
  - TTS integration for multilingual support

### API Interfaces

#### Enhanced Disease Detection API Route
**Endpoint**: `/api/disease-detection/predict`
**Method**: POST
**Purpose**: Process image through ML service and return results

**Request Format**:
```javascript
// Multipart form data
{
  image: File, // Image file
  userId: string, // From JWT token
  location?: {
    latitude: number,
    longitude: number
  }
}
```

**Response Format**:
```javascript
{
  success: boolean,
  data: {
    disease: string,
    confidence: number,
    severity: 'low' | 'medium' | 'high',
    treatment: string[],
    prevention: string[],
    cropType?: string,
    detectionId: string
  },
  error?: string
}
```

#### Flask ML Service Interface
**Endpoint**: `http://localhost:5000/predict`
**Method**: POST
**Purpose**: Core ML prediction service

**Request Format**:
```javascript
// Multipart form data
{
  file: File // Image file
}
```

**Response Format**:
```javascript
{
  disease: string,
  confidence: number,
  crop_type?: string,
  description?: string
}
```

### Database Schema Enhancements

#### DiseaseDetection Model Updates
```javascript
{
  // Existing fields maintained
  userId: ObjectId,
  imagePath: String,
  detectedDisease: String,
  confidence: Number,
  severity: String,
  treatment: [String],
  prevention: [String],
  
  // New fields for CultiKure integration
  mlServiceVersion: String, // Track ML model version
  processingTime: Number, // ML processing duration
  originalFileName: String, // Original uploaded file name
  imageMetadata: {
    size: Number,
    format: String,
    dimensions: {
      width: Number,
      height: Number
    }
  },
  
  // Enhanced location tracking
  location: {
    latitude: Number,
    longitude: Number,
    address: String,
    region: String // For regional disease patterns
  }
}
```

## Data Models

### Image Processing Pipeline

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant API as Next.js API
    participant ML as Flask ML Service
    participant DB as MongoDB

    U->>F: Upload Image
    F->>API: POST /api/disease-detection/predict
    API->>API: Validate Image
    API->>ML: POST /predict (multipart)
    ML->>ML: Process with CultiKure Model
    ML->>API: Return Prediction
    API->>API: Enrich with Treatment Data
    API->>DB: Store Detection Record
    API->>F: Return Results
    F->>U: Display Results
```

### Disease Information Mapping

The system will maintain a mapping between CultiKure model outputs and comprehensive treatment information:

```javascript
const diseaseMapping = {
  "leaf_blight": {
    displayName: "Leaf Blight",
    severity: "medium",
    treatment: [
      "Apply copper-based fungicide spray",
      "Remove affected leaves immediately",
      "Improve air circulation around plants"
    ],
    prevention: [
      "Avoid overhead watering",
      "Ensure proper plant spacing",
      "Apply preventive fungicide during humid weather"
    ],
    crops: ["tomato", "potato", "pepper"]
  }
  // Additional mappings...
}
```

## Error Handling

### Error Categories

1. **Image Upload Errors**
   - Invalid file format
   - File size too large
   - Corrupted image data

2. **ML Service Errors**
   - Service unavailable
   - Model prediction failure
   - Timeout errors

3. **Data Processing Errors**
   - Database connection issues
   - Data validation failures
   - Storage errors

### Error Response Format

```javascript
{
  success: false,
  error: {
    code: "ML_SERVICE_UNAVAILABLE",
    message: "Disease detection service is temporarily unavailable",
    userMessage: "We're having trouble analyzing your image. Please try again in a few minutes.",
    retryable: true
  }
}
```

### Fallback Strategies

- **ML Service Unavailable**: Show cached similar cases or general advice
- **Low Confidence Predictions**: Request additional images or manual review
- **Network Issues**: Offline mode with basic plant care tips

## Testing Strategy

### Unit Testing

1. **API Route Testing**
   - Image upload validation
   - ML service communication
   - Error handling scenarios
   - Database operations

2. **Component Testing**
   - Image upload functionality
   - Result display accuracy
   - Error state handling
   - Mobile camera integration

### Integration Testing

1. **End-to-End Workflows**
   - Complete disease detection flow
   - User authentication integration
   - Data persistence verification
   - Multi-language support

2. **ML Service Integration**
   - Flask service connectivity
   - Prediction accuracy validation
   - Performance benchmarking
   - Error scenario handling

### Performance Testing

1. **Load Testing**
   - Concurrent image uploads
   - ML service response times
   - Database query performance
   - Memory usage optimization

2. **Mobile Testing**
   - Camera capture functionality
   - Image compression and upload
   - Offline capability
   - Battery usage optimization

### Local Development Setup

```bash
# Terminal 1: Start Flask ML Service
cd CultiKure-Disease-Prediction-main/App
pip install -r requirements.txt
python app.py

# Terminal 2: Start Next.js Application
npm run dev
```

### Production Deployment Considerations

1. **Flask ML Service**
   - Containerization with Docker
   - Load balancing for multiple instances
   - Health check endpoints
   - Monitoring and logging

2. **Image Storage**
   - Cloud storage integration (AWS S3, Cloudinary)
   - Image optimization and compression
   - CDN for faster delivery
   - Backup and retention policies

3. **Security**
   - API rate limiting
   - Image content validation
   - Secure file upload handling
   - User data protection

This design provides a robust foundation for integrating the CultiKure ML service while maintaining the existing system architecture and user experience patterns.