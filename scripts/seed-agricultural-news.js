import mongoose from 'mongoose'

// Direct MongoDB connection for seeding
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-agri-assistant'

// News Schema (inline for seeding)
const NewsSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  summary: {
    type: String,
    required: [true, 'Summary is required'],
    maxlength: [500, 'Summary cannot exceed 500 characters'],
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
  },
  category: {
    type: String,
    enum: ['central', 'state', 'market', 'weather', 'technology'],
    required: [true, 'Category is required'],
  },
  region: {
    type: String,
    required: [true, 'Region is required'],
    default: 'National',
  },
  language: {
    type: String,
    enum: ['en', 'hi', 'te', 'ta', 'bn', 'mr', 'pa'],
    default: 'en',
  },
  source: {
    name: {
      type: String,
      required: [true, 'Source name is required'],
    },
    url: {
      type: String,
      validate: {
        validator: function(v) {
          return /^https?:\/\/.+/.test(v)
        },
        message: 'Please provide a valid source URL'
      }
    },
  },
  imageUrl: {
    type: String,
  },
  publishDate: {
    type: Date,
    required: [true, 'Publish date is required'],
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  tags: [{
    type: String,
    maxlength: [30, 'Tag cannot exceed 30 characters'],
  }],
  views: {
    type: Number,
    default: 0,
  },
  likes: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  expiryDate: {
    type: Date,
  },
}, {
  timestamps: true,
})

const News = mongoose.models.News || mongoose.model('News', NewsSchema)

