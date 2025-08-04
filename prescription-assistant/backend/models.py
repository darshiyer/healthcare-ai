from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class UploadResponse(BaseModel):
    success: bool
    extracted_text: str
    message: str

class ParseRequest(BaseModel):
    raw_text: str

class DosageSchedule(BaseModel):
    times: List[str]
    duration_days: int
    medicine_name: str
    dosage_amount: str

class ParseResponse(BaseModel):
    success: bool
    schedules: List[DosageSchedule]
    message: str

class DrugInfoRequest(BaseModel):
    medicine_name: str

class DrugInfoResponse(BaseModel):
    success: bool
    drug_info: Dict[str, Any]
    message: str

class CalendarSyncRequest(BaseModel):
    medicine_name: str
    times: List[str]
    duration_days: int
    dosage_amount: str

class CalendarSyncResponse(BaseModel):
    success: bool
    calendar_link: str
    message: str

class ErrorResponse(BaseModel):
    success: bool
    message: str
    error: Optional[str] = None 