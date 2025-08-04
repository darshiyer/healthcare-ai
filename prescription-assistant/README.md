# AI Health Assistant - Prescription Parser

A full-stack AI-powered health assistant that extracts medicine information from handwritten prescriptions and creates structured dosage schedules.

## Features

- 📸 **Image Upload**: Drag & drop prescription images
- 🔍 **OCR Processing**: Extract text using TrOCR
- 💊 **Drug Information**: Fetch details from OpenFDA API
- 🤖 **AI Parsing**: Convert dosage instructions to structured schedules using GPT-3.5
- 📅 **Calendar Integration**: Sync schedules to Google Calendar
- 🎨 **Modern UI**: Clean React + Tailwind interface

## Tech Stack

### Frontend
- React 18
- Tailwind CSS
- Axios for API calls
- React Router

### Backend
- FastAPI
- TrOCR for OCR processing
- OpenAI GPT-3.5 for text parsing
- OpenFDA API for drug information
- Google Calendar API

## Setup Instructions

### Backend Setup
1. Navigate to backend directory
2. Install dependencies: `pip install -r requirements.txt`
3. Create `.env` file with API keys
4. Run: `uvicorn main:app --reload`

### Frontend Setup
1. Navigate to frontend directory
2. Install dependencies: `npm install`
3. Run: `npm start`

## API Endpoints

- `POST /upload-prescription` - Upload and process prescription image
- `POST /parse-text` - Parse extracted text to structured format
- `GET /drug-info` - Fetch drug information from OpenFDA
- `POST /sync-calendar` - Sync schedule to Google Calendar

## Environment Variables

Create a `.env` file in the backend directory:

```
OPENAI_API_KEY=your_openai_key
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
``` 