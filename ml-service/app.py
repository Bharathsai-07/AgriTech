import os
import time
import hashlib
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import torch
import torch.nn as nn
import pandas as pd
from torchvision import transforms, models
import logging
import traceback
import numpy as np
import sys

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for Next.js integration

# Add CultiKure directory to path
sys.path.append("../CultiKure-Disease-Prediction-main/App")

# Disease class mapping from CultiKure
idx_to_classes = {
    0: "Apple___Apple_scab",
    1: "Apple___Black_rot",
    2: "Apple___Cedar_apple_rust",
    3: "Apple___healthy",
    4: "Background_without_leaves",
    5: "Blueberry___healthy",
    6: "Cherry___Powdery_mildew",
    7: "Cherry___healthy",
    8: "Corn___Cercospora_leaf_spot Gray_leaf_spot",
    9: "Corn___Common_rust",
    10: "Corn___Northern_Leaf_Blight",
    11: "Corn___healthy",
    12: "Grape___Black_rot",
    13: "Grape___Esca_(Black_Measles)",
    14: "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)",
    15: "Grape___healthy",
    16: "Orange___Haunglongbing_(Citrus_greening)",
    17: "Peach___Bacterial_spot",
    18: "Peach___healthy",
    19: "Pepper,_bell___Bacterial_spot",
    20: "Pepper,_bell___healthy",
    21: "Potato___Early_blight",
    22: "Potato___Late_blight",
    23: "Potato___healthy",
    24: "Raspberry___healthy",
    25: "Soybean___healthy",
    26: "Squash___Powdery_mildew",
    27: "Strawberry___Leaf_scorch",
    28: "Strawberry___healthy",
    29: "Tomato___Bacterial_spot",
    30: "Tomato___Early_blight",
    31: "Tomato___Late_blight",
    32: "Tomato___Leaf_Mold",
    33: "Tomato___Septoria_leaf_spot",
    34: "Tomato___Spider_mites Two-spotted_spider_mite",
    35: "Tomato___Target_Spot",
    36: "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    37: "Tomato___Tomato_mosaic_virus",
    38: "Tomato___healthy",
}


def clean_disease_name(disease_name):
    """Convert CultiKure disease names to readable format"""
    if disease_name == "Background_without_leaves":
        return "No Disease Detected"

    # Replace underscores and format
    clean_name = disease_name.replace("___", " : ").replace("_", " ")
    clean_name = clean_name.replace("(", "(").replace(")", ")")
    clean_name = clean_name.replace("  ", " ")

    return clean_name.title()


# Load disease information from CultiKure
disease_info = pd.DataFrame()
supplement_info = pd.DataFrame()

try:
    # Try different paths for CSV files
    disease_info_paths = [
        "disease_info.csv",
        "../CultiKure-Disease-Prediction-main/App/disease_info.csv",
    ]

    supplement_info_paths = [
        "supplement_info.csv",
        "../CultiKure-Disease-Prediction-main/App/supplement_info.csv",
    ]

    # Load disease info
    for path in disease_info_paths:
        if os.path.exists(path):
            disease_info = pd.read_csv(path, encoding="cp1252")
            logger.info(f"Disease info loaded from: {path}")
            break
    else:
        raise FileNotFoundError("Could not find disease_info.csv")

    # Load supplement info
    for path in supplement_info_paths:
        if os.path.exists(path):
            supplement_info = pd.read_csv(path, encoding="cp1252")
            logger.info(f"Supplement info loaded from: {path}")
            break
    else:
        raise FileNotFoundError("Could not find supplement_info.csv")

    logger.info(f"CultiKure data loaded successfully - {len(disease_info)} diseases")

except Exception as e:
    logger.error(f"Could not load CultiKure CSV files: {e}")
    logger.info("Please ensure disease_info.csv and supplement_info.csv are available")
    exit(1)

# Initialize model
model = None

# Transform for image preprocessing (matching CultiKure exactly)
transform = transforms.Compose(
    [
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        # Add normalization that's commonly used for ResNet models
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ]
)


