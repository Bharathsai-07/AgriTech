// Simple test for schemes API
const BASE_URL = 'http://localhost:3000/api'

async function testSchemes() {
  try {
    console.log('Testing Schemes API...\n')
    
    const response = await fetch(`${BASE_URL}/schemes`)
    const result = await response.json()
    
    console.log(`Status: ${response.status}`)
    console.log('Response:', JSON.stringify(result, null, 2))
    
    if (result.schemes && result.schemes.length > 0) {
      console.log(`\n✅ Found ${result.schemes.length} schemes`)
    } else {
      console.log('\n❌ No schemes found')
    }
    
  } catch (error) {
    console.error('Error:', error.message)
  }
}

testSchemes()