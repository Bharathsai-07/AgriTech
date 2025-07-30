# CultiKure ML Service

This is the Flask-based machine learning service that provides disease detection capabilities for the AgriAI platform.

## Prerequisites

- Python 3.8 or higher
- CultiKure-Disease-Prediction-main repository in the parent directory
- Required model files (trained_model.pth or ResNet50.pt)

## Quick Setup

1. **Run the setup script:**
   ```bash
   python setup.py
   ```

2. **Start the ML service:**
   ```bash
   python app.py
   ```

3. **Test the service:**
   ```bash
   python test_service.py
   ```

## Manual Setup

If you prefer to set up manually:

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Verify CultiKure repo structure:**
   ```
   ../CultiKure-Disease-Prediction-main/
   ├── App/
   │   ├── disease_info.csv
   │   ├── supplement_info.csv
   │   ├── trained_model.pth (or ResNet50.pt)
   │   └── ...
   ```

3. **Start the service:**
   ```bash
   python app.py
   ```

## API Endpoints

### Health Check
- **URL:** `GET /health`
- **Response:**
  ```json
  {
    "status": "healthy",
    "model_loaded": true,
    "timestamp": 1234567890
  }
  ```

### Disease Prediction
- **URL:** `POST /predict`
- **Content-Type:** `multipart/form-data`
- **Body:** Image file with key `image` or `file`
- **Response:**
  ```json
  {
    "success": true,
    "data": {
      "disease": "Apple Scab",
      "confidence": 87.5,
      "description": "Disease description...",
      "treatment": ["Treatment step 1", "Treatment step 2"],
      "processing_time": 0.123,
      "predicted_class": 0
    }
  }
  ```

### List Diseases
- **URL:** `GET /diseases`
- **Response:**
  ```json
  {
    "success": true,
    "data": [
      {
        "disease_name": "Apple Scab",
        "description": "Disease description..."
      }
    ]
  }
  ```

## Configuration

The service runs on `http://localhost:5000` by default. You can modify the host and port in `app.py`:

```python
app.run(host='0.0.0.0', port=5000, debug=True)
```

## Troubleshooting

### Model Loading Issues
- Ensure model files exist in the CultiKure repo
- Check file permissions
- Verify PyTorch installation

### CORS Issues
- The service includes CORS headers for Next.js integration
- Modify CORS settings in `app.py` if needed

### Memory Issues
- The model loads into memory on startup
- Ensure sufficient RAM (recommended: 4GB+)

## Integration with Next.js

The ML service is designed to work with the Next.js API proxy. The Next.js app will:

1. Receive image uploads from users
2. Forward images to this ML service
3. Process and enrich the ML results
4. Store results in MongoDB
5. Return formatted results to the frontend

## Development

### Adding New Features
- Modify `app.py` for new endpoints
- Update model architecture in the `DiseaseDetectionModel` class
- Add tests in `test_service.py`

### Logging
- Logs are written to console by default
- Modify logging configuration in `app.py`
- Consider adding file logging for production

## Production Deployment

For production deployment:

1. Use a production WSGI server like Gunicorn:
   ```bash
   gunicorn -w 4 -b 0.0.0.0:5000 app:app
   ```

2. Set up proper logging and monitoring
3. Configure environment variables
4. Use Docker for containerization
5. Set up load balancing for multiple instances