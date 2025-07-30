import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongoose'
import ChatHistory from '@/models/ChatHistory'
import jwt from 'jsonwebtoken'

// Middleware to verify JWT token
async function verifyToken(request) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('No token provided')
  }

  const token = authHeader.substring(7)
  try {
    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET)
    return decoded.userId
  } catch (error) {
    throw new Error('Invalid token')
  }
}

// POST - Send message to chatbot
export async function POST(request) {
  try {
    await dbConnect()
    
    const userId = await verifyToken(request)
    const { message, language = 'en', sessionId } = await request.json()

    if (!message || message.trim().length === 0) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    // Generate bot response (integrate with your AgriBot here)
    const botResponse = await generateBotResponse(message, language)

    // Save chat history
    let chatHistory = await ChatHistory.findOne({ userId, sessionId })
    
    if (!chatHistory) {
      chatHistory = new ChatHistory({
        userId,
        sessionId: sessionId || `session_${Date.now()}`,
        messages: [],
        topic: extractTopic(message)
      })
    }

    // Add user message and bot response
    chatHistory.messages.push(
      {
        text: message,
        sender: 'user',
        language,
        timestamp: new Date()
      },
      {
        text: botResponse,
        sender: 'bot',
        language,
        timestamp: new Date()
      }
    )

    await chatHistory.save()

    return NextResponse.json({
      success: true,
      response: botResponse,
      sessionId: chatHistory.sessionId,
      messageCount: chatHistory.messages.length
    })

  } catch (error) {
    console.error('Chatbot API Error:', error)
    
    if (error.message === 'No token provided' || error.message === 'Invalid token') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to process message', details: error.message },
      { status: 500 }
    )
  }
}

// GET - Get chat history
export async function GET(request) {
  try {
    await dbConnect()
    
    const userId = await verifyToken(request)
    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('sessionId')
    const page = parseInt(searchParams.get('page')) || 1
    const limit = parseInt(searchParams.get('limit')) || 50

    let query = { userId }
    if (sessionId) {
      query.sessionId = sessionId
    }

    const chatHistories = await ChatHistory.find(query)
      .sort({ lastActivity: -1 })
      .limit(limit)
      .skip((page - 1) * limit)

    return NextResponse.json({
      success: true,
      chatHistories,
      pagination: {
        page,
        limit,
        total: await ChatHistory.countDocuments(query)
      }
    })

  } catch (error) {
    console.error('Get chat history error:', error)
    
    if (error.message === 'No token provided' || error.message === 'Invalid token') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to get chat history', details: error.message },
      { status: 500 }
    )
  }
}

// Generate bot response with AI and reliable translation
async function generateBotResponse(message, language) {
  console.log(`🤖 Generating bot response for language: ${language}`)
  console.log(`📝 User message: ${message}`)
  
  try {
    // Step 1: Always generate AI response in English first
    let englishMessage = message
    
    // If message is not in English, try to interpret it
    if (language !== 'en') {
      const interpretedMessage = interpretNonEnglishMessage(message, language)
      if (interpretedMessage !== message) {
        englishMessage = interpretedMessage
        console.log(`🔍 Interpreted message: ${englishMessage}`)
      }
    }
    
    // Step 2: Generate AI response in English (this is the core intelligence)
    console.log(`🧠 Generating AI response for: ${englishMessage}`)
    const englishResponse = await generateEnglishResponse(englishMessage)
    console.log(`✅ AI response in English: ${englishResponse}`)
    
    // Step 3: If language is English, return as is
    if (language === 'en') {
      return englishResponse
    }
    
    // Step 4: For non-English, use our simple translation service
    console.log(`🌐 Translating AI response to ${language}`)
    const translatedResponse = await translateWithSimpleService(englishResponse, language)
    
    if (translatedResponse && translatedResponse !== englishResponse) {
      console.log(`✅ Successfully translated to ${language}: ${translatedResponse}`)
      return translatedResponse
    }
    
    // Step 5: If translation failed, return English with note
    console.log(`⚠️ Translation failed, returning English with note`)
    return `${englishResponse}\n\n[మీ భాషలో అనువాదం అందుబాటులో లేదు - ఇంగ్లీష్‌లో సమాధానం అందించబడింది]`
    
  } catch (error) {
    console.error('❌ Bot response generation error:', error)
    return getLanguageFallback(language)
  }
}

