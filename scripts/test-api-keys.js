// Test script to verify API keys are working
require('dotenv').config({ path: '.env.local' })

async function testGroqAPI() {
  console.log('🧪 Testing Groq API...')
  
  if (!process.env.GROQ_API_KEY) {
    console.log('❌ GROQ_API_KEY not found in environment')
    return false
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama3-70b-8192',
        messages: [
          { 
            role: 'system', 
            content: 'You are a helpful agricultural assistant for Indian farmers.' 
          },
          { 
            role: 'user', 
            content: 'How to grow tomatoes in India?' 
          }
        ],
        max_tokens: 100,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      console.log(`❌ Groq API Error: ${response.status} ${response.statusText}`)
      return false
    }

    const data = await response.json()
    console.log('✅ Groq API working!')
    console.log('📝 Sample response:', data.choices[0].message.content.substring(0, 100) + '...')
    return true

  } catch (error) {
    console.log('❌ Groq API Error:', error.message)
    return false
  }
}

async function testOpenAIAPI() {
  console.log('\n🧪 Testing OpenAI API...')
  
  if (!process.env.OPENAI_API_KEY) {
    console.log('❌ OPENAI_API_KEY not found in environment')
    return false
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          { 
            role: 'system', 
            content: 'You are a helpful agricultural assistant for Indian farmers.' 
          },
          { 
            role: 'user', 
            content: 'How to grow rice in India?' 
          }
        ],
        max_tokens: 100,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.log(`❌ OpenAI API Error: ${response.status}`, errorData.error?.message || response.statusText)
      return false
    }

    const data = await response.json()
    console.log('✅ OpenAI API working!')
    console.log('📝 Sample response:', data.choices[0].message.content.substring(0, 100) + '...')
    return true

  } catch (error) {
    console.log('❌ OpenAI API Error:', error.message)
    return false
  }
}

async function testFreeServices() {
  console.log('\n🧪 Testing Free Services...')
  
  // Test Open-Meteo Weather API
  try {
    const weatherResponse = await fetch('https://api.open-meteo.com/v1/forecast?latitude=19.7515&longitude=75.7139&current=temperature_2m,relative_humidity_2m&timezone=auto')
    if (weatherResponse.ok) {
      const weatherData = await weatherResponse.json()
      console.log('✅ Open-Meteo Weather API working!')
      console.log(`🌡️ Current temperature: ${weatherData.current.temperature_2m}°C`)
    } else {
      console.log('❌ Open-Meteo Weather API failed')
    }
  } catch (error) {
    console.log('❌ Weather API Error:', error.message)
  }

  // Test LibreTranslate API
  try {
    const translateResponse = await fetch('https://libretranslate.de/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        q: 'Your crops need irrigation',
        source: 'en',
        target: 'hi',
        format: 'text'
      })
    })
    
    if (translateResponse.ok) {
      const translateData = await translateResponse.json()
      console.log('✅ LibreTranslate API working!')
      console.log(`🔤 Translation: "${translateData.translatedText}"`)
    } else {
      console.log('❌ LibreTranslate API failed')
    }
  } catch (error) {
    console.log('❌ Translation API Error:', error.message)
  }
}

async function runTests() {
  console.log('🚀 Testing Smart Agri Assistant API Keys\n')
  console.log('=' .repeat(50))
  
  const groqWorking = await testGroqAPI()
  const openaiWorking = await testOpenAIAPI()
  await testFreeServices()
  
  console.log('\n' + '=' .repeat(50))
  console.log('📊 SUMMARY:')
  console.log(`✅ Groq API: ${groqWorking ? 'WORKING' : 'FAILED'}`)
  console.log(`✅ OpenAI API: ${openaiWorking ? 'WORKING' : 'FAILED'}`)
  console.log('✅ Weather API: FREE (no key needed)')
  console.log('✅ Translation API: FREE (no key needed)')
  console.log('✅ Text-to-Speech: LOCAL (no key needed)')
  
  if (groqWorking || openaiWorking) {
    console.log('\n🎉 Your chatbot will have ADVANCED AI responses!')
  } else {
    console.log('\n⚠️ Your chatbot will use basic responses (still functional)')
  }
  
  console.log('\n🌾 Your Smart Agri Assistant is ready to go!')
}

runTests().catch(console.error)