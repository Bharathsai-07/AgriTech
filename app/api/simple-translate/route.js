import { NextResponse } from 'next/server'

// Simple, reliable translation for agricultural chatbot
export async function POST(request) {
  try {
    const { text, target } = await request.json()

    if (!text || !target) {
      return NextResponse.json(
        { error: 'Missing text or target language' },
        { status: 400 }
      )
    }

    // If target is English, return as is
    if (target === 'en') {
      return NextResponse.json({
        translatedText: text,
        target,
        service: 'none'
      })
    }

    // Direct translations for common agricultural responses
    const directTranslation = getDirectTranslation(text, target)
    if (directTranslation) {
      return NextResponse.json({
        translatedText: directTranslation,
        target,
        service: 'direct'
      })
    }

    // Try Google Translate (free tier)
    try {
      const googleTranslation = await translateWithGoogle(text, target)
      if (googleTranslation && googleTranslation !== text) {
        return NextResponse.json({
          translatedText: googleTranslation,
          target,
          service: 'google'
        })
      }
    } catch (error) {
      console.error('Google Translate error:', error)
    }

    // Fallback to word-by-word translation
    const wordTranslation = translateWordByWord(text, target)
    if (wordTranslation !== text) {
      return NextResponse.json({
        translatedText: wordTranslation,
        target,
        service: 'word-by-word'
      })
    }

    // Final fallback - return original with note
    return NextResponse.json({
      translatedText: `${text}\n\n[మీ భాషలో అనువాదం అందుబాటులో లేదు]`,
      target,
      service: 'fallback'
    })

  } catch (error) {
    console.error('Simple translate error:', error)
    return NextResponse.json(
      { error: 'Translation failed', details: error.message },
      { status: 500 }
    )
  }
}

// Direct translations only for very basic terms - prioritize actual translation
function getDirectTranslation(text, target) {
  // Only translate very basic terms directly, let AI responses go through actual translation
  const basicTerms = {
    te: {
      'hello': 'హలో',
      'thank you': 'ధన్యవాదాలు',
      'yes': 'అవును',
      'no': 'లేదు',
      'good': 'మంచి',
      'bad': 'చెడు'
    },
    hi: {
      'hello': 'नमस्ते',
      'thank you': 'धन्यवाद',
      'yes': 'हाँ',
      'no': 'नहीं',
      'good': 'अच्छा',
      'bad': 'बुरा'
    }
  }

  const langTerms = basicTerms[target]
  if (!langTerms) return null

  // Only translate if it's a single basic term
  const lowerText = text.toLowerCase().trim()
  if (langTerms[lowerText]) {
    return langTerms[lowerText]
  }

  return null // Let actual translation services handle everything else
}

// Enhanced Google Translate using free endpoint
async function translateWithGoogle(text, target) {
  try {
    console.log(`🌐 Attempting Google Translate: "${text.substring(0, 50)}..." to ${target}`)
    
    // Using Google Translate's free endpoint
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${target}&dt=t&q=${encodeURIComponent(text)}`
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    })
    
    if (!response.ok) {
      console.error(`Google Translate HTTP error: ${response.status}`)
      throw new Error('Google Translate failed')
    }
    
    const data = await response.json()
    console.log('Google Translate raw response:', data)
    
    if (data && data[0] && Array.isArray(data[0])) {
      // Combine all translation parts
      let translatedText = ''
      for (const part of data[0]) {
        if (part && part[0]) {
          translatedText += part[0]
        }
      }
      
      if (translatedText && translatedText !== text) {
        console.log(`✅ Google Translate success: "${translatedText}"`)
        return translatedText
      }
    }
  } catch (error) {
    console.error('Google Translate error:', error)
  }
  return null
}

// Enhanced word-by-word translation for agricultural terms
function translateWordByWord(text, target) {
  const wordMappings = {
    te: {
      // Basic terms
      'hello': 'హలో',
      'thank': 'ధన్యవాదాలు',
      'please': 'దయచేసి',
      'yes': 'అవును',
      'no': 'లేదు',
      'good': 'మంచి',
      'bad': 'చెడు',
      'help': 'సహాయం',
      
      // Agricultural terms
      'farming': 'వ్యవసాయం',
      'agriculture': 'వ్యవసాయం',
      'crop': 'పంట',
      'crops': 'పంటలు',
      'plant': 'మొక్క',
      'plants': 'మొక్కలు',
      'seed': 'విత్తనం',
      'seeds': 'విత్తనాలు',
      'soil': 'మట్టి',
      'water': 'నీరు',
      'irrigation': 'నీటిపారుదల',
      'fertilizer': 'ఎరువులు',
      'fertilizers': 'ఎరువులు',
      'pest': 'కీటకాలు',
      'pests': 'కీటకాలు',
      'disease': 'వ్యాధి',
      'diseases': 'వ్యాధులు',
      'harvest': 'కోత',
      'yield': 'దిగుబడి',
      'profit': 'లాభం',
      'loss': 'నష్టం',
      'season': 'సీజన్',
      'weather': 'వాతావరణం',
      'rain': 'వర్షం',
      'government': 'ప్రభుత్వం',
      'scheme': 'పథకం',
      'schemes': 'పథకాలు',
      'loan': 'రుణం',
      'insurance': 'బీమా',
      'farmer': 'రైతు',
      'farmers': 'రైతులు',
      
      // Specific crops
      'tomato': 'టమాటో',
      'tomatoes': 'టమాటోలు',
      'rice': 'వరి',
      'wheat': 'గోధుమలు',
      'cotton': 'పత్తి',
      'maize': 'మొక్కజొన్న',
      
      // Common phrases
      'how to': 'ఎలా',
      'what is': 'ఏమిటి',
      'when to': 'ఎప్పుడు',
      'where to': 'ఎక్కడ',
      'why': 'ఎందుకు'
    },
    
    hi: {
      'hello': 'नमस्ते',
      'thank': 'धन्यवाद',
      'please': 'कृपया',
      'yes': 'हाँ',
      'no': 'नहीं',
      'good': 'अच्छा',
      'bad': 'बुरा',
      'help': 'मदद',
      'farming': 'खेती',
      'crop': 'फसल',
      'crops': 'फसलें',
      'soil': 'मिट्टी',
      'water': 'पानी',
      'irrigation': 'सिंचाई',
      'fertilizer': 'उर्वरक',
      'pest': 'कीट',
      'disease': 'रोग',
      'farmer': 'किसान',
      'farmers': 'किसान'
    }
  }

  const mapping = wordMappings[target]
  if (!mapping) return text

  let translatedText = text
  
  // Sort by length (longest first) to avoid partial replacements
  const sortedEntries = Object.entries(mapping).sort((a, b) => b[0].length - a[0].length)
  
  for (const [english, translated] of sortedEntries) {
    const regex = new RegExp(`\\b${english}\\b`, 'gi')
    translatedText = translatedText.replace(regex, translated)
  }

  console.log(`📝 Word-by-word translation: "${text}" → "${translatedText}"`)
  return translatedText
}