'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Send, 
  Bot,
  User,
  Globe,
  Loader2
} from 'lucide-react'
import SimpleTTS from '../../components/SimpleTTS'
import ProtectedRoute from '../../components/ProtectedRoute'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'

interface Message {
  id: string
  text: string
  sender: 'user' | 'bot'
  timestamp: Date
  language?: string
}

// TypeScript declarations for Web Speech API
declare global {
  interface Window {
    webkitSpeechRecognition: any
    SpeechRecognition: any
  }
}

const languages = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'hi', name: 'हिंदी', flag: '🇮🇳' },
  { code: 'te', name: 'తెలుగు', flag: '🇮🇳' },
  { code: 'ta', name: 'தமிழ்', flag: '🇮🇳' },
  { code: 'bn', name: 'বাংলা', flag: '🇧🇩' },
  { code: 'mr', name: 'मराठी', flag: '🇮🇳' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
]

const suggestedQuestions = {
  en: [
    "How to grow tomatoes in Kharif season?",
    "What is PM Kisan Yojana eligibility?",
    "Best irrigation methods for rice cultivation?",
    "How to control pest in cotton crops?",
    "Organic farming certification process",
    "NABARD loan application procedure"
  ],
  hi: [
    "खरीफ सीजन में टमाटर कैसे उगाएं?",
    "पीएम किसान योजना की पात्रता क्या है?",
    "चावल की खेती के लिए सबसे अच्छी सिंचाई विधि?",
    "कपास में कीट नियंत्रण कैसे करें?",
    "जैविक खेती प्रमाणन प्रक्रिया",
    "नाबार्ड ऋण आवेदन प्रक्रिया"
  ],
  te: [
    "ఖరీఫ్ సీజన్‌లో టమాటోలు ఎలా పండించాలి?",
    "పిఎం కిసాన్ యోజన అర్హత ఏమిటి?",
    "వరి సాగుకు ఉత్తమ నీటిపారుదల పద్ధతులు?",
    "పత్తిలో కీటకాల నియంత్రణ ఎలా చేయాలి?",
    "సేంద్రీయ వ్యవసాయ ధృవీకరణ ప్రక్రియ",
    "నాబార్డ్ రుణ దరఖాస్తు విధానం"
  ],
  ta: [
    "கரீப் பருவத்தில் தக்காளி எவ்வாறு வளர்ப்பது?",
    "பிஎம் கிசான் யோஜனா தகுதி என்ன?",
    "அரிசி சாகுபடிக்கு சிறந்த நீர்ப்பாசன முறைகள்?",
    "பருத்தியில் பூச்சி கட்டுப்பாடு எவ்வாறு செய்வது?",
    "இயற்கை விவசாய சான்றிதழ் செயல்முறை",
    "நபார்ட் கடன் விண்ணப்ப நடைமுறை"
  ],
  bn: [
    "খরিফ মৌসুমে টমেটো কীভাবে চাষ করবেন?",
    "পিএম কিসান যোজনার যোগ্যতা কী?",
    "ধান চাষের জন্য সেরা সেচ পদ্ধতি?",
    "তুলায় কীটপতঙ্গ নিয়ন্ত্রণ কীভাবে করবেন?",
    "জৈব চাষাবাদ সার্টিফিকেশন প্রক্রিয়া",
    "নাবার্ড ঋণ আবেদন পদ্ধতি"
  ],
  mr: [
    "खरीप हंगामात টোমॅটো कसे पिकवावे?",
    "पीएम किसान योजनेची पात्रता काय आहे?",
    "तांदूळ लागवडीसाठी सर्वोत्तम सिंचन पद्धती?",
    "कापसात कीड नियंत्रण कसे करावे?",
    "सेंद्रिय शेती प्रमाणन प्रक्रिया",
    "नाबार्ड कर्ज अर्ज प्रक्रिया"
  ],
  pa: [
    "ਖਰੀਫ਼ ਸੀਜ਼ਨ ਵਿੱਚ ਟਮਾਟਰ ਕਿਵੇਂ ਉਗਾਉਣੇ?",
    "ਪੀਐਮ ਕਿਸਾਨ ਯੋਜਨਾ ਦੀ ਯੋਗਤਾ ਕੀ ਹੈ?",
    "ਚਾਵਲ ਦੀ ਖੇਤੀ ਲਈ ਸਭ ਤੋਂ ਵਧੀਆ ਸਿੰਚਾਈ ਵਿਧੀ?",
    "ਕਪਾਹ ਵਿੱਚ ਕੀੜੇ ਨਿਯੰਤਰਣ ਕਿਵੇਂ ਕਰਨਾ?",
    "ਜੈਵਿਕ ਖੇਤੀ ਪ੍ਰਮਾਣੀਕਰਣ ਪ੍ਰਕਿਰਿਆ",
    "ਨਾਬਾਰਡ ਲੋਨ ਅਪਲੀਕੇਸ਼ਨ ਪ੍ਰਕਿਰਿਆ"
  ]
}

