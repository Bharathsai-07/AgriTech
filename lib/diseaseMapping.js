// Disease information mapping and enrichment
// This maps ML model outputs to comprehensive treatment information

export const diseaseMapping = {
  // Apple diseases
  "Apple : Scab": {
    displayName: "Apple Scab",
    severity: "medium",
    cropType: "apple",
    treatment: [
      "Apply copper-based fungicide spray during early spring",
      "Remove fallen leaves and infected plant debris",
      "Prune trees to improve air circulation",
      "Apply preventive fungicide before wet weather"
    ],
    prevention: [
      "Choose scab-resistant apple varieties",
      "Ensure proper spacing between trees",
      "Remove fallen leaves in autumn",
      "Apply dormant oil spray in late winter"
    ],
    description: "Apple scab is a fungal disease that causes dark, scabby lesions on leaves and fruit, leading to reduced fruit quality and yield."
  },
  
  "Apple : Black rot": {
    displayName: "Apple Black Rot",
    severity: "high",
    cropType: "apple",
    treatment: [
      "Remove and destroy infected fruits and branches",
      "Apply fungicide containing captan or thiophanate-methyl",
      "Prune infected areas during dry weather",
      "Improve tree nutrition with balanced fertilizer"
    ],
    prevention: [
      "Maintain good orchard sanitation",
      "Prune trees for better air circulation",
      "Avoid overhead irrigation",
      "Apply preventive fungicide sprays"
    ],
    description: "Black rot causes dark, sunken lesions on fruit and cankers on branches, potentially killing entire limbs if left untreated."
  },

  "Apple : Cedar apple rust": {
    displayName: "Cedar Apple Rust",
    severity: "medium",
    cropType: "apple",
    treatment: [
      "Apply fungicide containing myclobutanil or propiconazole",
      "Remove nearby cedar trees if possible",
      "Spray during spring when spores are released",
      "Continue treatment through summer"
    ],
    prevention: [
      "Plant rust-resistant apple varieties",
      "Remove cedar trees within 2 miles if feasible",
      "Apply preventive fungicide in early spring",
      "Monitor weather conditions for spore release"
    ],
    description: "Cedar apple rust requires both apple and cedar trees to complete its life cycle, causing yellow spots on apple leaves and fruit."
  },

  // Tomato diseases
  "Tomato : Bacterial spot": {
    displayName: "Tomato Bacterial Spot",
    severity: "high",
    cropType: "tomato",
    treatment: [
      "Apply copper-based bactericide spray",
      "Remove infected plants and debris",
      "Avoid overhead watering",
      "Use drip irrigation instead"
    ],
    prevention: [
      "Use certified disease-free seeds",
      "Rotate crops with non-solanaceous plants",
      "Maintain proper plant spacing",
      "Avoid working with wet plants"
    ],
    description: "Bacterial spot causes small, dark lesions on leaves, stems, and fruit, leading to defoliation and reduced fruit quality."
  },

  "Tomato : Early blight": {
    displayName: "Tomato Early Blight",
    severity: "medium",
    cropType: "tomato",
    treatment: [
      "Apply fungicide containing chlorothalonil or copper",
      "Remove lower infected leaves",
      "Improve air circulation around plants",
      "Mulch around plants to prevent soil splash"
    ],
    prevention: [
      "Choose resistant varieties when available",
      "Rotate crops annually",
      "Water at soil level, not on leaves",
      "Remove plant debris at end of season"
    ],
    description: "Early blight causes dark, concentric ring spots on older leaves, progressing upward and potentially affecting fruit."
  },

  "Tomato : Late blight": {
    displayName: "Tomato Late Blight",
    severity: "high",
    cropType: "tomato",
    treatment: [
      "Apply fungicide containing metalaxyl or dimethomorph immediately",
      "Remove and destroy infected plants",
      "Improve air circulation",
      "Avoid overhead irrigation"
    ],
    prevention: [
      "Use certified disease-free transplants",
      "Plant in well-draining soil",
      "Avoid overhead watering",
      "Monitor weather for favorable conditions"
    ],
    description: "Late blight is a devastating disease that can destroy entire tomato crops within days under favorable conditions."
  },

  // Corn diseases
  "Corn : Cercospora leaf spot": {
    displayName: "Corn Cercospora Leaf Spot",
    severity: "medium",
    cropType: "corn",
    treatment: [
      "Apply fungicide containing azoxystrobin or propiconazole",
      "Time applications during early reproductive stages",
      "Ensure good spray coverage",
      "Monitor disease progression"
    ],
    prevention: [
      "Plant resistant hybrids",
      "Rotate with non-host crops",
      "Manage crop residue",
      "Maintain balanced nutrition"
    ],
    description: "Cercospora leaf spot causes rectangular lesions on corn leaves, potentially reducing photosynthesis and yield."
  },

  "Corn : Common rust": {
    displayName: "Corn Common Rust",
    severity: "low",
    cropType: "corn",
    treatment: [
      "Apply fungicide if conditions are severe",
      "Monitor weather conditions",
      "Usually no treatment needed for field corn",
      "Consider treatment for sweet corn"
    ],
    prevention: [
      "Plant resistant hybrids",
      "Monitor for early symptoms",
      "Avoid planting in areas with heavy dew",
      "Maintain proper plant spacing"
    ],
    description: "Common rust appears as small, reddish-brown pustules on corn leaves, typically not requiring treatment in field corn."
  },

  // Default/Unknown disease
  "Unknown": {
    displayName: "Unknown Disease",
    severity: "medium",
    cropType: "unknown",
    treatment: [
      "Consult with local agricultural extension office",
      "Take samples to plant pathology lab for identification",
      "Remove affected plant parts if possible",
      "Improve general plant health with proper nutrition"
    ],
    prevention: [
      "Maintain good garden hygiene",
      "Ensure proper plant spacing",
      "Water at soil level",
      "Monitor plants regularly for early detection"
    ],
    description: "Disease could not be identified with confidence. Professional diagnosis recommended."
  }
}

