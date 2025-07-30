// Shopping links for disease treatments and prevention products

export const treatmentProducts = {
  // Fungicides
  "copper_fungicide": {
    name: "Copper-based Fungicide",
    description: "Broad spectrum fungicide for bacterial and fungal diseases",
    price: "₹299",
    image: "/images/products/copper-fungicide.jpg",
    links: [
      {
        store: "Amazon",
        url: "https://amazon.in/copper-fungicide",
        price: "₹299"
      },
      {
        store: "Flipkart", 
        url: "https://flipkart.com/copper-fungicide",
        price: "₹285"
      },
      {
        store: "BigHaat",
        url: "https://bighaat.com/copper-fungicide",
        price: "₹275"
      }
    ],
    rating: 4.3,
    reviews: 1250
  },
  
  "systemic_fungicide": {
    name: "Systemic Fungicide (Propiconazole)",
    description: "Systemic fungicide for rust, blight and leaf spot diseases",
    price: "₹450",
    image: "/images/products/systemic-fungicide.jpg",
    links: [
      {
        store: "Amazon",
        url: "https://amazon.in/propiconazole-fungicide",
        price: "₹450"
      },
      {
        store: "AgroStar",
        url: "https://agrostar.in/propiconazole",
        price: "₹425"
      },
      {
        store: "KisanKraft",
        url: "https://kisankraft.com/fungicide",
        price: "₹440"
      }
    ],
    rating: 4.5,
    reviews: 890
  },

  // Bactericides
  "copper_bactericide": {
    name: "Copper Oxychloride Bactericide",
    description: "Effective against bacterial spot and blight diseases",
    price: "₹320",
    image: "/images/products/bactericide.jpg",
    links: [
      {
        store: "Amazon",
        url: "https://amazon.in/copper-oxychloride",
        price: "₹320"
      },
      {
        store: "BigHaat",
        url: "https://bighaat.com/bactericide",
        price: "₹310"
      }
    ],
    rating: 4.2,
    reviews: 650
  },

  // Organic treatments
  "neem_oil": {
    name: "Organic Neem Oil",
    description: "Natural fungicide and insecticide for organic farming",
    price: "₹180",
    image: "/images/products/neem-oil.jpg",
    links: [
      {
        store: "Amazon",
        url: "https://amazon.in/neem-oil-organic",
        price: "₹180"
      },
      {
        store: "Organic India",
        url: "https://organicindia.com/neem-oil",
        price: "₹175"
      }
    ],
    rating: 4.4,
    reviews: 2100
  },

  // Equipment
  "spray_pump": {
    name: "Manual Spray Pump",
    description: "16L capacity manual sprayer for pesticide application",
    price: "₹1,250",
    image: "/images/products/spray-pump.jpg",
    links: [
      {
        store: "Amazon",
        url: "https://amazon.in/manual-spray-pump",
        price: "₹1,250"
      },
      {
        store: "Flipkart",
        url: "https://flipkart.com/spray-pump",
        price: "₹1,199"
      }
    ],
    rating: 4.1,
    reviews: 450
  },

  // Fertilizers
  "balanced_fertilizer": {
    name: "NPK Balanced Fertilizer",
    description: "19:19:19 NPK fertilizer for healthy plant growth",
    price: "₹850",
    image: "/images/products/npk-fertilizer.jpg",
    links: [
      {
        store: "Amazon",
        url: "https://amazon.in/npk-fertilizer",
        price: "₹850"
      },
      {
        store: "BigHaat",
        url: "https://bighaat.com/npk-fertilizer",
        price: "₹825"
      }
    ],
    rating: 4.3,
    reviews: 1800
  }
}

// Map diseases to recommended products
export const diseaseProductMapping = {
  "Apple Scab": ["copper_fungicide", "systemic_fungicide", "spray_pump"],
  "Apple Black Rot": ["systemic_fungicide", "copper_fungicide", "spray_pump"],
  "Apple Cedar Rust": ["systemic_fungicide", "spray_pump"],
  "Tomato Bacterial Spot": ["copper_bactericide", "spray_pump", "neem_oil"],
  "Tomato Early Blight": ["copper_fungicide", "systemic_fungicide", "spray_pump"],
  "Tomato Late Blight": ["systemic_fungicide", "copper_fungicide", "spray_pump"],
  "Corn Common Rust": ["systemic_fungicide", "spray_pump"],
  "Corn Cercospora Leaf Spot": ["systemic_fungicide", "spray_pump"],
  "Potato Late Blight": ["systemic_fungicide", "copper_fungicide", "spray_pump"],
  "Grape Black Rot": ["systemic_fungicide", "spray_pump"],
  "Wheat Leaf Rust": ["systemic_fungicide", "spray_pump"],
  "Corn Northern Leaf Blight": ["systemic_fungicide", "spray_pump"]
}

// Get recommended products for a disease
export function getRecommendedProducts(diseaseName) {
  const productIds = diseaseProductMapping[diseaseName] || ["neem_oil", "balanced_fertilizer", "spray_pump"]
  return productIds.map(id => ({
    id,
    ...treatmentProducts[id]
  })).filter(product => product.name) // Filter out undefined products
}

// Get all products
export function getAllProducts() {
  return Object.keys(treatmentProducts).map(id => ({
    id,
    ...treatmentProducts[id]
  }))
}

// Search products
export function searchProducts(query) {
  const allProducts = getAllProducts()
  const searchTerm = query.toLowerCase()
  
  return allProducts.filter(product => 
    product.name.toLowerCase().includes(searchTerm) ||
    product.description.toLowerCase().includes(searchTerm)
  )
}