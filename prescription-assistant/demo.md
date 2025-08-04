# AI Health Assistant - Demo Guide

## 🎯 Quick Start

1. **Setup**: Run `./setup.sh` to install dependencies
2. **Configure**: Add API keys to `backend/.env`
3. **Start**: Run `./start.sh` to launch both servers
4. **Access**: Open http://localhost:3000

## 📋 API Keys Required

### OpenAI API Key
- Get from: https://platform.openai.com/api-keys
- Used for: Parsing dosage instructions with GPT-3.5

### Google Calendar API
- Get from: https://console.cloud.google.com/
- Enable: Google Calendar API
- Create: OAuth 2.0 credentials
- Used for: Syncing medication schedules

## 🧪 Testing Without API Keys

The application includes fallback mechanisms for testing:

### OCR Processing
- Works with any prescription image
- Uses TrOCR model (offline processing)

### Text Parsing
- Fallback regex patterns for common medicines
- Default schedule: 08:00 AM, 08:00 PM for 7 days

### Drug Information
- Mock data when OpenFDA API is unavailable
- Shows generic information for medicine names

### Calendar Sync
- Mock mode creates sample events
- Shows success message without actual sync

## 📸 Sample Prescription Images

Create test images with these common formats:

### Sample 1: Simple Prescription
```
Rx: Paracetamol 500mg
Take 1 tablet twice daily
Duration: 5 days
```

### Sample 2: Multiple Medicines
```
Rx: 
1. Amoxicillin 500mg - Take 1 capsule 3 times daily for 7 days
2. Ibuprofen 400mg - Take 1 tablet every 8 hours for 3 days
```

### Sample 3: Complex Dosage
```
Rx: Metformin 500mg
Take 1 tablet with breakfast and dinner
Continue for 30 days
```

## 🔍 Testing Workflow

1. **Upload Image**: Use any prescription image (handwritten or typed)
2. **OCR Processing**: Watch the loading spinner during text extraction
3. **Text Review**: Check the extracted text for accuracy
4. **Medicine Parsing**: Verify medicine names and dosage instructions
5. **Schedule Display**: Review the structured schedule format
6. **Drug Info**: Click "Show Drug Info" to see FDA data
7. **Calendar Sync**: Test the calendar integration (mock mode)

## 🐛 Troubleshooting

### Backend Issues
```bash
# Check if backend is running
curl http://localhost:8000/health

# View logs
tail -f backend/app.log

# Restart backend
cd backend
source venv/bin/activate
python -m uvicorn main:app --reload
```

### Frontend Issues
```bash
# Check if frontend is running
curl http://localhost:3000

# Clear cache and restart
cd frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

### Common Errors
- **OCR Model Loading**: First run may take 2-3 minutes to download TrOCR model
- **API Timeout**: Increase timeout in `frontend/src/api/backend.js`
- **CORS Issues**: Check that backend CORS settings match frontend URL

## 📊 Performance Metrics

### Expected Response Times
- Image Upload: 2-5 seconds
- OCR Processing: 10-30 seconds (first time: 2-3 minutes)
- Text Parsing: 2-5 seconds
- Drug Info Fetch: 3-8 seconds
- Calendar Sync: 2-5 seconds

### Resource Usage
- Backend: ~500MB RAM (with TrOCR model)
- Frontend: ~50MB RAM
- Disk: ~2GB (model downloads)

## 🎨 UI Features to Test

### Upload Interface
- Drag & drop functionality
- File type validation
- Image preview
- Loading states

### Results Display
- Medicine cards with gradient headers
- Expandable drug information
- Schedule visualization
- Progress indicators

### Interactive Elements
- Calendar sync buttons
- Drug info toggles
- Navigation between pages
- Toast notifications

## 🔒 Security Notes

- Images are processed in memory, not stored
- API keys are stored in environment variables
- No personal data is logged or persisted
- CORS is configured for localhost only

## 📱 Mobile Testing

The application is responsive and works on:
- iOS Safari
- Android Chrome
- Mobile camera uploads
- Touch interactions

## 🚀 Production Deployment

For production deployment:
1. Set up proper SSL certificates
2. Configure production database
3. Set up Google OAuth properly
4. Add rate limiting
5. Implement proper error handling
6. Add monitoring and logging 