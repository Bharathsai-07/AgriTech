import mongoose from 'mongoose'

const ActivitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Activity name is required'],
    maxlength: [100, 'Activity name cannot exceed 100 characters'],
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  dueDate: {
    type: Date,
    required: [true, 'Due date is required'],
  },
  isCompleted: {
    type: Boolean,
    default: false,
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  completedAt: {
    type: Date,
  },
  stage: {
    type: String,
    enum: ['landPreparation', 'sowing', 'irrigation', 'pestControl', 'fertilizing', 'flowering', 'harvesting', 'postHarvest'],
    required: true,
  },
  icon: {
    type: String,
    default: '🌱',
  },
  alertEnabled: {
    type: Boolean,
    default: true,
  },
  status: {
    type: String,
    enum: ['completed', 'urgent', 'upcoming', 'overdue'],
    default: 'upcoming',
  },
  tips: [{
    type: String,
    maxlength: [200, 'Tip cannot exceed 200 characters'],
  }],
})

const CropCalendarSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  // User Input (Personalized Calendar)
  region: {
    state: {
      type: String,
      required: [true, 'State is required'],
    },
    district: {
      type: String,
      required: [true, 'District is required'],
    },
    autoDetected: {
      type: Boolean,
      default: false,
    },
  },
  soilType: {
    type: String,
    enum: ['Alluvial', 'Black', 'Red', 'Laterite', 'Desert', 'Mountain', 'Saline'],
    required: [true, 'Soil type is required'],
  },
  cropType: {
    type: String,
    enum: ['Rice', 'Wheat', 'Cotton', 'Sugarcane', 'Maize', 'Pulses', 'Oilseeds', 'Fruits', 'Vegetables', 'Spices'],
    required: [true, 'Crop type is required'],
  },
  cropName: {
    type: String,
    required: [true, 'Crop name is required'],
    maxlength: [50, 'Crop name cannot exceed 50 characters'],
  },
  variety: {
    type: String,
    maxlength: [50, 'Variety cannot exceed 50 characters'],
  },
  season: {
    type: String,
    enum: ['Kharif', 'Rabi', 'Zaid'],
    required: [true, 'Season is required'],
  },
  plantingDate: {
    type: Date,
    required: [true, 'Planting date is required'],
  },
  expectedHarvestDate: {
    type: Date,
    required: [true, 'Expected harvest date is required'],
  },
  fieldSize: {
    area: {
      type: Number,
      required: [true, 'Field area is required'],
      min: [0.1, 'Field area must be at least 0.1 acres'],
    },
    unit: {
      type: String,
      enum: ['acres', 'hectares', 'bigha', 'katha'],
      default: 'acres',
    },
  },
  fieldLocation: {
    latitude: Number,
    longitude: Number,
    address: String,
  },
  languagePreference: {
    type: String,
    enum: ['en', 'hi', 'te', 'ta', 'bn', 'mr', 'pa'],
    default: 'en',
  },
  activities: [ActivitySchema],
  currentStage: {
    type: String,
    enum: ['preparation', 'sowing', 'germination', 'vegetative', 'flowering', 'fruiting', 'maturity', 'harvest'],
    default: 'preparation',
  },
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters'],
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  actualHarvestDate: {
    type: Date,
  },
  yield: {
    quantity: Number,
    unit: {
      type: String,
      enum: ['kg', 'quintal', 'ton'],
      default: 'kg',
    },
  },
}, {
  timestamps: true,
})

// Index for efficient queries
CropCalendarSchema.index({ userId: 1, season: 1, isActive: 1 })
CropCalendarSchema.index({ userId: 1, plantingDate: -1 })
CropCalendarSchema.index({ 'activities.dueDate': 1, 'activities.isCompleted': 1 })

// Clear any existing model to force refresh
if (mongoose.models.CropCalendar) {
  delete mongoose.models.CropCalendar
}

export default mongoose.model('CropCalendar', CropCalendarSchema)