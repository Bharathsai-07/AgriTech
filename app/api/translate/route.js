import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const { text, source, target } = await request.json()

    if (!text || !source || !target) {
      return NextResponse.json(
        { error: 'Missing required parameters: text, source, target' },
        { status: 400 }
      )
    }

    // If source and target are the same, return original text
    if (source === target) {
      return NextResponse.json({
        translatedText: text,
        source,
        target
      })
    }

    // Try LibreTranslate first
    try {
      const response = await fetch('https://libretranslate.de/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          q: text,
          source: source,
          target: target,
          format: 'text'
        })
      })

      if (response.ok) {
        const data = await response.json()
        const translatedText = data.translatedText || text
        
        // Check if translation actually worked (not just returning original)
        if (translatedText !== text || source === target) {
          return NextResponse.json({
            translatedText: translatedText,
            source,
            target,
            service: 'libretranslate'
          })
        }
      }
    } catch (error) {
      console.error('LibreTranslate error:', error)
    }

    // Try alternative translation service (MyMemory)
    try {
      const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${source}|${target}`)
      
      if (response.ok) {
        const data = await response.json()
        if (data.responseStatus === 200 && data.responseData && data.responseData.translatedText) {
          return NextResponse.json({
            translatedText: data.responseData.translatedText,
            source,
            target,
            service: 'mymemory'
          })
        }
      }
    } catch (error) {
      console.error('MyMemory translation error:', error)
    }

    // Fallback to comprehensive basic translations
    const basicTranslations = getBasicTranslations(text, source, target)
    if (basicTranslations) {
      return NextResponse.json({
        translatedText: basicTranslations,
        source,
        target,
        service: 'fallback'
      })
    }

    // Try word-by-word translation for simple sentences
    const wordTranslation = translateWordByWord(text, source, target)
    if (wordTranslation !== text) {
      return NextResponse.json({
        translatedText: wordTranslation,
        source,
        target,
        service: 'word-by-word'
      })
    }

    // If all else fails, return original text
    return NextResponse.json({
      translatedText: text,
      source,
      target,
      service: 'none'
    })

  } catch (error) {
    console.error('Translation API error:', error)
    return NextResponse.json(
      { error: 'Translation failed', details: error.message },
      { status: 500 }
    )
  }
}

// Enhanced basic translations for agricultural terms and common responses
function getBasicTranslations(text, source, target) {
  const translations = {
    // English to Telugu - Comprehensive agricultural responses
    'en-te': {
      // Common responses
      'I can help with crop cultivation, disease treatment, irrigation, government schemes, and weather advice. What would you like to know?': 'నేను పంట సాగు, వ్యాధుల చికిత్స, నీటిపారుదల, ప్రభుత్వ పథకాలు మరియు వాతావరణ సలహాలతో సహాయం చేయగలను. మీరు ఏమి తెలుసుకోవాలనుకుంటున్నారు?',
      
      // Irrigation responses
      'Best irrigation methods for efficient water use:': 'సమర్థవంతమైన నీటి వినియోగం కోసం ఉత్తమ నీటిపారుదల పద్ధతులు:',
      'Drip irrigation - 90% efficiency': 'డ్రిప్ నీటిపారుదల - 90% సామర్థ్యం',
      'Sprinkler system - 75-85% efficiency': 'స్ప్రింక్లర్ వ్యవస్థ - 75-85% సామర్థ్యం',
      'Furrow irrigation - for row crops': 'గాడి నీటిపారుదల - వరుస పంటలకు',
      'Basin irrigation - for fruit trees': 'బేసిన్ నీటిపారుదల - పండ్ల చెట్లకు',
      'Drip irrigation is recommended for water conservation and better yields.': 'నీటి సంరక్షణ మరియు మెరుగైన దిగుబడి కోసం డ్రిప్ నీటిపారుదల సిఫార్సు చేయబడింది.',
      
      // Disease and pest control
      'For pest and disease control:': 'కీటకాలు మరియు వ్యాధుల నియంత్రణ కోసం:',
      'Regular field monitoring': 'క్రమం తప్పకుండా పొలం పర్యవేక్షణ',
      'Use of pheromone traps': 'ఫెరోమోన్ ట్రాప్‌ల వాడకం',
      'Biological control agents': 'జీవ నియంత్రణ ఏజెంట్లు',
      'Integrated Pest Management (IPM)': 'సమీకృత కీటక నిర్వహణ (IPM)',
      'Proper crop rotation': 'సరైన పంట మార్పిడి',
      'Resistant varieties': 'నిరోధక రకాలు',
      
      // Government schemes
      'Government schemes: PM-KISAN (₹6000/year), PMFBY crop insurance, Kisan Credit Card, soil health cards, organic subsidies.': 'ప్రభుత్వ పథకాలు: పిఎం-కిసాన్ (₹6000/సంవత్సరం), పిఎంఎఫ్‌బిఎ పంట బీమా, కిసాన్ క్రెడిట్ కార్డ్, మట్టి ఆరోగ్య కార్డులు, సేంద్రీయ సబ్సిడీలు.',
      
      // Basic terms
      'tomato': 'టమాటో',
      'irrigation': 'నీటిపారుదల',
      'farming': 'వ్యవసాయం',
      'crop': 'పంట',
      'pest': 'కీటకాలు',
      'disease': 'వ్యాధి',
      'fertilizer': 'ఎరువులు',
      'soil': 'మట్టి',
      'water': 'నీరు',
      'seed': 'విత్తనం',
      'profit': 'లాభం',
      'yield': 'దిగుబడి',
      'organic': 'సేంద్రీయ',
      'pesticide': 'కీటకనాశిని'
    },
    
    // English to Hindi
    'en-hi': {
      'I can help with crop cultivation, disease treatment, irrigation, government schemes, and weather advice. What would you like to know?': 'मैं फसल की खेती, रोग उपचार, सिंचाई, सरकारी योजनाओं और मौसम की सलाह में मदद कर सकता हूं। आप क्या जानना चाहते हैं?',
      'Best irrigation methods for efficient water use:': 'कुशल जल उपयोग के लिए सर्वोत्तम सिंचाई विधियां:',
      'Drip irrigation - 90% efficiency': 'ड्रिप सिंचाई - 90% दक्षता',
      'Sprinkler system - 75-85% efficiency': 'स्प्रिंकलर सिस्टम - 75-85% दक्षता',
      'tomato': 'टमाटर',
      'irrigation': 'सिंचाई',
      'farming': 'खेती',
      'crop': 'फसल',
      'pest': 'कीट',
      'disease': 'रोग'
    }
  }

  const key = `${source}-${target}`
  const translationMap = translations[key]
  
  if (translationMap && translationMap[text]) {
    return translationMap[text]
  }

  // Try partial matching for longer texts
  if (translationMap) {
    for (const [english, translated] of Object.entries(translationMap)) {
      if (text.includes(english)) {
        return text.replace(english, translated)
      }
    }
  }

  return null
}

// Word-by-word translation for simple sentences
function translateWordByWord(text, source, target) {
  const key = `${source}-${target}`
  
  // Simple word mappings
  const wordMappings = {
    'en-te': {
      'hello': 'హలో',
      'how': 'ఎలా',
      'what': 'ఏమిటి',
      'when': 'ఎప్పుడు',
      'where': 'ఎక్కడ',
      'why': 'ఎందుకు',
      'good': 'మంచి',
      'bad': 'చెడు',
      'help': 'సహాయం',
      'thank': 'ధన్యవాదాలు',
      'please': 'దయచేసి'
    },
    'en-hi': {
      'hello': 'नमस्ते',
      'how': 'कैसे',
      'what': 'क्या',
      'when': 'कब',
      'where': 'कहाँ',
      'why': 'क्यों',
      'good': 'अच्छा',
      'bad': 'बुरा',
      'help': 'मदद',
      'thank': 'धन्यवाद',
      'please': 'कृपया'
    }
  }
  
  const mapping = wordMappings[key]
  if (!mapping) return text
  
  let translatedText = text
  for (const [english, translated] of Object.entries(mapping)) {
    const regex = new RegExp(`\\b${english}\\b`, 'gi')
    translatedText = translatedText.replace(regex, translated)
  }
  
  return translatedText
}