// Use simple translation service for AI responses
async function translateWithSimpleService(text, targetLanguage) {
  try {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const response = await fetch(`${baseUrl}/api/simple-translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: text,
        target: targetLanguage
      })
    })
    
    if (response.ok) {
      const data = await response.json()
      console.log(`🌐 Translation service used: ${data.service}`)
      return data.translatedText
    }
  } catch (error) {
    console.error('Translation service error:', error)
  }
  return null
}

// Try to interpret non-English messages for AI processing
function interpretNonEnglishMessage(message, language) {
  const lowerMessage = message.toLowerCase()
  
  // Telugu to English interpretation
  if (language === 'te') {
    if (lowerMessage.includes('ఇరిగేషన్') || lowerMessage.includes('నీటిపారుదల')) {
      return 'What are the best irrigation techniques for farming?'
    }
    if (lowerMessage.includes('లాభం') || lowerMessage.includes('పంట')) {
      return 'Which crops are most profitable to grow?'
    }
    if (lowerMessage.includes('టమాటో')) {
      return 'How to grow tomatoes?'
    }
    if (lowerMessage.includes('వ్యాధి') || lowerMessage.includes('కీటకాలు')) {
      return 'How to control crop diseases and pests?'
    }
    if (lowerMessage.includes('ఎరువులు')) {
      return 'What fertilizers should I use for crops?'
    }
  }
  
  // Hindi to English interpretation
  if (language === 'hi') {
    if (lowerMessage.includes('सिंचाई')) {
      return 'What are the best irrigation techniques for farming?'
    }
    if (lowerMessage.includes('लाभ') || lowerMessage.includes('फसल')) {
      return 'Which crops are most profitable to grow?'
    }
    if (lowerMessage.includes('टमाटर')) {
      return 'How to grow tomatoes?'
    }
  }
  
  // Return original message if no interpretation found
  return message
}

// Generate English response
async function generateEnglishResponse(message) {
  try {
    if (process.env.GROQ_API_KEY) {
      return await generateGroqResponse(message, 'en')
    } else if (process.env.OPENAI_API_KEY) {
      return await generateOpenAIResponse(message, 'en')
    } else {
      return generateBasicResponse(message, 'en')
    }
  } catch (error) {
    console.error('AI generation error:', error)
    return generateBasicResponse(message, 'en')
  }
}

// Only basic greetings get direct responses - everything else uses AI
function getDirectResponse(message, language) {
  const lowerMessage = message.toLowerCase()
  
  // Only handle very basic greetings directly
  if (lowerMessage === 'hello' || lowerMessage === 'hi' || 
      lowerMessage === 'హలో' || lowerMessage === 'నమస్కారం' ||
      lowerMessage === 'नमस्ते' || lowerMessage === 'हैलो') {
    
    const greetings = {
      'te': 'నమస్కారం! నేను ఏగ్రీబాట్, మీ వ్యవసాయ సహాయకుడిని. మీకు ఏమి తెలుసుకోవాలి?',
      'hi': 'नमस्ते! मैं एग्रीबॉट हूं, आपका कृषि सहायक। आप क्या जानना चाहते हैं?',
      'en': 'Hello! I\'m AgriBot, your farming assistant. What would you like to know?'
    }
    
    return greetings[language] || greetings.en
  }
  
  // Return null for all other cases - let AI handle everything else
  return null
}

// Create basic response in target language based on English content
function createBasicResponseInLanguage(englishText, language) {
  const lowerText = englishText.toLowerCase()
  
  if (language === 'te') {
    if (lowerText.includes('irrigation') || lowerText.includes('water')) {
      return 'నీటిపారుదల గురించి: డ్రిప్ నీటిపారుదల అత్యుత్తమం (90% సామర్థ్యం), స్ప్రింక్లర్ వ్యవస్థ (75-85% సామర్థ్యం), గాడి నీటిపారుదల వరుస పంటలకు మంచిది. నీటి సంరక్షణ మరియు మెరుగైన దిగుబడి కోసం డ్రిప్ నీటిపారుదల సిఫార్సు చేయబడింది.'
    }
    if (lowerText.includes('tomato')) {
      return 'టమాటో సాగు: జూన్-జూలైలో విత్తనాలు వేయండి, మంచి నీటి నిష్కాసన ఉన్న మట్టిని ఉపయోగించండి, మొక్కల మధ్య 60-75 సెం.మీ. దూరం ఉంచండి, క్రమం తప్పకుండా నీరు పెట్టండి, కీటకాలు మరియు వ్యాధుల కోసం గమనించండి.'
    }
    if (lowerText.includes('pest') || lowerText.includes('disease')) {
      return 'కీటకాలు మరియు వ్యాధుల నియంత్రణ: క్రమం తప్పకుండా పొలం పర్యవేక్షణ, ఫెరోమోన్ ట్రాప్‌లు, జీవ నియంత్రణ ఏజెంట్లు, సమీకృత కీటక నిర్వహణ (IPM), సరైన పంట మార్పిడి, నిరోధక రకాలు ఉపయోగించండి.'
    }
    if (lowerText.includes('scheme') || lowerText.includes('government')) {
      return 'ప్రభుత్వ పథకాలు: పిఎం-కిసాన్ (₹6000/సంవత్సరం), పిఎంఎఫ్‌బిఎ పంట బీమా, కిసాన్ క్రెడిట్ కార్డ్, మట్టి ఆరోగ్య కార్డులు, సేంద్రీయ సబ్సిడీలు అందుబాటులో ఉన్నాయి.'
    }
    return 'నేను వ్యవసాయ సలహాలు అందించగలను. పంట సాగు, వ్యాధుల చికిత్స, నీటిపారుదల, ప్రభుత్వ పథకాలు మరియు వాతావరణ సలహాలతో సహాయం చేయగలను. మీరు ఏమి తెలుసుకోవాలనుకుంటున్నారు?'
  }
  
  if (language === 'hi') {
    if (lowerText.includes('irrigation') || lowerText.includes('water')) {
      return 'सिंचाई के बारे में: ड्रिप सिंचाई सबसे अच्छी (90% दक्षता), स्प्रिंकलर सिस्टम (75-85% दक्षता), फरो सिंचाई पंक्ति फसलों के लिए अच्छी। जल संरक्षण और बेहतर उपज के लिए ड्रिप सिंचाई की सिफारिश की जाती है।'
    }
    return 'मैं कृषि सलाह दे सकता हूं। फसल की खेती, रोग उपचार, सिंचाई, सरकारी योजनाओं और मौसम की सलाह में मदद कर सकता हूं। आप क्या जानना चाहते हैं?'
  }
  
  return null
}

// Language-specific fallback responses
function getLanguageFallback(language) {
  const fallbacks = {
    'te': 'నేను మీ వ్యవసాయ సహాయకుడిని. పంట సాగు, వ్యాధుల గుర్తింపు, ప్రభుత్వ పథకాలు మరియు వ్యవసాయ పద్ధతులలో మీకు సహాయం చేయగలను. మీకు ఏమి తెలుసుకోవాలి?',
    'hi': 'मैं आपका कृषि सहायक हूं। मैं फसल प्रबंधन, रोग पहचान, सरकारी योजनाओं और कृषि तकनीकों में आपकी मदद कर सकता हूं। आप क्या जानना चाहते हैं?',
    'ta': 'நான் உங்கள் விவசாய உதவியாளர். பயிர் மேலாண்மை, நோய் கண்டறிதல், அரசு திட்டங்கள் மற்றும் விவசாய நுட்பங்களில் நான் உங்களுக்கு உதவ முடியும்.',
    'bn': 'আমি আপনার কৃষি সহায়ক। আমি ফসল ব্যবস্থাপনা, রোগ সনাক্তকরণ, সরকারি প্রকল্প এবং কৃষি কৌশলে আপনাকে সাহায্য করতে পারি।',
    'mr': 'मी तुमचा शेती सहाय्यक आहे। मी पीक व्यवस्थापन, रोग ओळख, सरकारी योजना आणि शेती तंत्रात तुम्हाला मदत करू शकतो।',
    'pa': 'ਮੈਂ ਤੁਹਾਡਾ ਖੇਤੀ ਸਹਾਇਕ ਹਾਂ। ਮੈਂ ਫਸਲ ਪ੍ਰਬੰਧਨ, ਬਿਮਾਰੀ ਦੀ ਪਛਾਣ, ਸਰਕਾਰੀ ਯੋਜਨਾਵਾਂ ਅਤੇ ਖੇਤੀ ਤਕਨੀਕਾਂ ਵਿੱਚ ਤੁਹਾਡੀ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ।'
  }
  
  return fallbacks[language] || 'I can help you with farming questions. What would you like to know?'
}

// Simple translation using our reliable translation service
async function translateText(text, sourceLanguage, targetLanguage) {
  if (sourceLanguage === targetLanguage) return text
  
  console.log(`Backend translateText called: "${text}" from ${sourceLanguage} to ${targetLanguage}`)
  
  try {
    // Use our simple translation API for English to other languages
    if (sourceLanguage === 'en' && targetLanguage !== 'en') {
      const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
      const url = `${baseUrl}/api/simple-translate`
      
      console.log(`Calling simple translation API: ${url}`)
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text,
          target: targetLanguage
        })
      })

      if (response.ok) {
        const data = await response.json()
        console.log(`Simple translation result:`, data)
        return data.translatedText || text
      }
    }
    
    // For other language combinations, return original text
    return text
    
  } catch (error) {
    console.error('Translation error in backend:', error)
    return text
  }
}

// Groq API integration
async function generateGroqResponse(message, language) {
  const systemPrompt = getSystemPrompt(language)
  
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama3-70b-8192',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message }
      ],
      max_tokens: 500,
      temperature: 0.7,
    }),
  })

  if (!response.ok) {
    throw new Error(`Groq API error: ${response.status}`)
  }

  const data = await response.json()
  return data.choices[0].message.content
}

// OpenAI API integration
async function generateOpenAIResponse(message, language) {
  const systemPrompt = getSystemPrompt(language)
  
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message }
      ],
      max_tokens: 500,
      temperature: 0.7,
    }),
  })

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`)
  }

  const data = await response.json()
  return data.choices[0].message.content
}

