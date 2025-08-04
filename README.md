# AI Health Assistant - Prescription Parser

A full-stack AI-powered health assistant that extracts medicine information from handwritten prescriptions and creates structured dosage schedules.

## 🚀 Features

- 📸 **Image Upload**: Drag & drop prescription images
- 🔍 **OCR Processing**: Extract text using TrOCR
- 💊 **Drug Information**: Fetch details from OpenFDA API
- 🤖 **AI Parsing**: Convert dosage instructions to structured schedules using GPT-3.5
- 📅 **Calendar Integration**: Sync schedules to Google Calendar
- 🎨 **Modern UI**: Clean React + Tailwind interface

## 🛠️ Tech Stack

### Frontend
- React 18
- Tailwind CSS
- Axios for API calls
- React Router
- React Dropzone for file uploads
- Lucide React for icons
- React Hot Toast for notifications

### Backend
- FastAPI
- TrOCR for OCR processing
- OpenAI GPT-3.5 for text parsing
- OpenFDA API for drug information
- Google Calendar API
- Pydantic for data validation

## 📋 Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn
- OpenAI API key
- Google Calendar API credentials (optional)

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/darshiyer/healthcare-ai.git
cd healthcare-ai
```

### 2. Backend Setup
```bash
cd prescription-assistant/backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Environment Configuration
Create a `.env` file in the backend directory:
```env
OPENAI_API_KEY=your_openai_api_key_here
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### 4. Start Backend
```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

### 5. Frontend Setup
```bash
cd ../frontend
npm install
```

### 6. Start Frontend
```bash
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

## 📚 API Endpoints

### Core Endpoints
- `POST /upload-prescription` - Upload and process prescription image
- `POST /parse-text` - Parse extracted text to structured format
- `GET /drug-info` - Fetch drug information from OpenFDA
- `POST /sync-calendar` - Sync schedule to Google Calendar

### Health & Utility
- `GET /` - Health check
- `GET /health` - Detailed health check
- `GET /drug-alternatives` - Get drug alternatives

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | OpenAI API key for GPT-3.5 | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | No |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | No |

### API Keys Setup

1. **OpenAI API Key**: Get from [OpenAI Platform](https://platform.openai.com/account/api-keys)
2. **Google Calendar**: Follow [Google Calendar API Setup](https://developers.google.com/calendar/api/guides/auth)

## 📁 Project Structure

```
healthcare-ai/
├── prescription-assistant/
│   ├── backend/
│   │   ├── main.py              # FastAPI application
│   │   ├── models.py            # Pydantic models
│   │   ├── ocr_processor.py     # OCR processing
│   │   ├── parser.py            # AI text parsing
│   │   ├── drug_info.py         # Drug information fetching
│   │   ├── calendar_sync.py     # Google Calendar integration
│   │   ├── utils.py             # Utility functions
│   │   ├── requirements.txt     # Python dependencies
│   │   └── .env.example         # Environment variables template
│   └── frontend/
│       ├── src/
│       │   ├── components/      # React components
│       │   ├── pages/           # Page components
│       │   ├── api/             # API integration
│       │   └── App.jsx          # Main app component
│       ├── package.json         # Node.js dependencies
│       └── tailwind.config.js   # Tailwind configuration
├── README.md                    # This file
└── .gitignore                   # Git ignore rules
```

## 🧪 Testing

### Backend Testing
```bash
cd prescription-assistant/backend
python -m pytest
```

### Frontend Testing
```bash
cd prescription-assistant/frontend
npm test
```

## 🚀 Deployment

### Backend Deployment
The backend can be deployed to:
- Heroku
- Railway
- DigitalOcean App Platform
- AWS Lambda (with modifications)

### Frontend Deployment
The frontend can be deployed to:
- Vercel
- Netlify
- GitHub Pages
- AWS S3

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [TrOCR](https://github.com/microsoft/TrOCR) for OCR processing
- [OpenAI](https://openai.com/) for GPT-3.5 API
- [OpenFDA](https://open.fda.gov/) for drug information
- [FastAPI](https://fastapi.tiangolo.com/) for the web framework
- [React](https://reactjs.org/) for the frontend framework
- [Tailwind CSS](https://tailwindcss.com/) for styling

## 📞 Support

If you encounter any issues or have questions, please:
1. Check the [Issues](https://github.com/darshiyer/healthcare-ai/issues) page
2. Create a new issue with detailed information
3. Contact the maintainers

---

**⚠️ Disclaimer**: This application is for educational and demonstration purposes. Always consult healthcare professionals for medical advice and prescription management. 