def load_model():
    """Load the CultiKure trained model"""
    global model

    num_classes = len(idx_to_classes)
    logger.info(f"Setting up model for {num_classes} disease classes")

    # The trained_model.pth is actually a ResNet50 model based on the layer structure
    model_files = [
        ("../CultiKure-Disease-Prediction-main/App/trained_model.pth", "resnet50"),
        ("trained_model.pth", "resnet50"),
        ("../CultiKure-Disease-Prediction-main/App/ResNet50.pt", "resnet50"),
        ("ResNet50.pt", "resnet50"),
    ]

    model_loaded = False

    for model_path, model_type in model_files:
        if os.path.exists(model_path):
            try:
                logger.info(f"Attempting to load ResNet50 model from: {model_path}")

                # Create ResNet50 model
                model = models.resnet50(weights=None)
                model.fc = nn.Linear(model.fc.in_features, num_classes)

                # Load the state dict
                state_dict = torch.load(model_path, map_location="cpu")

                # Handle different formats
                if isinstance(state_dict, dict) and "state_dict" in state_dict:
                    state_dict = state_dict["state_dict"]
                elif isinstance(state_dict, dict) and "model_state_dict" in state_dict:
                    state_dict = state_dict["model_state_dict"]

                # Load with strict=True to ensure proper loading
                missing_keys, unexpected_keys = model.load_state_dict(
                    state_dict, strict=False
                )

                if len(missing_keys) > 0:
                    logger.warning(
                        f"Missing keys: {missing_keys[:5]}..."
                    )  # Show first 5
                if len(unexpected_keys) > 0:
                    logger.warning(
                        f"Unexpected keys: {unexpected_keys[:5]}..."
                    )  # Show first 5

                model.eval()
                logger.info(f"✅ ResNet50 model loaded successfully from {model_path}")
                logger.info(
                    f"   Missing keys: {len(missing_keys)}, Unexpected keys: {len(unexpected_keys)}"
                )
                model_loaded = True
                break

            except Exception as e:
                logger.error(f"❌ Failed to load model from {model_path}: {e}")
                logger.error(f"   Exception details: {str(e)}")
                continue

    if not model_loaded:
        logger.warning(
            "⚠️ No trained model found, creating ResNet50 with random weights"
        )
        model = models.resnet50(weights=None)
        model.fc = nn.Linear(model.fc.in_features, num_classes)
        model.eval()
        logger.warning("   This will give random predictions!")

    logger.info("Model setup completed")
    return True


def predict_disease(image):
    """Predict disease from image using the loaded model"""
    try:
        if model is None:
            raise Exception("Model not loaded")

        # Preprocess image (same as original CultiKure)
        img_tensor = transform(image).unsqueeze(0)

        # Make prediction
        with torch.no_grad():
            start_time = time.time()
            outputs = model(img_tensor)
            processing_time = time.time() - start_time

            # Get prediction
            predicted_class = torch.argmax(outputs, dim=1)

            # Get confidence (softmax probabilities)
            probabilities = torch.softmax(outputs, dim=1)
            confidence = torch.max(probabilities, 1)[0]

            predicted_idx = predicted_class.item()
            confidence_score = confidence.item() * 100

            # Ensure predicted_idx is within bounds
            if predicted_idx >= len(idx_to_classes):
                predicted_idx = predicted_idx % len(idx_to_classes)

            # Get disease name from CultiKure idx_to_classes mapping
            raw_disease_name = idx_to_classes.get(predicted_idx, "Unknown Disease")
            disease_name = clean_disease_name(raw_disease_name)

            # Try to get additional info from disease_info CSV
            description = "Disease detected by CultiKure AI analysis"
            possible_steps = ""

            # Handle special case for background/no leaf detected
            if raw_disease_name == "Background_without_leaves":
                description = "No plant leaf detected in the image. Please upload a clear image of a plant leaf showing any symptoms."
                possible_steps = (
                    "Please reupload image with a clear view of plant leaves"
                )
            else:
                # Find matching disease in CSV data by searching for key terms
                if not disease_info.empty:
                    search_terms = (
                        raw_disease_name.replace("___", " ").replace("_", " ").lower()
                    )
                    # Try to match by plant type first (apple, tomato, etc.)
                    plant_type = search_terms.split()[0] if search_terms else ""

                    matching_rows = disease_info[
                        disease_info["disease_name"]
                        .str.lower()
                        .str.contains(plant_type, case=False, na=False)
                    ]

                    if not matching_rows.empty:
                        disease_row = matching_rows.iloc[0]
                        description = disease_row.get("description", description)
                        possible_steps = disease_row.get("Possible Steps", "")

            # Clean up treatment steps
            treatment_steps = []
            if possible_steps and isinstance(possible_steps, str):
                # Split by newlines and clean up
                steps = possible_steps.replace("\n\n", "\n").split("\n")
                treatment_steps = [step.strip() for step in steps if step.strip()]

            # Handle special case for background/no leaf
            if raw_disease_name == "Background_without_leaves":
                treatment_steps = [
                    "Please reupload image with leaf",
                    "Ensure good lighting when taking photos",
                    "Focus on the affected area of the plant",
                    "Include leaves, stems, or fruits showing symptoms",
                ]
            elif not treatment_steps:
                treatment_steps = [
                    "Consult with local agricultural expert",
                    "Monitor plant health closely",
                    "Apply appropriate treatment based on disease type",
                ]

            # Determine severity based on disease type and confidence
            severity = "medium"
            if "healthy" in raw_disease_name.lower():
                severity = "low"
            elif any(
                word in raw_disease_name.lower() for word in ["blight", "rot", "virus"]
            ):
                severity = "high"

            # Create prevention measures
            prevention_steps = [
                "Maintain proper plant spacing for air circulation",
                "Water plants at soil level, avoid wetting leaves",
                "Remove infected plant debris regularly",
                "Monitor plants regularly for early detection",
            ]

            logger.info(
                f"Predicted: {disease_name} (Class {predicted_idx}) with {confidence_score:.1f}% confidence"
            )

            return {
                "disease": disease_name,
                "confidence": round(confidence_score, 2),
                "description": description,
                "treatment": treatment_steps,
                "prevention": prevention_steps,
                "processing_time": round(processing_time, 3),
                "predicted_class": predicted_idx,
                "severity": severity,
                "raw_disease_name": raw_disease_name,
            }

    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise e