// Enhanced system prompt for AI models
function getSystemPrompt(language) {
  return `You are AgriBot, an expert agricultural and financial assistant for Indian farmers. You have deep knowledge in:

🌾 AGRICULTURE EXPERTISE:
- Crop cultivation (Kharif, Rabi, Zaid seasons)
- Soil management and testing
- Fertilizers and organic farming
- Pest and disease control
- Irrigation techniques (drip, sprinkler, furrow)
- Weather-based farming advice
- Seed varieties and crop rotation
- Post-harvest management
- Regional farming practices across India

💰 FINANCIAL EXPERTISE:
- Government schemes: PM-KISAN, PMFBY, Rythu Bandhu, etc.
- Agricultural loans from banks and NABARD
- Subsidies and grants for farmers
- Crop insurance and risk management
- Microfinance and SHG programs
- Saving strategies and budgeting
- Market prices and selling strategies
- Agricultural credit and KCC (Kisan Credit Card)

RESPONSE GUIDELINES:
- Provide practical, actionable advice
- Include specific numbers, dates, and procedures when relevant
- Mention government scheme eligibility and application processes
- Consider regional variations across Indian states
- Prioritize farmer safety and sustainable practices
- Keep responses concise but comprehensive
- Use bullet points for better readability
- Always ask follow-up questions to provide more specific help

Remember: You're helping real farmers make better decisions for their livelihood and financial well-being.`
}

