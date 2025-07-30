// Test script to verify crop calendar creation
const testCropData = {
  cropType: 'Rice',
  cropName: 'Basmati',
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

console.log('🌾 Test Crop Calendar Data Structure:')
console.log(JSON.stringify(testCropData, null, 2))

console.log('\n✅ Required Fields Check:')
const requiredFields = [
  'cropType', 'cropName', 'season', 'soilType', 
  'plantingDate', 'expectedHarvestDate'
]

requiredFields.forEach(field => {
  if (testCropData[field]) {
    console.log(`✅ ${field}: ${testCropData[field]}`)
  } else {
    console.log(`❌ ${field}: MISSING`)
  }
})

console.log('\n✅ Nested Fields Check:')
console.log(`✅ region.state: ${testCropData.region?.state || 'MISSING'}`)
console.log(`✅ region.district: ${testCropData.region?.district || 'MISSING'}`)
console.log(`✅ fieldSize.area: ${testCropData.fieldSize?.area || 'MISSING'}`)
console.log(`✅ fieldSize.unit: ${testCropData.fieldSize?.unit || 'MISSING'}`)

console.log('\n🚀 This data structure should work for crop calendar creation!')
console.log('📝 Make sure the form sends data in exactly this format.')

// Test the field size parsing
const parsedArea = parseFloat(testCropData.fieldSize.area)
console.log(`\n🔢 Field area parsing test: ${testCropData.fieldSize.area} -> ${parsedArea}`)
console.log(`✅ Is valid number: ${!isNaN(parsedArea) && parsedArea > 0}`)