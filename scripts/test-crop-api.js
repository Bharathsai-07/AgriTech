// Simple test script to test crop calendar API
const testCropCalendarAPI = async () => {
  console.log('🌾 Testing Crop Calendar API...\n')

  // Test data
  const testCropData = {
    cropType: 'Rice',
    cropName: 'Basmati Rice',
    variety: 'Super Basmati',
    season: 'Kharif',
    soilType: 'Alluvial',
    region: {
      state: 'Punjab',
      district: 'Amritsar',
      autoDetected: false
    },
    fieldSize: {
      area: 5.5,
      unit: 'acres'
    },
    plantingDate: '2024-06-15',
    expectedHarvestDate: '2024-10-15',
    languagePreference: 'en'
  }

  console.log('📝 Test Data:')
  console.log(JSON.stringify(testCropData, null, 2))

  console.log('\n🔍 Validation Check:')
  
  // Check required fields
  const requiredFields = ['cropType', 'cropName', 'season', 'soilType', 'plantingDate', 'expectedHarvestDate']
  let allValid = true
  
  requiredFields.forEach(field => {
    if (testCropData[field]) {
      console.log(`✅ ${field}: ${testCropData[field]}`)
    } else {
      console.log(`❌ ${field}: MISSING`)
      allValid = false
    }
  })

  // Check nested fields
  if (testCropData.region?.state && testCropData.region?.district) {
    console.log(`✅ region: ${testCropData.region.state}, ${testCropData.region.district}`)
  } else {
    console.log(`❌ region: MISSING`)
    allValid = false
  }

  if (testCropData.fieldSize?.area) {
    console.log(`✅ fieldSize: ${testCropData.fieldSize.area} ${testCropData.fieldSize.unit}`)
  } else {
    console.log(`❌ fieldSize: MISSING`)
    allValid = false
  }

  if (allValid) {
    console.log('\n🎉 All validation checks passed!')
    console.log('📡 This data should work with the API')
  } else {
    console.log('\n❌ Validation failed - fix missing fields')
  }

  console.log('\n📋 API Endpoints to test:')
  console.log('POST /api/crop-calendar - Create crop calendar')
  console.log('GET /api/crop-calendar - Fetch crop calendars')
  console.log('PATCH /api/crop-calendar/[id]/activities/[activityId] - Update activity')

  console.log('\n🚀 Ready for testing!')
}

testCropCalendarAPI()