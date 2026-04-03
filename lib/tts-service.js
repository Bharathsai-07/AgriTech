import { exec } from 'child_process'
import { promisify } from 'util'
import fs from 'fs'
import path from 'path'

const execAsync = promisify(exec)

// Language mapping for espeak-ng voices
const VOICE_MAPPING = {
  'en': 'en-us',
  'hi': 'hi',
  'te': 'te',
  'ta': 'ta',
  'bn': 'bn',
  'mr': 'mr',
  'pa': 'pa',
  'kn': 'kn',
  'gu': 'gu',
  'or': 'or'
}

class TTSService {
  constructor() {
    this.isAvailable = false
    this.availableVoices = []
    this.availabilityChecked = false
  }

  async checkAvailability() {
    if (this.availabilityChecked) {
      return this.isAvailable
    }

    try {
      const { stdout } = await execAsync('espeak-ng --version')
      this.isAvailable = true
      this.availabilityChecked = true
      console.log('espeak-ng is available:', stdout.trim())
      await this.loadAvailableVoices()
    } catch (error) {
      this.availabilityChecked = true
      console.log('espeak-ng not available on this system, using fallback behavior')
      this.isAvailable = false
    }

    return this.isAvailable
  }

  async loadAvailableVoices() {
    try {
      const { stdout } = await execAsync('espeak-ng --voices')
      this.availableVoices = stdout.split('\n')
        .slice(1) // Skip header
        .filter(line => line.trim())
        .map(line => {
          const parts = line.trim().split(/\s+/)
          return {
            priority: parts[0],
            language: parts[1],
            name: parts.slice(2).join(' ')
          }
        })
      console.log('Available voices:', this.availableVoices.length)
    } catch (error) {
      console.error('Error loading voices:', error.message)
    }
  }

  getVoiceForLanguage(languageCode) {
    const voice = VOICE_MAPPING[languageCode] || 'en-us'
    const available = this.availableVoices.find(v => v.language === voice)
    return available ? voice : 'en-us'
  }

  async speak(text, options = {}) {
    await this.checkAvailability()

    if (!this.isAvailable) {
      throw new Error('espeak-ng is not available on this system')
    }

    const {
      language = 'en',
      speed = 120,
      pitch = 50,
      volume = 100,
      saveToFile = false,
      outputPath = null
    } = options

    const voice = this.getVoiceForLanguage(language)
    
    // Escape text for shell command
    const escapedText = text.replace(/"/g, '\\"')
    
    let command = `espeak-ng -v ${voice} -s ${speed} -p ${pitch} -a ${volume}`
    
    if (saveToFile && outputPath) {
      // Save as WAV file
      command += ` -w "${outputPath}"`
    }
    
    command += ` "${escapedText}"`

    try {
      const { stdout, stderr } = await execAsync(command)
      return {
        success: true,
        message: saveToFile ? `Audio saved to ${outputPath}` : 'Text spoken successfully',
        voice: voice,
        stdout,
        stderr
      }
    } catch (error) {
      throw new Error(`TTS Error: ${error.message}`)
    }
  }

  async speakToBuffer(text, options = {}) {
    await this.checkAvailability()

    if (!this.isAvailable) {
      throw new Error('espeak-ng is not available on this system')
    }

    const {
      language = 'en',
      speed = 120,
      pitch = 50,
      volume = 100
    } = options

    const voice = this.getVoiceForLanguage(language)
    const escapedText = text.replace(/"/g, '\\"')
    
    const command = `espeak-ng -v ${voice} -s ${speed} -p ${pitch} -a ${volume} --stdout "${escapedText}"`

    try {
      const { stdout } = await execAsync(command, { encoding: 'buffer' })
      return stdout
    } catch (error) {
      throw new Error(`TTS Buffer Error: ${error.message}`)
    }
  }

  // Predefined farming-related phrases for quick TTS
  getFarmingPhrases(language = 'en') {
    const phrases = {
      'en': {
        irrigation: 'Your crops need irrigation',
        disease: 'Disease detected in your crops',
        weather: 'Weather alert for your region',
        harvest: 'Time to harvest your crops',
        sowing: 'Sowing season has started',
        fertilizer: 'Apply fertilizer to your crops',
        pest: 'Pest control needed',
        scheme: 'New government scheme available'
      },
      'hi': {
        irrigation: 'आपकी फसल को सिंचाई की जरूरत है',
        disease: 'आपकी फसल में बीमारी का पता चला है',
        weather: 'आपके क्षेत्र के लिए मौसम चेतावनी',
        harvest: 'फसल काटने का समय आ गया है',
        sowing: 'बुआई का मौसम शुरू हो गया है',
        fertilizer: 'अपनी फसल में खाद डालें',
        pest: 'कीट नियंत्रण की जरूरत है',
        scheme: 'नई सरकारी योजना उपलब्ध है'
      },
      'te': {
        irrigation: 'మీ పంటలకు నీటిపారుదల అవసరం',
        disease: 'మీ పంటల్లో వ్యాధి కనుగొనబడింది',
        weather: 'మీ ప్రాంతానికి వాతావరణ హెచ్చరిక',
        harvest: 'పంట కోత సమయం వచ్చింది',
        sowing: 'విత్తన కాలం ప్రారంభమైంది',
        fertilizer: 'మీ పంటలకు ఎరువులు వేయండి',
        pest: 'కీటక నియంత్రణ అవసరం',
        scheme: 'కొత్త ప్రభుత్వ పథకం అందుబాటులో ఉంది'
      },
      'ta': {
        irrigation: 'உங்கள் பயிர்களுக்கு நீர்ப்பாசனம் தேவை',
        disease: 'உங்கள் பயிர்களில் நோய் கண்டறியப்பட்டது',
        weather: 'உங்கள் பகுதிக்கு வானிலை எச்சரிக்கை',
        harvest: 'அறுவடை நேரம் வந்துவிட்டது',
        sowing: 'விதைப்பு பருவம் தொடங்கியது',
        fertilizer: 'உங்கள் பயிர்களுக்கு உரம் இடுங்கள்',
        pest: 'பூச்சி கட்டுப்பாடு தேவை',
        scheme: 'புதிய அரசு திட்டம் கிடைக்கிறது'
      }
    }
    
    return phrases[language] || phrases['en']
  }

  async speakFarmingAlert(alertType, language = 'en') {
    const phrases = this.getFarmingPhrases(language)
    const text = phrases[alertType] || phrases['irrigation']
    
    return await this.speak(text, { language })
  }
}

// Singleton instance
const ttsService = new TTSService()

export default ttsService