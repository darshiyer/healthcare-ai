from fastapi import FastAPI, File, UploadFile, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging
import os
from typing import List, Dict, Any

# Import our modules
from models import *
from ocr_processor import OCRProcessor
from parser import DosageParser
from drug_info import DrugInfoFetcher
from calendar_sync import GoogleCalendarSync
from utils import setup_logging, validate_image_file, create_response, cleanup_temp_files, validate_api_keys

# Setup logging
setup_logging()

# Initialize FastAPI app
app = FastAPI(
    title="AI Health Assistant API",
    description="API for processing prescription images and managing medication schedules",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
ocr_processor = OCRProcessor()
dosage_parser = DosageParser()
drug_fetcher = DrugInfoFetcher()
calendar_sync = GoogleCalendarSync()

@app.on_event("startup")
async def startup_event():
    """Initialize services on startup"""
    logging.info("Starting AI Health Assistant API")
    cleanup_temp_files()

@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown"""
    logging.info("Shutting down AI Health Assistant API")
    cleanup_temp_files()

@app.get("/")
async def root():
    """Health check endpoint"""
    return {"message": "AI Health Assistant API is running", "status": "healthy"}

@app.get("/health")
async def health_check():
    """Detailed health check"""
    api_keys = validate_api_keys()
    return {
        "status": "healthy",
        "services": {
            "ocr": "available",
            "parser": "available",
            "drug_info": "available",
            "calendar": "available"
        },
        "api_keys": api_keys
    }

@app.post("/upload-prescription", response_model=UploadResponse)
async def upload_prescription(file: UploadFile = File(...)):
    """Upload and process prescription image using OCR"""
    try:
        # Validate file
        if not file.filename.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.bmp')):
            raise HTTPException(status_code=400, detail="Invalid file type. Please upload an image.")
        
        # Read file content
        file_content = await file.read()
        
        # Validate image
        if not validate_image_file(file_content):
            raise HTTPException(status_code=400, detail="Invalid image file or file too large.")
        
        # Extract text using OCR
        extracted_text = ocr_processor.extract_text(file_content)
        
        if not extracted_text.strip():
            raise HTTPException(status_code=400, detail="No text could be extracted from the image.")
        
        return UploadResponse(
            success=True,
            extracted_text=extracted_text,
            message="Text extracted successfully from prescription image"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error processing prescription upload: {e}")
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

@app.post("/parse-text", response_model=ParseResponse)
async def parse_text(request: ParseRequest):
    """Parse extracted text to extract medicine information and dosage schedules"""
    try:
        raw_text = request.raw_text
        
        if not raw_text.strip():
            raise HTTPException(status_code=400, detail="No text provided for parsing.")
        
        # Extract medicine information
        medicines = dosage_parser.extract_medicine_info(raw_text)
        
        if not medicines:
            raise HTTPException(status_code=400, detail="No medicine information found in the text.")
        
        # Parse dosage schedules for each medicine
        schedules = []
        for medicine in medicines:
            dosage_instructions = medicine.get("dosage_instructions", "")
            schedule_data = dosage_parser.parse_dosage_schedule(dosage_instructions)
            
            schedule = DosageSchedule(
                times=schedule_data.get("times", ["08:00 AM", "08:00 PM"]),
                duration_days=schedule_data.get("duration_days", 7),
                medicine_name=medicine.get("medicine_name", "Unknown"),
                dosage_amount=medicine.get("dosage_amount", "1 tablet")
            )
            schedules.append(schedule)
        
        return ParseResponse(
            success=True,
            schedules=schedules,
            message=f"Successfully parsed {len(schedules)} medicine(s) from prescription"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error parsing text: {e}")
        raise HTTPException(status_code=500, detail=f"Error parsing text: {str(e)}")

@app.get("/drug-info")
async def get_drug_info(name: str):
    """Fetch drug information from OpenFDA API"""
    try:
        if not name.strip():
            raise HTTPException(status_code=400, detail="Medicine name is required.")
        
        drug_info = drug_fetcher.get_drug_info(name)
        
        return DrugInfoResponse(
            success=True,
            drug_info=drug_info,
            message=f"Drug information retrieved for {name}"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error fetching drug info: {e}")
        raise HTTPException(status_code=500, detail=f"Error fetching drug information: {str(e)}")

@app.post("/sync-calendar", response_model=CalendarSyncResponse)
async def sync_calendar(request: CalendarSyncRequest):
    """Sync medication schedule to Google Calendar"""
    try:
        if not request.medicine_name or not request.times:
            raise HTTPException(status_code=400, detail="Medicine name and times are required.")
        
        # Create calendar events
        result = calendar_sync.create_medication_schedule(
            medicine_name=request.medicine_name,
            times=request.times,
            duration_days=request.duration_days,
            dosage_amount=request.dosage_amount
        )
        
        if not result.get("success"):
            raise HTTPException(status_code=500, detail=result.get("error", "Failed to sync to calendar"))
        
        return CalendarSyncResponse(
            success=True,
            calendar_link=result.get("calendar_link", "https://calendar.google.com"),
            message=f"Successfully created {result.get('events_created', 0)} calendar events for {request.medicine_name}"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error syncing to calendar: {e}")
        raise HTTPException(status_code=500, detail=f"Error syncing to calendar: {str(e)}")

@app.get("/drug-alternatives")
async def get_drug_alternatives(name: str):
    """Get alternative drug names"""
    try:
        if not name.strip():
            raise HTTPException(status_code=400, detail="Medicine name is required.")
        
        alternatives = drug_fetcher.search_drug_alternatives(name)
        
        return {
            "success": True,
            "alternatives": alternatives,
            "message": f"Found {len(alternatives)} alternatives for {name}"
        }
        
    except Exception as e:
        logging.error(f"Error fetching drug alternatives: {e}")
        raise HTTPException(status_code=500, detail=f"Error fetching alternatives: {str(e)}")

@app.delete("/calendar-events")
async def delete_calendar_events(event_ids: List[str]):
    """Delete medication events from calendar"""
    try:
        if not event_ids:
            raise HTTPException(status_code=400, detail="Event IDs are required.")
        
        success = calendar_sync.delete_medication_events(event_ids)
        
        if success:
            return {"success": True, "message": f"Successfully deleted {len(event_ids)} events"}
        else:
            raise HTTPException(status_code=500, detail="Failed to delete calendar events")
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error deleting calendar events: {e}")
        raise HTTPException(status_code=500, detail=f"Error deleting events: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000) 