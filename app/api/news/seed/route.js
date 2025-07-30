import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongoose'
import News from '@/models/News'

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
  },

  // Telangana Agriculture News
  {
    title: "AI-Driven Smart Farming Initiatives in Telangana",
    summary: "Telangana's Agriculture Minister announced plans to harness Artificial Intelligence for smart farming—such as pest-alert systems, yield forecasting, damage assessment, and satellite-based crop area verification.",
    content: "Telangana's Agriculture Minister has unveiled ambitious plans to revolutionize farming practices through Artificial Intelligence integration. The comprehensive smart farming initiative includes advanced pest-alert systems that can predict and warn farmers about potential infestations, sophisticated yield forecasting models to help with crop planning, automated damage assessment tools for post-disaster evaluation, and satellite-based crop area verification systems for accurate agricultural mapping. The state government is actively forming partnerships with leading technology providers to implement these cutting-edge innovations across Telangana's agricultural landscape. This initiative represents a significant step towards modernizing agriculture in the state and improving farmer productivity through technology-driven solutions.",
    category: "technology",
    region: "Telangana",
    source: {
      name: "Telangana Tribune",
      url: "https://telanganatribune.com"
    },
    publishDate: new Date("2024-07-25"),
    priority: "high",
    tags: ["AI Farming", "Smart Agriculture", "Telangana", "Pest Alert", "Yield Forecasting", "Satellite Technology"],
    language: "en"
  },

  {
    title: "Mission Kakatiya: Reviving 46,000+ Rural Water Bodies",
    summary: "Mission Kakatiya is reviving 46,000+ rural tanks and lakes to increase irrigated land and groundwater recharge. The program has significantly boosted farm income and water accessibility in Telangana.",
    content: "Mission Kakatiya, Telangana's flagship water conservation program, has achieved remarkable success in reviving over 46,000 rural tanks and lakes across the state. This comprehensive initiative aims to increase irrigated land area and enhance groundwater recharge capabilities. The program has delivered significant benefits to farmers, including substantial increases in farm income and improved water accessibility for agricultural purposes. By restoring traditional water bodies and implementing modern water management practices, Mission Kakatiya has created a sustainable water infrastructure that supports both current and future agricultural needs. The success of this program serves as a model for other states looking to address water scarcity and improve agricultural productivity.",
    category: "state",
    region: "Telangana",
    source: {
      name: "Wikipedia",
      url: "https://en.wikipedia.org"
    },
    publishDate: new Date("2024-07-24"),
    priority: "high",
    tags: ["Mission Kakatiya", "Water Conservation", "Irrigation", "Groundwater Recharge", "Rural Development"],
    language: "en"
  },

  {
    title: "Nallavagu Irrigation Project Upgrade in Sangareddy",
    summary: "The Nallavagu Irrigation Project in Sangareddy District has been upgraded to support enhanced local agricultural irrigation.",
    content: "The Nallavagu Irrigation Project, located in Sangareddy District of Telangana, has undergone significant upgrades to enhance its capacity for supporting local agricultural irrigation. This infrastructure improvement project aims to provide more reliable and efficient water supply to farmers in the region, ensuring better crop yields and agricultural productivity. The upgraded system incorporates modern irrigation technologies and improved water management practices to optimize water usage and reduce wastage. This development is part of Telangana's broader strategy to strengthen agricultural infrastructure and support the state's farming community.",
    category: "state",
    region: "Telangana",
    source: {
      name: "Wikipedia",
      url: "https://en.wikipedia.org"
    },
    publishDate: new Date("2024-07-23"),
    priority: "medium",
    tags: ["Nallavagu Project", "Sangareddy", "Irrigation Upgrade", "Water Management"],
    language: "en"
  },

  {
    title: "Indira Soura Giri Jala Vikasam: ₹12,600 Crore Tribal Scheme",
    summary: "A ₹12,600-crore scheme was launched on May 18, 2025 to provide solar-powered irrigation across 6 lakh acres for 2.1 lakh tribal farmers holding recognized land titles.",
    content: "The landmark Indira Soura Giri Jala Vikasam scheme, launched on May 18, 2025, represents a massive ₹12,600-crore investment in tribal agricultural development. This innovative program provides solar-powered irrigation systems across 6 lakh acres of agricultural land, specifically targeting 2.1 lakh tribal farmers who hold recognized land titles. The scheme combines renewable energy technology with agricultural development, offering sustainable irrigation solutions that reduce dependency on conventional power sources. This initiative not only addresses the irrigation needs of tribal farmers but also promotes the use of clean energy in agriculture, contributing to both economic development and environmental sustainability.",
    category: "state",
    region: "Telangana",
    source: {
      name: "The New Indian Express",
      url: "https://newindianexpress.com"
    },
    publishDate: new Date("2024-07-22"),
    priority: "high",
    tags: ["Indira Soura Giri Jala Vikasam", "Solar Irrigation", "Tribal Farmers", "Renewable Energy", "₹12,600 Crore"],
    language: "en"
  },

  {
    title: "Rythu Bharosa: ₹7,500 per Acre for Rabi Farmers",
    summary: "Rythu Bharosa payments of ₹7,500 per acre will be extended to Rabi crop farmers in 2025, targeting only genuine cultivators.",
    content: "The Telangana government has announced the extension of Rythu Bharosa payments to Rabi crop farmers for the 2025 season. Under this scheme, eligible farmers will receive ₹7,500 per acre of cultivated land, providing crucial financial support during the Rabi cropping season. The program specifically targets genuine cultivators, ensuring that the benefits reach those who are actively engaged in farming activities. This financial assistance helps farmers cover input costs, purchase seeds and fertilizers, and manage other agricultural expenses. The Rythu Bharosa scheme has been instrumental in supporting Telangana's farming community and improving agricultural productivity across the state.",
    category: "state",
    region: "Telangana",
    source: {
      name: "The Week",
      url: "https://theweek.in"
    },
    publishDate: new Date("2024-07-21"),
    priority: "high",
    tags: ["Rythu Bharosa", "Rabi Crops", "Financial Support", "₹7,500 per Acre", "Farmer Assistance"],
    language: "en"
  },

  {
    title: "Telangana Farm Loan Waiver: ₹31,000 Crore Relief",
    summary: "Telangana has already waived farm loans up to ₹2 lakh, amounting to roughly ₹31,000 crore in relief issued directly into farmers' bank accounts.",
    content: "Telangana has successfully implemented a comprehensive farm loan waiver program, providing relief of approximately ₹31,000 crore to farmers across the state. The scheme waives farm loans up to ₹2 lakh per farmer, with the relief amount being directly credited into farmers' bank accounts. This massive financial relief program has helped thousands of farmers overcome debt burdens and restart their agricultural activities with renewed confidence. The direct bank transfer approach ensures transparency and eliminates intermediaries, ensuring that the full benefit reaches the intended recipients. This initiative represents one of the largest farm loan waiver programs in the country and has significantly improved the financial condition of Telangana's farming community.",
    category: "state",
    region: "Telangana",
    source: {
      name: "Telangana Government",
      url: "https://telangana.gov.in"
    },
    publishDate: new Date("2024-07-20"),
    priority: "high",
    tags: ["Loan Waiver", "₹31,000 Crore", "Farm Relief", "Bank Transfer", "Debt Relief"],
    language: "en"
  },

  {
    title: "PDPS Support for Telangana Chilli Farmers",
    summary: "Under the Price Deficiency Payment Scheme (PDPS), Telangana chilli farmers selling below cultivation cost will be compensated, covering over 1.7 lakh tonnes for fiscal year 2024-25.",
    content: "The Price Deficiency Payment Scheme (PDPS) has been extended to support Telangana's chilli farmers who face market price fluctuations. Under this scheme, farmers who are forced to sell their chilli produce below the cultivation cost will receive compensation from the government. The program covers over 1.7 lakh tonnes of chilli for the fiscal year 2024-25, providing a safety net for farmers against volatile market conditions. This initiative ensures that farmers receive fair compensation for their produce even when market prices fall below profitable levels. The PDPS is part of the government's broader strategy to protect farmer interests and ensure agricultural sustainability.",
    category: "market",
    region: "Telangana",
    source: {
      name: "Telangana Tribune",
      url: "https://telanganatribune.com"
    },
    publishDate: new Date("2024-07-19"),
    priority: "medium",
    tags: ["PDPS", "Chilli Farmers", "Price Support", "Market Protection", "1.7 Lakh Tonnes"],
    language: "en"
  },

  {
    title: "PM-AASHA Extends Soyabean Procurement in Telangana",
    summary: "The PM-AASHA scheme has extended soyabean procurement by 15 days in Telangana to support producer prices during the 2024-25 season.",
    content: "The Pradhan Mantri Annadata Aay Sanrakshan Abhiyan (PM-AASHA) scheme has announced a 15-day extension for soyabean procurement in Telangana. This extension aims to support producer prices during the 2024-25 season, ensuring that farmers receive fair compensation for their soyabean produce. The extended procurement period provides farmers with more time to sell their crops at government-supported prices, reducing the pressure to sell at lower market rates. This initiative is part of the central government's efforts to ensure price stability and protect farmer incomes across the country.",
    category: "market",
    region: "Telangana",
    source: {
      name: "Business Standard",
      url: "https://business-standard.com"
    },
    publishDate: new Date("2024-07-18"),
    priority: "medium",
    tags: ["PM-AASHA", "Soyabean", "Procurement Extension", "Price Support", "2024-25 Season"],
    language: "en"
  },

  {
    title: "ICPV 25444: Heat-Tolerant Pigeon Pea for Telangana",
    summary: "ICRISAT scientists introduced ICPV 25444, a new heat-tolerant pigeon pea that matures in just 125 days, tolerating temperatures up to 45°C. Trials in Telangana showed yields of ~2 t/ha.",
    content: "Scientists at the International Crops Research Institute for the Semi-Arid Tropics (ICRISAT) have developed ICPV 25444, a revolutionary heat-tolerant pigeon pea variety specifically designed for challenging climatic conditions. This new variety matures in just 125 days and can tolerate temperatures up to 45°C, making it ideal for regions experiencing climate change impacts. Field trials conducted in Telangana have demonstrated impressive yields of approximately 2 tonnes per hectare, significantly higher than traditional varieties under similar conditions. This breakthrough in crop breeding addresses the growing challenges of climate change and provides farmers with a more resilient crop option that can thrive in increasingly hot and dry conditions.",
    category: "technology",
    region: "Telangana",
    source: {
      name: "The Times of India",
      url: "https://timesofindia.indiatimes.com"
    },
    publishDate: new Date("2024-07-17"),
    priority: "medium",
    tags: ["ICPV 25444", "Heat-Tolerant", "Pigeon Pea", "ICRISAT", "Climate-Resilient", "2 t/ha Yield"],
    language: "en"
  },

  {
    title: "High-Yield Paddy Varieties Trial in Telangana",
    summary: "The region is also witnessing trials of high-yield paddy varieties, capable of delivering ~10 t/acre with pest resistance.",
    content: "Telangana is currently hosting trials of innovative high-yield paddy varieties that have shown remarkable potential in agricultural research. These new varieties are capable of delivering approximately 10 tonnes per acre while incorporating built-in pest resistance mechanisms. The trials are being conducted across various agro-climatic zones in the state to assess their performance under different conditions. These high-yield varieties represent a significant advancement in rice breeding, offering farmers the potential for substantially increased productivity while reducing the need for chemical pest control. The success of these trials could revolutionize paddy cultivation in Telangana and serve as a model for other rice-growing regions.",
    category: "technology",
    region: "Telangana",
    source: {
      name: "Samayam Telugu",
      url: "https://telugu.samayam.com"
    },
    publishDate: new Date("2024-07-16"),
    priority: "medium",
    tags: ["High-Yield Paddy", "Pest Resistance", "10 t/acre", "Rice Breeding", "Agricultural Trials"],
    language: "en"
  },

  {
    title: "Telangana-Kansas State University Horticulture MoU",
    summary: "Telangana's Sri Konda Laxman Horticultural University signed an MoU with Kansas State University (USA) for student exchanges and coordinated horticulture research.",
    content: "Telangana's Sri Konda Laxman Horticultural University has entered into a significant Memorandum of Understanding with Kansas State University in the United States. This international collaboration focuses on student exchange programs and coordinated horticulture research initiatives that can translate into practical farming applications. The partnership aims to facilitate knowledge transfer between the two institutions, enabling students and researchers to benefit from international expertise and cutting-edge research methodologies. This collaboration is expected to enhance the quality of horticultural education and research in Telangana, ultimately benefiting local farmers through improved agricultural practices and technologies.",
    category: "technology",
    region: "Telangana",
    source: {
      name: "The Times of India",
      url: "https://timesofindia.indiatimes.com"
    },
    publishDate: new Date("2024-07-15"),
    priority: "medium",
    tags: ["International Collaboration", "Kansas State University", "Student Exchange", "Horticulture Research", "MoU"],
    language: "en"
  },

  {
    title: "Telangana Files Nine New GI Tags for Agricultural Products",
    summary: "Telangana has recently filed nine new GI tags, including for agricultural products like Kollapur Benishan Mango, Nalgonda Nimma (lime), Jagtial Sesame, boosting its total count to 27.",
    content: "Telangana has made significant progress in protecting its unique agricultural heritage by filing applications for nine new Geographical Indication (GI) tags. The new applications include distinctive agricultural products such as Kollapur Benishan Mango, Nalgonda Nimma (lime), and Jagtial Sesame, among others. This initiative brings Telangana's total GI tag count to 27, reflecting the state's rich agricultural diversity and traditional farming practices. GI tags provide legal protection to products that have specific geographical origins and possess qualities or reputation due to their origin. This recognition not only protects the intellectual property rights of local farmers but also enhances the market value of these unique products, contributing to rural economic development.",
    category: "market",
    region: "Telangana",
    source: {
      name: "The Times of India",
      url: "https://timesofindia.indiatimes.com"
    },
    publishDate: new Date("2024-07-14"),
    priority: "medium",
    tags: ["GI Tags", "Kollapur Benishan Mango", "Nalgonda Nimma", "Jagtial Sesame", "Geographical Indication"],
    language: "en"
  },

  // Karnataka Agriculture News
  {
    title: "Karnataka Urea Fertilizer Crisis: 1.65 Lakh MT Shortfall",
    summary: "Significant shortage in urea fertilizer has affected farmers, especially in Koppal district. Karnataka CM Siddaramaiah reached out to Union Minister J.P. Nadda citing a shortfall of around 1.65 lakh MT.",
    content: "Karnataka is facing a severe urea fertilizer crisis that has significantly impacted farmers across the state, with the Koppal district being particularly affected. Chief Minister Siddaramaiah has formally approached Union Minister J.P. Nadda, highlighting a critical shortfall of approximately 1.65 lakh metric tonnes of urea fertilizer. Many farmers have encountered 'no stock' signs at fertilizer distribution centers and have been forced to purchase urea at inflated prices from the black market. While the Union Ministry claims to have arranged sufficient allocation of around 8.7 lakh metric tonnes, the ground reality shows a significant gap between allocation and actual availability. Local agriculture officials are actively promoting nano-urea as an eco-friendly alternative to address the immediate needs of farmers.",
    category: "state",
    region: "Karnataka",
    source: {
      name: "The Times of India",
      url: "https://timesofindia.indiatimes.com"
    },
    publishDate: new Date("2024-07-13"),
    priority: "high",
    tags: ["Urea Shortage", "Koppal District", "1.65 Lakh MT", "Fertilizer Crisis", "Nano-urea"],
    language: "en"
  },

  {
    title: "Centre Approves 2.5 Lakh MT Mango Procurement in Karnataka",
    summary: "The Centre approved procurement of up to 2.5 lakh MT of mangoes from Karnataka to support farmers under the Market Intervention Scheme, stabilizing prices amid surplus production.",
    content: "The central government has approved a significant procurement initiative for Karnataka's mango farmers under the Market Intervention Scheme. The approval allows for the procurement of up to 2.5 lakh metric tonnes of mangoes from the state, providing crucial support to farmers facing challenges due to surplus production. This intervention scheme aims to stabilize market prices and ensure that farmers receive fair compensation for their produce. The procurement will help prevent distress sales and provide a safety net for mango growers during periods of market volatility. This initiative demonstrates the government's commitment to supporting agricultural communities and maintaining price stability in the fruit market.",
    category: "market",
    region: "Karnataka",
    source: {
      name: "The Economic Times",
      url: "https://economictimes.indiatimes.com"
    },
    publishDate: new Date("2024-07-12"),
    priority: "medium",
    tags: ["Mango Procurement", "Market Intervention Scheme", "2.5 Lakh MT", "Price Stabilization", "Surplus Production"],
    language: "en"
  },

  {
    title: "Bhadra Canal Water Release for Kharif Season",
    summary: "Starting July 27, water from Bhadra reservoir will flow through command canals to water crop fields in Chikkamagaluru and Chitradurga districts—enhancing irrigation for the kharif season.",
    content: "The Bhadra reservoir has announced the release of water through its command canals starting July 27, providing essential irrigation support for the kharif cropping season. This water release will benefit agricultural fields in Chikkamagaluru and Chitradurga districts, ensuring adequate water supply for crop cultivation during the critical growing period. The timely release of water is crucial for the success of kharif crops and will help farmers plan their agricultural activities effectively. This irrigation support is part of the state's comprehensive water management strategy to ensure agricultural productivity and food security.",
    category: "weather",
    region: "Karnataka",
    source: {
      name: "The Times of India",
      url: "https://timesofindia.indiatimes.com"
    },
    publishDate: new Date("2024-07-11"),
    priority: "medium",
    tags: ["Bhadra Canal", "Water Release", "Kharif Season", "Chikkamagaluru", "Chitradurga", "Irrigation"],
    language: "en"
  },

  {
    title: "Bengaluru Tech Park Proposal: 449 Acres at ₹3.5 Crore/Acre",
    summary: "Farmers near Bengaluru's Devanahalli airport proposed selling 449 acres at ₹3.5 crore/acre for a technology park. The government is expected to decide post a July 15 meeting led by CM Siddaramaiah.",
    content: "Farmers in the vicinity of Bengaluru's Devanahalli airport have proposed selling 449 acres of agricultural land at a rate of ₹3.5 crore per acre for the development of a technology park. This significant land transaction proposal, valued at approximately ₹1,571 crore, represents a major development opportunity for the region. The government is expected to make a decision on this proposal following a crucial meeting scheduled for July 15, which will be led by Chief Minister Siddaramaiah. This development could potentially transform the agricultural landscape of the area while providing substantial financial benefits to the land-owning farmers.",
    category: "state",
    region: "Karnataka",
    source: {
      name: "The Economic Times",
      url: "https://economictimes.indiatimes.com"
    },
    publishDate: new Date("2024-07-10"),
    priority: "medium",
    tags: ["Bengaluru", "Tech Park", "Devanahalli", "Land Sale", "₹3.5 Crore/Acre", "449 Acres"],
    language: "en"
  },

  // Tamil Nadu Agriculture News
  {
    title: "Tamil Nadu ₹102 Crore Paddy Package for 29 Districts",
    summary: "A new agriculture package includes subsidies for machine planting and certified seeds, benefiting 29 non-delta districts. Additional ₹58 crore is allocated to delta districts.",
    content: "The Tamil Nadu government has announced a comprehensive ₹102 crore paddy package designed to support farmers across the state. This innovative agriculture package includes subsidies for machine planting technologies and certified seeds, specifically targeting 29 non-delta districts. Additionally, an extra ₹58 crore has been allocated to support delta districts, ensuring comprehensive coverage across all agricultural regions. The package aims to modernize farming practices, improve crop yields, and enhance agricultural productivity through the adoption of advanced technologies and high-quality inputs. This substantial investment reflects the government's commitment to supporting the agricultural sector and improving farmer livelihoods.",
    category: "state",
    region: "Tamil Nadu",
    source: {
      name: "dtnext",
      url: "https://dtnext.in"
    },
    publishDate: new Date("2024-07-09"),
    priority: "high",
    tags: ["₹102 Crore Package", "Paddy", "Machine Planting", "Certified Seeds", "29 Districts", "Delta Districts"],
    language: "en"
  },

  {
    title: "100 Tamil Nadu Farmers for International Exposure Tour",
    summary: "The government will sponsor 100 progressive farmers for international exposure visits (Japan, China, Vietnam) with a ₹2 crore budget.",
    content: "Tamil Nadu has launched an ambitious international exposure program for progressive farmers, allocating ₹2 crore to sponsor 100 selected farmers for educational visits to Japan, China, and Vietnam. This initiative aims to expose local farmers to international best practices in agriculture, modern farming techniques, and innovative agricultural technologies. The exposure tours will enable farmers to learn about advanced farming methods, sustainable agricultural practices, and market-oriented farming approaches from leading agricultural nations. This knowledge transfer program is expected to significantly enhance the skills and capabilities of Tamil Nadu's farming community, leading to improved agricultural productivity and better market integration.",
    category: "state",
    region: "Tamil Nadu",
    source: {
      name: "The New Indian Express",
      url: "https://newindianexpress.com"
    },
    publishDate: new Date("2024-07-08"),
    priority: "medium",
    tags: ["International Exposure", "100 Farmers", "Japan", "China", "Vietnam", "₹2 Crore Budget"],
    language: "en"
  },

  {
    title: "Malaivazh Uzhavar Munnetra Thittam: ₹22.8 Crore for Hill Farmers",
    summary: "The Malaivazh Uzhavar Munnetra Thittam dedicates ₹22.8 crore to support 63,000 hill farmers via minor millet cultivation, integrated farming, micro-irrigation, and Kisan Credit Cards.",
    content: "The Malaivazh Uzhavar Munnetra Thittam scheme has been launched with a substantial allocation of ₹22.8 crore to support 63,000 hill farmers across Tamil Nadu. This comprehensive program focuses on promoting minor millet cultivation, integrated farming systems, micro-irrigation technologies, and providing Kisan Credit Cards to eligible farmers. The scheme specifically targets hill farmers who often face unique challenges due to their geographical location and limited access to resources. By supporting minor millet cultivation, the program promotes climate-resilient crops that are well-suited to hill agriculture. The integrated farming approach and micro-irrigation systems will help optimize resource use and improve agricultural productivity in challenging terrains.",
    category: "state",
    region: "Tamil Nadu",
    source: {
      name: "Sakshi Post",
      url: "https://sakshi.com"
    },
    publishDate: new Date("2024-07-07"),
    priority: "medium",
    tags: ["Malaivazh Uzhavar Munnetra Thittam", "Hill Farmers", "63,000 Farmers", "Minor Millets", "Micro-irrigation", "₹22.8 Crore"],
    language: "en"
  },

  {
    title: "Tamil Nadu Millet Mission: ₹65.3 Crore Investment",
    summary: "The Millet Mission invests ₹65.3 crore in two millet zones across 25 districts. Additionally, 1,000 Farmer Service Centres (₹10–20 lakh per centre; 30% subsidy) will offer seeds, fertiliser, and expert guidance.",
    content: "Tamil Nadu's Millet Mission represents a significant investment of ₹65.3 crore in establishing two dedicated millet zones across 25 districts. This initiative aims to promote millet cultivation and create a sustainable ecosystem for millet farmers. Additionally, the mission includes the establishment of 1,000 Farmer Service Centres, with each centre receiving ₹10-20 lakh in funding and a 30% subsidy component. These service centres will provide comprehensive support to farmers including access to quality seeds, fertilizers, and expert agricultural guidance. The Millet Mission is part of the broader strategy to promote climate-resilient crops and improve nutritional security while supporting farmer livelihoods.",
    category: "state",
    region: "Tamil Nadu",
    source: {
      name: "The Economic Times",
      url: "https://economictimes.indiatimes.com"
    },
    publishDate: new Date("2024-07-06"),
    priority: "medium",
    tags: ["Millet Mission", "₹65.3 Crore", "25 Districts", "Farmer Service Centres", "1000 Centres", "30% Subsidy"],
    language: "en"
  },

  {
    title: "Sugarcane Incentive: ₹349/MT Additional Support",
    summary: "₹349/MT additional incentive to registered sugarcane farmers (~₹3,500/MT total), benefiting ~1.3 lakh farmers; ₹297 crore allocated.",
    content: "Tamil Nadu has announced an additional incentive of ₹349 per metric tonne for registered sugarcane farmers, bringing the total support to approximately ₹3,500 per metric tonne. This enhanced incentive scheme will benefit around 1.3 lakh sugarcane farmers across the state, with a total allocation of ₹297 crore. The additional support aims to improve the profitability of sugarcane cultivation and provide better returns to farmers. This initiative is part of the state's broader strategy to support cash crop cultivation and ensure sustainable income for farmers engaged in sugarcane farming.",
    category: "market",
    region: "Tamil Nadu",
    source: {
      name: "The New Indian Express",
      url: "https://newindianexpress.com"
    },
    publishDate: new Date("2024-07-05"),
    priority: "medium",
    tags: ["Sugarcane Incentive", "₹349/MT", "1.3 Lakh Farmers", "₹297 Crore", "Cash Crop Support"],
    language: "en"
  },

  {
    title: "Traditional Vegetable Promotion: ₹2.4 Crore Scheme",
    summary: "₹2.4 crore earmarked to promote cultivation of traditional vegetable varieties across ~2,500 acres.",
    content: "Tamil Nadu has allocated ₹2.4 crore for a specialized scheme to promote the cultivation of traditional vegetable varieties across approximately 2,500 acres. This initiative aims to preserve and promote indigenous vegetable varieties that are well-adapted to local climatic conditions and have cultural significance. The scheme will support farmers in cultivating these traditional varieties, which often have better nutritional value and are more resilient to local environmental conditions. This program contributes to biodiversity conservation while providing farmers with additional income opportunities through the cultivation of unique and marketable traditional vegetables.",
    category: "state",
    region: "Tamil Nadu",
    source: {
      name: "The New Indian Express",
      url: "https://newindianexpress.com"
    },
    publishDate: new Date("2024-07-04"),
    priority: "medium",
    tags: ["Traditional Vegetables", "₹2.4 Crore", "2,500 Acres", "Biodiversity", "Indigenous Varieties"],
    language: "en"
  },

  {
    title: "Village Outreach Campaigns & Kudimaramathu Scheme",
    summary: "Introduced Village Outreach Campaigns offering technical support via Krishi Vigyan Kendras. Continued Kudimaramathu Scheme to rejuvenate tanks and lakes for irrigation.",
    content: "Tamil Nadu has launched comprehensive Village Outreach Campaigns that provide technical support to farmers through Krishi Vigyan Kendras. These campaigns bring agricultural expertise directly to rural communities, offering guidance on modern farming practices, pest management, and crop optimization. Additionally, the state has continued the Kudimaramathu Scheme, which focuses on rejuvenating traditional tanks and lakes to improve irrigation infrastructure. The scheme has allocated ₹142-269 crore for soil conservation and village-level integrated agriculture development programs. These initiatives work together to enhance agricultural productivity and improve water management in rural areas.",
    category: "state",
    region: "Tamil Nadu",
    source: {
      name: "The News Minute",
      url: "https://thenewsminute.com"
    },
    publishDate: new Date("2024-07-03"),
    priority: "medium",
    tags: ["Village Outreach", "Krishi Vigyan Kendras", "Kudimaramathu", "Tank Rejuvenation", "Soil Conservation", "₹142-269 Crore"],
    language: "en"
  },

  {
    title: "Andhra Pradesh-Karnataka Quantum Computing Race",
    summary: "For Andhra Pradesh, the quantum computer race with Karnataka includes claims related to its application in sectors like agriculture and water management. Andhra plans its 8-qubit system while Karnataka asserts its 25-qubit 'Indus' device is already functional.",
    content: "Andhra Pradesh and Karnataka are engaged in a competitive race to develop quantum computing capabilities, with both states claiming applications in critical sectors including agriculture and water management. Andhra Pradesh is planning to develop an 8-qubit quantum computing system, while Karnataka asserts that its 25-qubit 'Indus' quantum device is already operational. This technological competition has significant implications for agricultural applications, as quantum computing could revolutionize areas such as crop modeling, weather prediction, and water resource management. The development of quantum computing capabilities in these states could lead to breakthroughs in precision agriculture and sustainable farming practices.",
    category: "technology",
    region: "Andhra Pradesh",
    source: {
      name: "The Times of India",
      url: "https://timesofindia.indiatimes.com"
    },
    publishDate: new Date("2024-07-02"),
    priority: "medium",
    tags: ["Quantum Computing", "8-qubit System", "25-qubit Indus", "Agriculture Applications", "Water Management"],
    language: "en"
  },

  {
    title: "Dragon Fruit Farming Expansion in Kerala",
    summary: "In Kerala, dragon fruit farming is expanding through the MIDH scheme—with Karnataka and Tamil Nadu also participating. A new Centre of Excellence at IIHR Bengaluru aims to reduce import dependence and promote domestic production.",
    content: "Kerala is experiencing significant expansion in dragon fruit farming through the Mission for Integrated Development of Horticulture (MIDH) scheme, with neighboring states Karnataka and Tamil Nadu also participating in this initiative. The program aims to reduce India's dependence on imported dragon fruits and promote domestic production. A new Centre of Excellence has been established at the Indian Institute of Horticultural Research (IIHR) in Bengaluru to support this expansion. The center will provide research support, training, and technical guidance to farmers interested in dragon fruit cultivation. This initiative represents a strategic move to diversify agricultural production and create new income opportunities for farmers while reducing import costs.",
    category: "state",
    region: "Kerala",
    source: {
      name: "Wikipedia",
      url: "https://en.wikipedia.org"
    },
    publishDate: new Date("2024-07-01"),
    priority: "medium",
    tags: ["Dragon Fruit", "MIDH Scheme", "IIHR Bengaluru", "Import Reduction", "Horticulture Expansion"],
    language: "en"
  }
]