const agriculturalNews = [
  // 1. Cluster AI Farming in Vidarbha
  {
    title: "Cluster AI Farming in Vidarbha",
    summary: "Union Minister Nitin Gadkari supports a Cluster AI Farming initiative where groups of ~20–25 farmers use AI tools for soil, moisture, pest, and yield monitoring—delivered directly to mobile devices. A pilot in Baramati showcased yields up to 140 tonnes/acre in sugarcane.",
    content: "Union Minister Nitin Gadkari has thrown his support behind an innovative Cluster AI Farming initiative in Vidarbha. This groundbreaking program brings together groups of approximately 20-25 farmers who collectively utilize advanced AI tools for comprehensive agricultural monitoring. The system provides real-time data on soil conditions, moisture levels, pest infestations, and yield predictions, all delivered directly to farmers' mobile devices. The initiative has already demonstrated remarkable success with a pilot program in Baramati, where sugarcane farmers achieved unprecedented yields of up to 140 tonnes per acre. This represents a significant improvement over traditional farming methods and showcases the potential of AI-driven precision agriculture in India.",
    category: "technology",
    region: "Maharashtra",
    source: {
      name: "The Times of India",
      url: "https://timesofindia.indiatimes.com"
    },
    publishDate: new Date("2024-07-20"),
    priority: "high",
    tags: ["AI Farming", "Vidarbha", "Precision Agriculture", "Sugarcane", "Mobile Technology"],
    language: "en"
  },

  // 2. Nashik Seeks ₹22 Crore in Aid After Rains
  {
    title: "Nashik Seeks ₹22 Crore in Aid After Rains",
    summary: "Nashik district demanded ₹22 crore relief for losses to maize, vegetables, onions, and mangoes caused by unseasonal rains affecting ~36,000 farmers across 12,137 ha. Compensation proposed ranged from ₹8,500 to ₹22,500 per hectare.",
    content: "Nashik district has formally requested ₹22 crore in relief aid following devastating unseasonal rains that have severely impacted agricultural production. The adverse weather conditions have caused significant losses to multiple crops including maize, vegetables, onions, and mangoes. The disaster has affected approximately 36,000 farmers across 12,137 hectares of agricultural land. The district administration has proposed a comprehensive compensation package ranging from ₹8,500 to ₹22,500 per hectare, depending on the crop type and extent of damage. This relief package aims to help farmers recover from the financial losses and support them in replanting for the next season.",
    category: "state",
    region: "Maharashtra",
    source: {
      name: "The Times of India",
      url: "https://timesofindia.indiatimes.com"
    },
    publishDate: new Date("2024-07-19"),
    priority: "high",
    tags: ["Natural Disaster", "Relief Aid", "Nashik", "Crop Loss", "Compensation"],
    language: "en"
  },

  // 3. Farmers Accelerate Sowing Amid Strong Monsoon
  {
    title: "Farmers Accelerate Sowing Amid Strong Monsoon",
    summary: "With monsoon rainfall ~6% above average, planting of paddy, pulses, cotton, and corn increased—72 million ha sown as of July 18, up 4.1% from last year. Paddy area rose by 12.4%.",
    content: "Indian farmers are capitalizing on the strong monsoon season, with rainfall approximately 6% above average, to accelerate their sowing activities. The favorable weather conditions have led to increased planting across major crops including paddy, pulses, cotton, and corn. As of July 18, the total sown area has reached 72 million hectares, representing a 4.1% increase compared to the same period last year. Particularly noteworthy is the significant expansion in paddy cultivation, with the area under paddy rising by 12.4%. This positive trend in agricultural activity is expected to contribute to better crop yields and improved food security for the nation.",
    category: "weather",
    region: "National",
    source: {
      name: "Reuters",
      url: "https://reuters.com"
    },
    publishDate: new Date("2024-07-18"),
    priority: "medium",
    tags: ["Monsoon", "Sowing", "Paddy", "Pulses", "Cotton", "Corn"],
    language: "en"
  },

  // 4. Punjab Targets Farm Fires with Satellite Surveillance
  {
    title: "Punjab Targets Farm Fires with Satellite Surveillance",
    summary: "New SOP uses ISRO satellite alerts, GPS-tagged inspections, and fines up to ₹30,000 for stubble burning violations. Repeat offenders may face criminal charges under Bharatiya Nyaya Sanhita.",
    content: "Punjab has implemented a comprehensive new Standard Operating Procedure (SOP) to combat the persistent issue of farm fires and stubble burning. The innovative system leverages ISRO satellite technology to provide real-time alerts about potential fire incidents. The approach includes GPS-tagged inspections to ensure accurate monitoring and enforcement. The state has established a strict penalty structure with fines up to ₹30,000 for stubble burning violations. For repeat offenders, the authorities may pursue criminal charges under the Bharatiya Nyaya Sanhita. This multi-layered approach aims to significantly reduce air pollution caused by agricultural burning while promoting sustainable farming practices.",
    category: "state",
    region: "Punjab",
    source: {
      name: "The Times of India",
      url: "https://timesofindia.indiatimes.com"
    },
    publishDate: new Date("2024-07-17"),
    priority: "high",
    tags: ["Stubble Burning", "Satellite Surveillance", "ISRO", "Air Pollution", "Environmental Protection"],
    language: "en"
  },

  // 5. APEDA to Open Export Office in Patna
  {
    title: "APEDA to Open Export Office in Patna",
    summary: "APEDA plans a regional office in Patna aiming a threefold export increase (currently $17.6M) for Bihar's agriculture products like litchi and makhana.",
    content: "The Agricultural and Processed Food Products Export Development Authority (APEDA) has announced plans to establish a regional office in Patna, Bihar. This strategic move aims to significantly boost agricultural exports from the state, with a target of achieving a threefold increase from the current export value of $17.6 million. The new office will focus on promoting Bihar's unique agricultural products, particularly litchi and makhana (fox nuts), which have significant export potential. This initiative is expected to provide better market access for local farmers and processors, create employment opportunities, and contribute to the state's economic development through enhanced agricultural trade.",
    category: "market",
    region: "Bihar",
    source: {
      name: "The Times of India",
      url: "https://timesofindia.indiatimes.com"
    },
    publishDate: new Date("2024-07-16"),
    priority: "medium",
    tags: ["APEDA", "Export", "Patna", "Litchi", "Makhana", "Agricultural Trade"],
    language: "en"
  },

  // 6. Urea Shortage Sparks Farmer Protest
  {
    title: "Urea Shortage Sparks Farmer Protest",
    summary: "In Koppal (Karnataka), a farmer ate mud in protest over urea distribution shortages. Authorities were accused of hoarding. Nano‑urea is being promoted as an alternative.",
    content: "A dramatic protest unfolded in Koppal, Karnataka, when a desperate farmer consumed mud to highlight the severe urea shortage affecting agricultural operations in the region. The incident has brought attention to the critical issue of fertilizer distribution problems, with farmers accusing authorities of hoarding essential agricultural inputs. In response to the crisis, agricultural officials are actively promoting nano-urea as a viable alternative to traditional urea. This innovative solution offers several advantages including reduced application rates, better efficiency, and environmental benefits. The situation underscores the urgent need for improved supply chain management and alternative fertilizer solutions to support India's agricultural sector.",
    category: "state",
    region: "Karnataka",
    source: {
      name: "The Times of India",
      url: "https://timesofindia.indiatimes.com"
    },
    publishDate: new Date("2024-07-15"),
    priority: "high",
    tags: ["Urea Shortage", "Farmer Protest", "Koppal", "Nano-urea", "Fertilizer Crisis"],
    language: "en"
  },

  // 7. Innovation Push in Horticulture Centers
  {
    title: "Innovation Push in Horticulture Centers",
    summary: "Uttar Pradesh's Minister announced Centers of Excellence for floriculture and fruits in regions like Kashi, Jhansi, Ayodhya, and Rae Bareli. Plans include export training, honey markets, cold storage, and FPO collaboration.",
    content: "Uttar Pradesh's Agriculture Minister has unveiled an ambitious plan to establish Centers of Excellence for floriculture and fruits across key regions including Kashi, Jhansi, Ayodhya, and Rae Bareli. These centers will serve as hubs for innovation and excellence in horticultural practices. The comprehensive initiative includes specialized export training programs to help farmers access international markets, establishment of honey markets to promote apiculture, development of cold storage facilities to reduce post-harvest losses, and collaboration with Farmer Producer Organizations (FPOs) to enhance collective bargaining power. This multi-faceted approach aims to modernize the state's horticulture sector and create sustainable income opportunities for farmers.",
    category: "state",
    region: "Uttar Pradesh",
    source: {
      name: "The Times of India",
      url: "https://timesofindia.indiatimes.com"
    },
    publishDate: new Date("2024-07-14"),
    priority: "medium",
    tags: ["Horticulture", "Centers of Excellence", "Floriculture", "Export Training", "Cold Storage", "FPO"],
    language: "en"
  },

  // 8. Krishi Samruddhi Yojana Launched in Maharashtra
  {
    title: "Krishi Samruddhi Yojana Launched in Maharashtra",
    summary: "A new ₹5,000 crore annual scheme aims to address irrigation, credit, and climate risks, using DBT to fund sustainable farming and infrastructure improvements.",
    content: "Maharashtra has launched the ambitious Krishi Samruddhi Yojana, a comprehensive ₹5,000 crore annual scheme designed to address critical challenges facing the agricultural sector. The program focuses on three key areas: irrigation infrastructure development, agricultural credit accessibility, and climate risk mitigation. The scheme utilizes Direct Benefit Transfer (DBT) mechanisms to ensure efficient and transparent fund distribution. The initiative aims to promote sustainable farming practices while simultaneously improving agricultural infrastructure. This significant investment is expected to enhance agricultural productivity, reduce farmers' dependency on monsoon, and create a more resilient farming ecosystem in the state.",
    category: "state",
    region: "Maharashtra",
    source: {
      name: "Business Standard",
      url: "https://business-standard.com"
    },
    publishDate: new Date("2024-07-13"),
    priority: "high",
    tags: ["Krishi Samruddhi Yojana", "DBT", "Irrigation", "Agricultural Credit", "Climate Risk", "Sustainable Farming"],
    language: "en"
  },

  // 9. Karnataka Governor Highlights Agri-Tech Importance
  {
    title: "Karnataka Governor Highlights Agri-Tech Importance",
    summary: "At Bihar Agricultural University convocation, officials emphasized technology-driven agriculture education, self‑reliance, and alignment with India's Vision 2047.",
    content: "During the convocation ceremony at Bihar Agricultural University, the Governor of Karnataka delivered a keynote address emphasizing the critical importance of technology-driven agriculture education. The speech highlighted the need for agricultural institutions to focus on developing self-reliant farming practices and aligning educational programs with India's Vision 2047 goals. The address stressed the importance of integrating modern technologies into agricultural curricula to prepare future farmers and agricultural professionals for the challenges of tomorrow. This forward-looking approach aims to create a more sustainable and technologically advanced agricultural sector that can meet the nation's food security needs while promoting economic growth.",
    category: "central",
    region: "National",
    source: {
      name: "The Times of India",
      url: "https://timesofindia.indiatimes.com"
    },
    publishDate: new Date("2024-07-12"),
    priority: "medium",
    tags: ["Agricultural Education", "Technology", "Vision 2047", "Self-reliance", "Bihar Agricultural University"],
    language: "en"
  },

  // 10. ₹50,000 Crore Push For Agri + Renewable Energy
  {
    title: "₹50,000 Crore Push For Agri + Renewable Energy",
    summary: "Cabinet approved flagship initiatives worth over ₹50,000 crore annually targeting agri modernization and clean energy integration.",
    content: "The Union Cabinet has approved a series of flagship initiatives worth over ₹50,000 crore annually, marking a significant commitment to agricultural modernization and clean energy integration. This comprehensive package aims to transform India's agricultural sector through the adoption of modern technologies and sustainable practices. The initiatives focus on integrating renewable energy solutions into agricultural operations, promoting energy-efficient farming practices, and creating a more sustainable agricultural ecosystem. This substantial investment reflects the government's commitment to addressing climate change while simultaneously modernizing the agricultural sector to meet future challenges.",
    category: "central",
    region: "National",
    source: {
      name: "The Economic Times",
      url: "https://economictimes.indiatimes.com"
    },
    publishDate: new Date("2024-07-11"),
    priority: "high",
    tags: ["Cabinet Approval", "Agricultural Modernization", "Renewable Energy", "Clean Energy", "Sustainable Agriculture"],
    language: "en"
  },

  // Policy Initiatives Section
  {
    title: "Digital Agriculture & PM-KISAN Schemes",
    summary: "Includes National Digital Agriculture Mission (AgriStack, DSS, soil profiles), PM-KISAN transfers (₹3.46 lakh crore disbursed), FPO promotion, agroforestry, bee-keeping, and crop residue management.",
    content: "The government has implemented comprehensive digital agriculture initiatives under the National Digital Agriculture Mission, which includes the development of AgriStack, Decision Support Systems (DSS), and comprehensive soil profiling. The PM-KISAN scheme has successfully disbursed ₹3.46 lakh crore to farmers across the country, providing crucial financial support. Additional components include the promotion of Farmer Producer Organizations (FPOs), agroforestry practices, bee-keeping initiatives, and effective crop residue management programs. These integrated approaches aim to modernize Indian agriculture through technology adoption and sustainable practices.",
    category: "central",
    region: "National",
    source: {
      name: "AgroPages",
      url: "https://news.agropages.com"
    },
    publishDate: new Date("2024-07-10"),
    priority: "high",
    tags: ["Digital Agriculture", "PM-KISAN", "AgriStack", "FPO", "Agroforestry", "Bee-keeping"],
    language: "en"
  },

  {
    title: "DBT & AI Price Forecasting Tools",
    summary: "Farmers pushed for Direct Benefit Transfers and horticultural price-forecasting powered by AI under the 'Vikshit Krishi Sankalp Abhiyan'. Plan includes village plant clinics and faster soil testing camps.",
    content: "Under the 'Vikshit Krishi Sankalp Abhiyan', farmers have advocated for enhanced Direct Benefit Transfer (DBT) systems and AI-powered horticultural price forecasting tools. The comprehensive plan includes the establishment of village plant clinics to provide immediate agricultural advisory services and faster soil testing camps to improve soil health management. These initiatives aim to provide farmers with better market intelligence, improved access to government benefits, and enhanced agricultural advisory services. The integration of AI technology in price forecasting is expected to help farmers make informed decisions about crop selection and market timing.",
    category: "technology",
    region: "National",
    source: {
      name: "Business Standard",
      url: "https://business-standard.com"
    },
    publishDate: new Date("2024-07-09"),
    priority: "medium",
    tags: ["DBT", "AI Price Forecasting", "Vikshit Krishi Sankalp Abhiyan", "Plant Clinics", "Soil Testing"],
    language: "en"
  },

  {
    title: "UP Sustainable Aviation Fuel Policy",
    summary: "Uttar Pradesh is promoting biomass-based aviation fuel from rice husk, bagasse, and grain to enhance rural incomes and reduce fossil fuel usage.",
    content: "Uttar Pradesh has introduced a pioneering Sustainable Aviation Fuel Policy that promotes the production of biomass-based aviation fuel from agricultural waste products including rice husk, bagasse, and grain residues. This innovative approach aims to enhance rural incomes by creating new value chains for agricultural by-products while simultaneously reducing fossil fuel dependency. The policy supports the establishment of biofuel production facilities and encourages farmers to participate in the sustainable energy sector. This initiative represents a significant step towards achieving energy security and environmental sustainability while providing additional income opportunities for farmers.",
    category: "state",
    region: "Uttar Pradesh",
    source: {
      name: "Business Standard",
      url: "https://business-standard.com"
    },
    publishDate: new Date("2024-07-08"),
    priority: "medium",
    tags: ["Sustainable Aviation Fuel", "Biomass", "Rice Husk", "Bagasse", "Biofuel", "Rural Income"],
    language: "en"
  },

  {
    title: "KissanAI & UP Agris Initiatives",
    summary: "AI‑powered vernacular platforms like Dhenu LLM and UP Agris open network integrate advisory, market links, and mechanization services for over 10 lakh farmers.",
    content: "KissanAI and UP Agris have launched innovative AI-powered vernacular platforms including Dhenu LLM and UP Agris open network. These platforms integrate comprehensive agricultural advisory services, market linkages, and mechanization services, reaching over 10 lakh farmers across the country. The vernacular approach ensures that farmers can access these services in their local languages, making technology more accessible and user-friendly. The platforms provide real-time agricultural advice, connect farmers with markets, and facilitate access to modern farming equipment and services. This initiative represents a significant step towards digital inclusion in agriculture.",
    category: "technology",
    region: "National",
    source: {
      name: "The Times of India",
      url: "https://timesofindia.indiatimes.com"
    },
    publishDate: new Date("2024-07-07"),
    priority: "high",
    tags: ["KissanAI", "Dhenu LLM", "UP Agris", "Vernacular Platforms", "Agricultural Advisory", "Market Linkages"],
    language: "en"
  },

  {
    title: "Precision Agriculture & Crop Recommendation Systems",
    summary: "Research explores digital twin, ML-based crop selection models using soil, weather, and yield data to enhance productivity.",
    content: "Advanced research in precision agriculture is exploring the development of digital twin technology and machine learning-based crop selection models. These innovative systems utilize comprehensive data including soil characteristics, weather patterns, and historical yield information to provide optimized crop recommendations. The digital twin approach creates virtual representations of agricultural systems, enabling farmers to simulate different scenarios and make informed decisions. The ML-based models analyze multiple variables to suggest the most suitable crops and farming practices for specific conditions, potentially leading to significant improvements in agricultural productivity and resource efficiency.",
    category: "technology",
    region: "National",
    source: {
      name: "arXiv",
      url: "https://arxiv.org"
    },
    publishDate: new Date("2024-07-06"),
    priority: "medium",
    tags: ["Precision Agriculture", "Digital Twin", "Machine Learning", "Crop Recommendation", "Soil Data", "Weather Data"],
    language: "en"
  },

  // Tech Innovators & Research Section
  {
    title: "ISARC‑CIP Collaboration",
    summary: "New rice‑potato systems using zero tillage and straw mulch demonstrated in Varanasi with prototype mechanization.",
    content: "A collaborative initiative between ISARC and CIP has successfully demonstrated innovative rice-potato cropping systems in Varanasi. The system incorporates zero tillage practices and straw mulch techniques, along with prototype mechanization solutions. This approach offers multiple benefits including reduced soil erosion, improved water retention, and enhanced soil health. The zero tillage method helps preserve soil structure while the straw mulch provides natural weed control and moisture conservation. The prototype mechanization equipment is specifically designed to work with these sustainable farming practices, making the system more accessible to farmers.",
    category: "technology",
    region: "Uttar Pradesh",
    source: {
      name: "The Times of India",
      url: "https://timesofindia.indiatimes.com"
    },
    publishDate: new Date("2024-07-05"),
    priority: "medium",
    tags: ["ISARC", "CIP", "Rice-Potato System", "Zero Tillage", "Straw Mulch", "Mechanization"],
    language: "en"
  },

  {
    title: "Nano Ganesh Irrigation Automation",
    summary: "Mobile‑controlled irrigation system trusted by 60,000+ farmers, enabling remote pump control via phone.",
    content: "Nano Ganesh has developed an innovative mobile-controlled irrigation automation system that has gained the trust of over 60,000 farmers across India. The system enables farmers to control their irrigation pumps remotely using their mobile phones, providing unprecedented convenience and efficiency. This technology allows farmers to manage their irrigation schedules from anywhere, reducing the need for physical presence at the farm. The system has proven particularly valuable in areas with irregular power supply and for farmers who need to manage multiple locations. The widespread adoption of this technology demonstrates the growing acceptance of smart farming solutions among Indian farmers.",
    category: "technology",
    region: "National",
    source: {
      name: "Wikipedia",
      url: "https://en.wikipedia.org"
    },
    publishDate: new Date("2024-07-04"),
    priority: "medium",
    tags: ["Nano Ganesh", "Irrigation Automation", "Mobile Control", "Remote Pump Control", "Smart Farming"],
    language: "en"
  },

  {
    title: "KisanQRS AI Query System",
    summary: "Deep learning model processing farmer calls to deliver accurate advisory responses, achieving ~96% accuracy.",
    content: "KisanQRS has developed an advanced AI query system that processes farmer calls using deep learning technology to deliver accurate agricultural advisory responses. The system has achieved an impressive accuracy rate of approximately 96%, making it a reliable source of agricultural information for farmers. The deep learning model can understand and respond to queries in multiple languages and dialects, making it accessible to a diverse farming community. The system provides real-time advice on crop management, pest control, weather-related decisions, and market information. This technology represents a significant advancement in making agricultural expertise more accessible to farmers across India.",
    category: "technology",
    region: "National",
    source: {
      name: "arXiv",
      url: "https://arxiv.org"
    },
    publishDate: new Date("2024-07-03"),
    priority: "medium",
    tags: ["KisanQRS", "AI Query System", "Deep Learning", "Agricultural Advisory", "96% Accuracy"],
    language: "en"
  },

  // Weather & Market Trends Section
  {
    title: "Monsoon Outlook & Crop Progress",
    summary: "Above-normal rainfall boosted sowing efforts; positive soil moisture growth supports irrigation-free planting.",
    content: "The current monsoon season has brought above-normal rainfall across most agricultural regions, significantly boosting sowing efforts and crop establishment. The positive soil moisture conditions have supported irrigation-free planting in many areas, reducing farmers' dependency on artificial irrigation systems. This favorable weather pattern has created optimal conditions for crop growth and development. The improved soil moisture levels are expected to support healthy crop development throughout the growing season, potentially leading to better yields. Farmers are taking advantage of these conditions to expand their cultivation areas and optimize their cropping patterns.",
    category: "weather",
    region: "National",
    source: {
      name: "Reuters",
      url: "https://reuters.com"
    },
    publishDate: new Date("2024-07-02"),
    priority: "medium",
    tags: ["Monsoon", "Rainfall", "Soil Moisture", "Sowing", "Crop Progress"],
    language: "en"
  },

  {
    title: "Climate Challenges & Adaptation Requirements",
    summary: "Reports estimate a $75 billion requirement to help Indian farmers adapt to climate change through resilient infrastructure and technology.",
    content: "Recent reports have highlighted the significant financial requirements for helping Indian farmers adapt to climate change. Estimates suggest that approximately $75 billion will be needed to implement resilient infrastructure and technology solutions across the agricultural sector. This substantial investment would support the development of climate-smart agricultural practices, improved irrigation systems, weather-resistant crop varieties, and advanced monitoring technologies. The funding would also support capacity building programs to help farmers understand and implement climate adaptation strategies. This investment is crucial for ensuring food security and maintaining agricultural productivity in the face of changing climatic conditions.",
    category: "weather",
    region: "National",
    source: {
      name: "The Economic Times",
      url: "https://m.economictimes.com"
    },
    publishDate: new Date("2024-07-01"),
    priority: "high",
    tags: ["Climate Change", "Adaptation", "$75 Billion", "Resilient Infrastructure", "Climate-Smart Agriculture"],
    language: "en"
  }
]

async function seedAgriculturalNews() {
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    console.log('Connected to database')

    // Clear existing news (optional - comment out if you want to keep existing data)
    // await News.deleteMany({})
    // console.log('Cleared existing news')

    // Insert new agricultural news
    const insertedNews = await News.insertMany(agriculturalNews)
    console.log(`Successfully inserted ${insertedNews.length} agricultural news articles`)

    // Log some statistics
    const categoryStats = await News.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ])
    console.log('News by category:', categoryStats)

    const regionStats = await News.aggregate([
      { $group: { _id: '$region', count: { $sum: 1 } } }
    ])
    console.log('News by region:', regionStats)

    console.log('Agricultural news seeding completed successfully!')
    await mongoose.disconnect()
    process.exit(0)

  } catch (error) {
    console.error('Error seeding agricultural news:', error)
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect()
    }
    process.exit(1)
  }
}

// Run the seeding function
seedAgriculturalNews() 