const welcomeMessages = {
  en: "Hello! I'm AgriBot, your farming assistant. I can help you with crop management, disease identification, government schemes, and farming techniques. How can I assist you today?",
  hi: "नमस्ते! मैं एग्रीबॉट हूं, आपका कृषि सहायक। मैं फसल प्रबंधन, रोग पहचान, सरकारी योजनाओं और कृषि तकनीकों में आपकी मदद कर सकता हूं। आज मैं आपकी कैसे सहायता कर सकता हूं?",
  te: "హలో! నేను ఏగ్రీబాట్, మీ వ్యవసాయ సహాయకుడిని. పంట నిర్వహణ, వ్యాధి గుర్తింపు, ప్రభుత్వ పథకాలు మరియు వ్యవసాయ పద్ధతులలో నేను మీకు సహాయం చేయగలను. ఈరోజు నేను మీకు ఎలా సహాయం చేయగలను?",
  ta: "வணக்கம்! நான் அக்ரிபாட், உங்கள் விவசாய உதவியாளர். பயிர் மேலாண்மை, நோய் கண்டறிதல், அரசு திட்டங்கள் மற்றும் விவசாய நுட்பங்களில் நான் உங்களுக்கு உதவ முடியும். இன்று நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?",
  bn: "হ্যালো! আমি এগ্রিবট, আপনার কৃষি সহায়ক। আমি ফসল ব্যবস্থাপনা, রোগ সনাক্তকরণ, সরকারি প্রকল্প এবং কৃষি কৌশলে আপনাকে সাহায্য করতে পারি। আজ আমি আপনাকে কীভাবে সাহায্য করতে পারি?",
  mr: "नमस्कार! मी एग्रीबॉट आहे, तुमचा शेती सहाय्यक. मी पीक व्यवस्थापन, रोग ओळख, सरकारी योजना आणि शेती तंत्रात तुम्हाला मदत करू शकतो. आज मी तुम्हाला कशी मदत करू शकतो?",
  pa: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਐਗਰੀਬੋਟ ਹਾਂ, ਤੁਹਾਡਾ ਖੇਤੀ ਸਹਾਇਕ। ਮੈਂ ਫਸਲ ਪ੍ਰਬੰਧਨ, ਬਿਮਾਰੀ ਦੀ ਪਛਾਣ, ਸਰਕਾਰੀ ਯੋਜਨਾਵਾਂ ਅਤੇ ਖੇਤੀ ਤਕਨੀਕਾਂ ਵਿੱਚ ਤੁਹਾਡੀ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ। ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਸਹਾਇਤਾ ਕਰ ਸਕਦਾ ਹਾਂ?"
}