// POST - Seed agricultural news data
export async function POST(request) {
  try {
    await dbConnect()
    
    // Check if news already exists to avoid duplicates
    const existingCount = await News.countDocuments()
    
    if (existingCount > 0) {
      return NextResponse.json({
        success: false,
        message: 'News data already exists in database. Use DELETE method to clear before seeding.',
        existingCount
      }, { status: 400 })
    }

    // Insert new agricultural news
    const insertedNews = await News.insertMany(agriculturalNews)
    
    // Get statistics
    const categoryStats = await News.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ])
    
    const regionStats = await News.aggregate([
      { $group: { _id: '$region', count: { $sum: 1 } } }
    ])

    return NextResponse.json({
      success: true,
      message: 'Agricultural news seeded successfully',
      insertedCount: insertedNews.length,
      statistics: {
        byCategory: categoryStats,
        byRegion: regionStats
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Seed news error:', error)
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message)
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to seed news data', details: error.message },
      { status: 500 }
    )
  }
}

// DELETE - Clear all news data
export async function DELETE(request) {
  try {
    await dbConnect()
    
    const result = await News.deleteMany({})
    
    return NextResponse.json({
      success: true,
      message: 'All news data cleared successfully',
      deletedCount: result.deletedCount
    })

  } catch (error) {
    console.error('Clear news error:', error)
    return NextResponse.json(
      { error: 'Failed to clear news data', details: error.message },
      { status: 500 }
    )
  }
} 