// Severity level mapping
export const severityLevels = {
  low: {
    color: "green",
    urgency: "Monitor and take preventive measures",
    action: "routine"
  },
  medium: {
    color: "yellow", 
    urgency: "Take action within a few days",
    action: "prompt"
  },
  high: {
    color: "red",
    urgency: "Take immediate action to prevent spread",
    action: "immediate"
  }
}

// Confidence level interpretation
export function interpretConfidence(confidence) {
  if (confidence >= 90) {
    return { level: "very_high", message: "Very confident in diagnosis" }
  } else if (confidence >= 75) {
    return { level: "high", message: "Confident in diagnosis" }
  } else if (confidence >= 60) {
    return { level: "medium", message: "Moderately confident - consider additional testing" }
  } else if (confidence >= 40) {
    return { level: "low", message: "Low confidence - professional diagnosis recommended" }
  } else {
    return { level: "very_low", message: "Very low confidence - manual inspection needed" }
  }
}

// Enrich ML results with additional information
export function enrichMLResult(mlResult) {
  const diseaseName = mlResult.disease || "Unknown"
  const confidence = mlResult.confidence || 0
  
  // Get disease information
  const diseaseInfo = diseaseMapping[diseaseName] || diseaseMapping["Unknown"]
  
  // Interpret confidence
  const confidenceInfo = interpretConfidence(confidence)
  
  // Determine severity based on confidence and disease
  let adjustedSeverity = diseaseInfo.severity
  if (confidence < 60) {
    adjustedSeverity = "medium" // Lower confidence = medium severity regardless
  }
  
  return {
    // Original ML results
    disease: diseaseInfo.displayName,
    confidence: Math.round(confidence * 100) / 100,
    processing_time: mlResult.processing_time || 0,
    
    // Enriched information
    severity: adjustedSeverity,
    cropType: diseaseInfo.cropType,
    treatment: diseaseInfo.treatment,
    prevention: diseaseInfo.prevention,
    description: diseaseInfo.description,
    
    // Confidence interpretation
    confidenceLevel: confidenceInfo.level,
    confidenceMessage: confidenceInfo.message,
    
    // Severity information
    severityInfo: severityLevels[adjustedSeverity],
    
    // Recommendations based on confidence
    recommendations: generateRecommendations(confidence, diseaseInfo),
    
    // Metadata
    enrichedAt: new Date().toISOString(),
    originalDiseaseName: diseaseName
  }
}

// Generate recommendations based on confidence and disease info
function generateRecommendations(confidence, diseaseInfo) {
  const recommendations = []
  
  if (confidence < 60) {
    recommendations.push("Consider getting a second opinion from an agricultural expert")
    recommendations.push("Take additional photos from different angles")
  }
  
  if (confidence >= 75) {
    recommendations.push("Proceed with recommended treatment plan")
  }
  
  if (diseaseInfo.severity === "high") {
    recommendations.push("Act quickly to prevent disease spread to other plants")
    recommendations.push("Consider isolating affected plants if possible")
  }
  
  recommendations.push("Monitor treated plants for improvement over the next week")
  recommendations.push("Keep records of treatments applied and their effectiveness")
  
  return recommendations
}

// Get disease list for frontend
export function getDiseaseList() {
  return Object.keys(diseaseMapping)
    .filter(key => key !== "Unknown")
    .map(key => ({
      name: key,
      displayName: diseaseMapping[key].displayName,
      cropType: diseaseMapping[key].cropType,
      severity: diseaseMapping[key].severity
    }))
}