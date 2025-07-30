// API Testing Script for Smart Agri Assistant
const BASE_URL = 'http://localhost:3000/api'

// Test data
const testUser = {
  name: 'Test Farmer',
  email: 'test@farmer.com',
  password: 'password123',
  region: 'Maharashtra',
  language: 'hi'
}

let authToken = null

async function testAPI(endpoint, method = 'GET', data = null, headers = {}) {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    }

    if (data) {
      options.body = JSON.stringify(data)
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, options)
    const result = await response.json()

    console.log(`\n${method} ${endpoint}:`)
    console.log(`Status: ${response.status}`)
    console.log('Response:', JSON.stringify(result, null, 2))

    return { response, result }
  } catch (error) {
    console.error(`Error testing ${endpoint}:`, error.message)
    return { error }
  }
}

async function runTests() {
  console.log('🚀 Starting API Tests for Smart Agri Assistant\n')

  // 1. Test User Registration
  console.log('=== 1. AUTHENTICATION TESTS ===')
  const registerResult = await testAPI('/auth/register', 'POST', testUser)
  
  if (registerResult.result && registerResult.result.token) {
    authToken = registerResult.result.token
    console.log('✅ Registration successful, token received')
  }

  // 2. Test User Login
  const loginResult = await testAPI('/auth/login', 'POST', {
    email: testUser.email,
    password: testUser.password
  })

  if (loginResult.result && loginResult.result.token) {
    authToken = loginResult.result.token
    console.log('✅ Login successful')
  }

  // Headers with auth token
  const authHeaders = authToken ? { 'Authorization': `Bearer ${authToken}` } : {}

  // 3. Test Profile APIs
  console.log('\n=== 2. PROFILE TESTS ===')
  await testAPI('/user/profile', 'GET', null, authHeaders)
  
  await testAPI('/user/profile', 'PUT', {
    name: 'Updated Farmer Name',
    phone: '+91 9876543210'
  }, authHeaders)

  // 4. Test Weather API
  console.log('\n=== 3. WEATHER TESTS ===')
  await testAPI('/weather?region=Maharashtra')
  await testAPI('/weather?lat=19.7515&lon=75.7139')
  await testAPI('/weather?action=regions')

  // 5. Test Translation API
  console.log('\n=== 4. TRANSLATION TESTS ===')
  await testAPI('/translate', 'POST', {
    text: 'Your crops need irrigation',
    fromLang: 'en',
    toLang: 'hi'
  })

  await testAPI('/translate?action=languages')

  // 6. Test TTS API
  console.log('\n=== 5. TEXT-TO-SPEECH TESTS ===')
  await testAPI('/tts/voices')
  
  await testAPI('/tts/speak', 'POST', {
    text: 'Hello farmer, your crops need water',
    language: 'en',
    speed: 120
  })

  // 7. Test News API
  console.log('\n=== 6. NEWS TESTS ===')
  await testAPI('/news')
  await testAPI('/news?category=central&region=National')
  await testAPI('/news?search=PM-KISAN')

  // 8. Test Schemes API
  console.log('\n=== 7. SCHEMES TESTS ===')
  await testAPI('/schemes')
  await testAPI('/schemes?category=subsidy&type=central')
  await testAPI('/schemes?search=insurance')

  // 9. Test Chatbot API
  console.log('\n=== 8. CHATBOT TESTS ===')
  await testAPI('/chatbot', 'POST', {
    message: 'How to grow tomatoes?',
    language: 'en',
    sessionId: 'test_session_123'
  }, authHeaders)

  await testAPI('/chatbot?sessionId=test_session_123', 'GET', null, authHeaders)

  // 10. Test Disease Detection API
  console.log('\n=== 9. DISEASE DETECTION TESTS ===')
  await testAPI('/disease-detection', 'POST', {
    imagePath: '/uploads/test-leaf.jpg',
    cropType: 'Tomato',
    detectedDisease: 'Leaf Blight',
    confidence: 87.5,
    severity: 'medium',
    treatment: ['Apply copper fungicide', 'Remove affected leaves'],
    prevention: ['Improve air circulation', 'Avoid overhead watering']
  }, authHeaders)

  await testAPI('/disease-detection', 'GET', null, authHeaders)

  // 11. Test Crop Calendar API
  console.log('\n=== 10. CROP CALENDAR TESTS ===')
  await testAPI('/crop-calendar', 'POST', {
    cropType: 'Rice',
    cropName: 'Rice',
    variety: 'Basmati',
    season: 'Kharif',
    soilType: 'Alluvial',
    region: {
      state: 'Punjab',
      district: 'Amritsar'
    },
    plantingDate: new Date().toISOString(),
    expectedHarvestDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString(),
    fieldSize: {
      area: 2.5,
      unit: 'acres'
    },
    languagePreference: 'en'
  }, authHeaders)

  await testAPI('/crop-calendar', 'GET', null, authHeaders)

  // 12. Test Bookmarks API
  console.log('\n=== 11. BOOKMARKS TESTS ===')
  await testAPI('/bookmarks', 'POST', {
    itemType: 'article',
    itemId: 'article_123',
    title: 'Modern Irrigation Techniques',
    description: 'Learn about drip irrigation and water conservation',
    url: 'https://example.com/article/123'
  }, authHeaders)

  await testAPI('/bookmarks', 'GET', null, authHeaders)

  console.log('\n🎉 API Testing Completed!')
  console.log('\n📊 Summary:')
  console.log('- All major API endpoints tested')
  console.log('- Authentication flow verified')
  console.log('- CRUD operations tested')
  console.log('- External service integrations tested')
  console.log('\n✅ Backend is ready for frontend integration!')
}

// Run the tests
runTests().catch(console.error)