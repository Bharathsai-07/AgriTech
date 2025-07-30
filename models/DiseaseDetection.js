import mongoose from "mongoose";

const DiseaseDetectionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    imagePath: {
      type: String,
      required: [true, "Image path is required"],
    },
    cropType: {
      type: String,
      required: [true, "Crop type is required"],
    },
    detectedDisease: {
      type: String,
      required: [true, "Detected disease is required"],
    },
    confidence: {
      type: Number,
      required: [true, "Confidence score is required"],
      min: 0,
      max: 100,
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high"],
      required: [true, "Severity level is required"],
    },
    treatment: [
      {
        type: String,
        required: true,
      },
    ],
    prevention: [
      {
        type: String,
        required: true,
      },
    ],
    location: {
      latitude: Number,
      longitude: Number,
      address: String,
    },
    weatherConditions: {
      temperature: Number,
      humidity: Number,
      rainfall: Number,
    },
    isResolved: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
DiseaseDetectionSchema.index({ userId: 1, createdAt: -1 });
DiseaseDetectionSchema.index({ detectedDisease: 1 });
DiseaseDetectionSchema.index({ cropType: 1 });

export default mongoose.models.DiseaseDetection ||
  mongoose.model("DiseaseDetection", DiseaseDetectionSchema);