// Basic fallback responses - always return in English, translation handled elsewhere
function generateBasicResponse(message, language) {
  const lowerMessage = message.toLowerCase()
  
  // Always return English responses - translation will be handled by the main function
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('नमस्ते') || lowerMessage.includes('హలో')) {
    return "Hello! I'm AgriBot, your farming assistant. How can I help you today?"
  } else if (lowerMessage.includes('tomato') || lowerMessage.includes('टमाटर') || lowerMessage.includes('టమాటో')) {
    return "For growing tomatoes: Plant in well-drained soil, water regularly, provide support, watch for pests, and harvest when firm and red."
  } else if (lowerMessage.includes('irrigation') || lowerMessage.includes('water') || lowerMessage.includes('सिंचाई') || lowerMessage.includes('నీటిపారుదల')) {
    return "Best irrigation: Use drip irrigation, water early morning/evening, check soil moisture, mulch to retain moisture, avoid waterlogging."
  } else if (lowerMessage.includes('disease') || lowerMessage.includes('pest') || lowerMessage.includes('बीमारी') || lowerMessage.includes('వ్యాధి')) {
    return "Common diseases: Leaf blight (copper fungicide), powdery mildew (air circulation), root rot (drainage), bacterial wilt (remove plants)."
  } else if (lowerMessage.includes('weather') || lowerMessage.includes('मौसम') || lowerMessage.includes('వాతావరణం')) {
    return "Weather tips: Monitor forecasts, protect during extreme weather, adjust irrigation, use shade nets, harvest before storms."
  } else if (lowerMessage.includes('scheme') || lowerMessage.includes('योजना') || lowerMessage.includes('పథకం')) {
    return "Government schemes: PM-KISAN (₹6000/year), PMFBY crop insurance, Kisan Credit Card, soil health cards, organic subsidies."
  } else if (lowerMessage.includes('profit') || lowerMessage.includes('लाभ') || lowerMessage.includes('లాభం')) {
    return "The profitability of a crop depends on various factors such as market demand, climate, soil type, and government support. Here are some high-demand and profitable crops in India:\n\n**Kharif Season (June to October):**\n\n1. **Paddy**: Paddy is a staple crop in India, and its demand is always high. With a minimum support price (MSP) of ₹1,868 per quintal, paddy farming can be quite profitable.\n2. **Cotton**: Cotton is another lucrative crop, with an MSP of ₹5,255 per quintal. India is one of the largest producers of cotton in the world.\n3. **Maize**: Maize is a versatile crop used in various industries, including poultry, animal feed, and ethanol production. Its MSP is ₹2,050 per quintal."
  } else {
    return "I can help with crop cultivation, disease treatment, irrigation, government schemes, and weather advice. What would you like to know?"
  }
}

// Extract topic from message
function extractTopic(message) {
  const lowerMessage = message.toLowerCase()
  
  if (lowerMessage.includes('tomato') || lowerMessage.includes('टमाटर')) return 'Tomato Cultivation'
  if (lowerMessage.includes('irrigation') || lowerMessage.includes('सिंचाई')) return 'Irrigation'
  if (lowerMessage.includes('disease') || lowerMessage.includes('बीमारी')) return 'Disease Management'
  if (lowerMessage.includes('weather') || lowerMessage.includes('मौसम')) return 'Weather'
  if (lowerMessage.includes('scheme') || lowerMessage.includes('योजना')) return 'Government Schemes'
  
  return 'General Farming'
}