function ChatbotPageContent() {
  const { user, token } = useAuth()
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputText, setInputText] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState('en')
  const [isTyping, setIsTyping] = useState(false)
  const [isTranslating, setIsTranslating] = useState(false)
  const [isListening, setIsListening] = useState(false)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Initialize with welcome message
  useEffect(() => {
    const welcomeMessage: Message = {
      id: '1',
      text: welcomeMessages[selectedLanguage as keyof typeof welcomeMessages] || welcomeMessages.en,
      sender: 'bot',
      timestamp: new Date(),
      language: selectedLanguage
    }
    setMessages([welcomeMessage])
  }, [])

  // Handle language change
  useEffect(() => {
    if (messages.length > 0) {
      handleLanguageChange()
    }
  }, [selectedLanguage]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Translation utility function using our server-side API
  const translateText = async (text: string, fromLang: string, toLang: string): Promise<string> => {
    if (fromLang === toLang) return text
    
    console.log(`Translating from ${fromLang} to ${toLang}:`, text)
    
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text,
          source: fromLang,
          target: toLang
        })
      })
      
      if (!response.ok) {
        console.error('Translation API error:', response.status, response.statusText)
        throw new Error(`Translation failed: ${response.status}`)
      }
      
      const data = await response.json()
      console.log('Translation result:', data.translatedText, `(via ${data.service})`)
      return data.translatedText || text
    } catch (error) {
      console.error('Translation error:', error)
      toast.error('Translation service unavailable. Using original text.')
      return text
    }
  }

  // Handle language change for existing messages
  const handleLanguageChange = async () => {
    if (messages.length === 0) return
    
    setIsTranslating(true)
    try {
      const translatedMessages = await Promise.all(
        messages.map(async (message) => {
          if (message.sender === 'bot') {
            if (message.id === '1' || messages.length === 1) {
              return {
                ...message,
                text: welcomeMessages[selectedLanguage as keyof typeof welcomeMessages] || welcomeMessages.en,
                language: selectedLanguage
              }
            }
            else if (message.language !== selectedLanguage) {
              const translatedText = await translateText(message.text, message.language || 'en', selectedLanguage)
              return {
                ...message,
                text: translatedText,
                language: selectedLanguage
              }
            }
          }
          return message
        })
      )
      setMessages(translatedMessages)
    } catch (error) {
      console.error('Language change error:', error)
      toast.error('Failed to translate messages')
    } finally {
      setIsTranslating(false)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const sendMessage = async (text: string) => {
    if (!text.trim() || !token) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: text.trim(),
      sender: 'user',
      timestamp: new Date(),
      language: selectedLanguage
    }

    setMessages(prev => [...prev, userMessage])
    setInputText('')
    setIsTyping(true)

    try {
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: text.trim(),
          language: selectedLanguage,
          sessionId: sessionId
        })
      })

      if (!response.ok) {
        throw new Error('Failed to get response from AgriBot')
      }

      const data = await response.json()
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: data.response,
        sender: 'bot',
        timestamp: new Date(),
        language: selectedLanguage
      }

      setMessages(prev => [...prev, botMessage])
    } catch (error: any) {
      toast.error(error.message || 'Failed to get response. Please try again.')
      
      let fallbackResponse = generateBotResponse(text.trim())
      
      if (selectedLanguage !== 'en') {
        try {
          fallbackResponse = await translateText(fallbackResponse, 'en', selectedLanguage)
        } catch (error) {
          console.error('Failed to translate fallback response:', error)
        }
      }
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: fallbackResponse,
        sender: 'bot',
        timestamp: new Date(),
        language: selectedLanguage
      }
      setMessages(prev => [...prev, botMessage])
    } finally {
      setIsTyping(false)
    }
  }

  const generateBotResponse = (userText: string): string => {
    const lowerText = userText.toLowerCase()
    
    if (lowerText.includes('tomato') || lowerText.includes('kharif')) {
      return 'For growing tomatoes in Kharif season:\n\n1. Sow seeds in June-July\n2. Use well-drained, fertile soil\n3. Maintain 60-75cm spacing between plants\n4. Regular watering but avoid waterlogging\n5. Apply NPK fertilizer as per soil test\n6. Watch for blight and pest attacks\n\nWould you like specific information about any of these points?'
    }
    
    if (lowerText.includes('pm kisan') || lowerText.includes('scheme')) {
      return 'PM-KISAN Yojana provides ₹6,000 per year to eligible farmers:\n\n• ₹2,000 in 3 installments\n• Direct bank transfer\n• For landholding farmers\n• Apply online at pmkisan.gov.in\n• Required: Aadhaar, bank details, land records\n\nNeed help with application process?'
    }
    
    if (lowerText.includes('irrigation') || lowerText.includes('water')) {
      return 'Best irrigation methods for efficient water use:\n\n1. Drip irrigation - 90% efficiency\n2. Sprinkler system - 75-85% efficiency\n3. Furrow irrigation - for row crops\n4. Basin irrigation - for fruit trees\n\nDrip irrigation is recommended for water conservation and better yields.'
    }
    
    if (lowerText.includes('pest') || lowerText.includes('disease')) {
      return 'For pest and disease control:\n\n1. Regular field monitoring\n2. Use of pheromone traps\n3. Biological control agents\n4. Integrated Pest Management (IPM)\n5. Proper crop rotation\n6. Resistant varieties\n\nWould you like specific treatment for any particular pest or disease?'
    }
    
    if (lowerText.includes('organic')) {
      return 'Organic farming techniques:\n\n1. Compost and vermicompost\n2. Green manuring\n3. Crop rotation and intercropping\n4. Biological pest control\n5. Organic fertilizers (FYM, biofertilizers)\n6. Mulching for soil health\n\nOrganic certification can increase market value by 20-30%!'
    }
    
    return 'I understand you\'re asking about farming. I can help with:\n\n• Crop cultivation techniques\n• Disease and pest management\n• Government schemes and subsidies\n• Irrigation and water management\n• Organic farming methods\n• Market prices and trends\n\nCould you please be more specific about what you\'d like to know?'
  }

  // Enhanced voice input with multi-language support
  const startVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error('❌ Voice input not supported in this browser')
      return
    }

    try {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition
      const recognition = new SpeechRecognition()
      
      const voiceLangMap = {
        'en': 'en-US', 'hi': 'hi-IN', 'te': 'te-IN', 'ta': 'ta-IN',
        'bn': 'bn-IN', 'mr': 'mr-IN', 'pa': 'pa-IN'
      }
      
      const targetLang = voiceLangMap[selectedLanguage as keyof typeof voiceLangMap] || 'en-US'
      const langName = languages.find(l => l.code === selectedLanguage)?.name || 'English'
      
      recognition.continuous = false
      recognition.interimResults = false
      recognition.lang = targetLang
      
      recognition.onstart = () => {
        setIsListening(true)
        toast.success(`🎤 Listening in ${langName}... Speak now!`)
      }
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript
        setInputText(transcript.trim())
        toast.success(`✅ Voice captured: "${transcript}"`)
        setIsListening(false)
      }
      
      recognition.onerror = (event: any) => {
        setIsListening(false)
        let message = 'Voice input failed'
        
        switch (event.error) {
          case 'no-speech':
            message = 'No speech detected. Please try again.'
            break
          case 'not-allowed':
            message = 'Microphone permission denied.'
            break
          case 'network':
            message = 'Network error. Please check connection.'
            break
          default:
            message = `Voice error: ${event.error}`
        }
        
        toast.error(`❌ ${message}`)
      }
      
      recognition.onend = () => setIsListening(false)
      recognition.start()
      
      setTimeout(() => {
        try { recognition.stop() } catch (e) { console.log('Already stopped') }
      }, 8000)
      
    } catch (error) {
      console.error('Voice input error:', error)
      toast.error('❌ Failed to start voice input')
      setIsListening(false)
    }
  }

  const handleSuggestedQuestion = (question: string) => {
    sendMessage(question)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm border-b flex-shrink-0">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="p-2 hover:bg-gray-100 rounded-lg">
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Link>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">AgriBot Assistant</h1>
                  <p className="text-sm text-green-600">
                    {isTranslating ? 'Translating...' : 
                     `Online • ${languages.find(l => l.code === selectedLanguage)?.name || 'English'} Mode`}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => {
                  const welcomeMessage: Message = {
                    id: Date.now().toString(),
                    text: welcomeMessages[selectedLanguage as keyof typeof welcomeMessages] || welcomeMessages.en,
                    sender: 'bot',
                    timestamp: new Date(),
                    language: selectedLanguage
                  }
                  setMessages([welcomeMessage])
                  setInputText('')
                  toast.success('Chat cleared!')
                }}
                className="text-sm text-gray-600 hover:text-gray-800 font-medium"
                disabled={isTranslating}
              >
                Clear Chat
              </button>
              
              <div className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-gray-400" />
                <select
                  value={selectedLanguage}
                  onChange={(e) => {
                    const newLanguage = e.target.value
                    const langName = languages.find(l => l.code === newLanguage)?.name || 'English'
                    setSelectedLanguage(newLanguage)
                    toast.success(`Language changed to ${langName}`)
                  }}
                  className="text-sm border border-gray-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  disabled={isTranslating}
                >
                  {languages.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.flag} {lang.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </header>
      
      {/* Chat Messages */}
      <div className="flex-1 overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 h-full flex flex-col">
          <div className="flex-1 overflow-y-auto space-y-4 mb-6">
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start space-x-3 max-w-xs sm:max-w-md lg:max-w-lg ${
                  message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                }`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.sender === 'user' 
                      ? 'bg-primary-600' 
                      : 'bg-gray-600'
                  }`}>
                    {message.sender === 'user' ? (
                      <User className="w-4 h-4 text-white" />
                    ) : (
                      <Bot className="w-4 h-4 text-white" />
                    )}
                  </div>
                  
                  <div className={`rounded-2xl px-4 py-3 ${
                    message.sender === 'user'
                      ? 'bg-primary-600 text-white'
                      : 'bg-white text-gray-900 shadow-sm border'
                  }`}>
                    <p className="whitespace-pre-line">{message.text}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className={`text-xs ${
                        message.sender === 'user' ? 'text-primary-100' : 'text-gray-500'
                      }`}>
                        {message.timestamp.toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                      
                      {message.sender === 'bot' && (
                        <SimpleTTS
                          text={message.text}
                          variant="icon"
                          size="sm"
                          language={selectedLanguage}
                          className="ml-2"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
            
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border">
                    <div className="flex items-center space-x-2">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                      <span className="text-xs text-gray-500">
                        {selectedLanguage === 'hi' ? 'टाइप कर रहा है...' :
                         selectedLanguage === 'te' ? 'టైప్ చేస్తోంది...' :
                         selectedLanguage === 'ta' ? 'தட்டச்சு செய்கிறது...' :
                         selectedLanguage === 'bn' ? 'টাইপ করছে...' :
                         selectedLanguage === 'mr' ? 'टाइप करत आहे...' :
                         selectedLanguage === 'pa' ? 'ਟਾਈਪ ਕਰ ਰਿਹਾ ਹੈ...' :
                         'Typing...'}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            
            <div ref={messagesEndRef} />
          </div>   
       {/* Quick Actions & Suggested Questions */}
          {messages.length === 1 && !isTranslating && (
            <div className="mb-4 space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-3">
                  {selectedLanguage === 'hi' ? '💬 सुझाए गए प्रश्न:' :
                   selectedLanguage === 'te' ? '💬 సూచించిన ప్రశ్నలు:' :
                   selectedLanguage === 'ta' ? '💬 பரிந்துரைக்கப்பட்ட கேள்விகள்:' :
                   selectedLanguage === 'bn' ? '💬 প্রস্তাবিত প্রশ্ন:' :
                   selectedLanguage === 'mr' ? '💬 सुचवलेले प्रश्न:' :
                   selectedLanguage === 'pa' ? '💬 ਸੁਝਾਏ ਗਏ ਸਵਾਲ:' :
                   '💬 Suggested Questions:'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(suggestedQuestions[selectedLanguage as keyof typeof suggestedQuestions] || suggestedQuestions.en).map((question, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestedQuestion(question)}
                      className="px-3 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Language Change Indicator */}
          {isTranslating && (
            <div className="mb-4 text-center">
              <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Translating messages...</span>
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="bg-white rounded-2xl shadow-sm border p-4">
            <div className="flex items-center space-x-3">
              <button
                onClick={startVoiceInput}
                disabled={isTyping || isTranslating}
                className={`p-2 rounded-full transition-colors relative ${
                  isListening
                    ? 'bg-red-100 text-red-600 animate-pulse'
                    : isTyping || isTranslating
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                title={`Voice input in ${languages.find(l => l.code === selectedLanguage)?.name || 'English'}`}
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                </svg>
                <span className="absolute -top-1 -right-1 text-xs bg-blue-500 text-white rounded-full w-4 h-4 flex items-center justify-center font-bold">
                  {selectedLanguage.toUpperCase().substring(0, 2)}
                </span>
              </button>
              
              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage(inputText)}
                placeholder={
                  selectedLanguage === 'hi' ? 'खेती के बारे में कुछ भी पूछें...' :
                  selectedLanguage === 'te' ? 'వ్యవసాయం గురించి ఏదైనా అడగండి...' :
                  selectedLanguage === 'ta' ? 'விவசாயம் பற்றி எதையும் கேளுங்கள்...' :
                  selectedLanguage === 'bn' ? 'কৃষি সম্পর্কে যেকোনো কিছু জিজ্ঞাসা করুন...' :
                  selectedLanguage === 'mr' ? 'शेतीबद्दल काहीही विचारा...' :
                  selectedLanguage === 'pa' ? 'ਖੇਤੀ ਬਾਰੇ ਕੁਝ ਵੀ ਪੁੱਛੋ...' :
                  'Ask me anything about farming...'
                }
                className="flex-1 border-none outline-none text-gray-900 placeholder-gray-500"
                disabled={isTyping || isTranslating}
              />
              
              <button
                onClick={() => sendMessage(inputText)}
                disabled={!inputText.trim() || isTyping || isTranslating}
                className="p-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isTyping ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </div>
            
            <div className="mt-2 text-xs text-gray-500 text-center">
              💡 Tip: Voice input now supports multiple languages! TTS will speak in your selected language.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ChatbotPage() {
  return (
    <ProtectedRoute>
      <ChatbotPageContent />
    </ProtectedRoute>
  )
}