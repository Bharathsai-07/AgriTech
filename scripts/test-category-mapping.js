// Test category ID generation
const categories = [
  "Modern Farming Techniques",
  "Traditional & Sustainable Techniques", 
  "Water & Irrigation Methods",
  "Soil & Fertility Management",
  "Post-Harvest & Storage",
  "Agri-Tech Innovations"
]

console.log('Category ID mapping:')
categories.forEach(cat => {
  const id = cat.toLowerCase()
    .replace(/\s+&\s+/g, '-') // Replace " & " with "-"
    .replace(/\s+/g, '-') // Replace spaces with "-"
    .replace(/[^a-z0-9-]/g, '') // Remove special characters except hyphens
  
  console.log(`"${cat}" -> "${id}"`)
})