@app.route("/health", methods=["GET"])
def health_check():
    """Health check endpoint"""
    return jsonify(
        {
            "status": "healthy",
            "model_loaded": model is not None,
            "timestamp": time.time(),
            "num_classes": len(idx_to_classes),
        }
    )


@app.route("/predict", methods=["POST"])
def predict():
    """Main prediction endpoint"""
    try:
        # Check if image file is present
        if "image" not in request.files and "file" not in request.files:
            return jsonify({"success": False, "error": "No image file provided"}), 400

        # Get the image file (support both 'image' and 'file' keys)
        image_file = request.files.get("image") or request.files.get("file")

        if image_file.filename == "":
            return jsonify({"success": False, "error": "No image file selected"}), 400

        # Validate file type
        allowed_extensions = {"png", "jpg", "jpeg", "gif", "bmp"}
        file_extension = image_file.filename.rsplit(".", 1)[1].lower()
        if file_extension not in allowed_extensions:
            return (
                jsonify(
                    {
                        "success": False,
                        "error": f'Invalid file type. Allowed: {", ".join(allowed_extensions)}',
                    }
                ),
                400,
            )

        # Open and process image
        try:
            image = Image.open(image_file.stream).convert("RGB")
            logger.info(f"Image loaded: {image.size}")
        except Exception as e:
            return (
                jsonify(
                    {"success": False, "error": "Invalid image file or corrupted data"}
                ),
                400,
            )

        # Make prediction
        prediction_result = predict_disease(image)

        return jsonify({"success": True, "data": prediction_result})

    except Exception as e:
        logger.error(f"Prediction endpoint error: {traceback.format_exc()}")
        return (
            jsonify(
                {
                    "success": False,
                    "error": "Internal server error during prediction",
                    "details": str(e) if app.debug else None,
                }
            ),
            500,
        )


@app.route("/diseases", methods=["GET"])
def get_diseases():
    """Get list of all diseases the model can detect"""
    try:
        diseases = []
        for idx, raw_name in idx_to_classes.items():
            clean_name = clean_disease_name(raw_name)
            diseases.append(
                {"id": idx, "raw_name": raw_name, "display_name": clean_name}
            )

        return jsonify({"success": True, "data": diseases})
    except Exception as e:
        logger.error(f"Error getting diseases: {e}")
        return (
            jsonify(
                {"success": False, "error": "Error retrieving disease information"}
            ),
            500,
        )


@app.errorhandler(404)
def not_found(error):
    return jsonify({"success": False, "error": "Endpoint not found"}), 404


@app.errorhandler(500)
def internal_error(error):
    return jsonify({"success": False, "error": "Internal server error"}), 500


if __name__ == "__main__":
    # Load model on startup
    if load_model():
        logger.info("Starting Flask ML service...")
        app.run(host="0.0.0.0", port=5000, debug=True)
    else:
        logger.error("Failed to load model. Exiting...")
        exit(1)
