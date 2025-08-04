import os
import logging
from typing import Optional, Dict, Any
from datetime import datetime
import json

def setup_logging():
    """Setup logging configuration"""
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        handlers=[
            logging.FileHandler('app.log'),
            logging.StreamHandler()
        ]
    )

def validate_image_file(file_content: bytes, max_size_mb: int = 10) -> bool:
    """Validate uploaded image file"""
    try:
        # Check file size
        file_size_mb = len(file_content) / (1024 * 1024)
        if file_size_mb > max_size_mb:
            return False
        
        # Check if it's a valid image by trying to open it
        from PIL import Image
        import io
        image = Image.open(io.BytesIO(file_content))
        image.verify()
        
        return True
    except Exception:
        return False

def sanitize_filename(filename: str) -> str:
    """Sanitize filename for safe storage"""
    import re
    # Remove special characters and spaces
    sanitized = re.sub(r'[^a-zA-Z0-9._-]', '_', filename)
    return sanitized[:100]  # Limit length

def create_response(success: bool, message: str, data: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """Create standardized API response"""
    response = {
        "success": success,
        "message": message,
        "timestamp": datetime.now().isoformat()
    }
    
    if data:
        response.update(data)
    
    return response

def format_time_string(time_str: str) -> str:
    """Format time string to 12-hour format"""
    try:
        # Handle various time formats
        time_formats = [
            "%H:%M",
            "%I:%M %p",
            "%I:%M%p",
            "%H:%M:%S"
        ]
        
        for fmt in time_formats:
            try:
                time_obj = datetime.strptime(time_str, fmt)
                return time_obj.strftime("%I:%M %p")
            except ValueError:
                continue
        
        # If no format matches, return original
        return time_str
    except Exception:
        return time_str

def extract_medicine_names(text: str) -> list:
    """Extract potential medicine names from text using simple patterns"""
    import re
    
    # Common medicine name patterns
    medicine_patterns = [
        r'\b(?:paracetamol|acetaminophen|ibuprofen|aspirin|amoxicillin|penicillin|metformin|lisinopril|atorvastatin|omeprazole)\b',
        r'\b(?:tablet|capsule|pill|medicine|drug|medication)\b',
        r'\b[A-Z][a-z]+(?:ol|in|am|il|ate|ine)\b',  # Common medicine suffixes
    ]
    
    found_medicines = []
    text_lower = text.lower()
    
    for pattern in medicine_patterns:
        matches = re.findall(pattern, text_lower)
        found_medicines.extend(matches)
    
    # Remove duplicates and return
    return list(set(found_medicines))

def parse_duration(text: str) -> int:
    """Extract duration in days from text"""
    import re
    
    # Look for duration patterns
    duration_patterns = [
        r'(\d+)\s*days?',
        r'(\d+)\s*weeks?',
        r'for\s*(\d+)\s*days?',
        r'(\d+)\s*times?',
    ]
    
    for pattern in duration_patterns:
        match = re.search(pattern, text.lower())
        if match:
            days = int(match.group(1))
            if 'week' in pattern:
                days *= 7
            return days
    
    # Default to 7 days if no duration found
    return 7

def save_temp_file(file_content: bytes, filename: str) -> str:
    """Save temporary file and return path"""
    temp_dir = "temp_uploads"
    os.makedirs(temp_dir, exist_ok=True)
    
    sanitized_filename = sanitize_filename(filename)
    file_path = os.path.join(temp_dir, f"{datetime.now().strftime('%Y%m%d_%H%M%S')}_{sanitized_filename}")
    
    with open(file_path, 'wb') as f:
        f.write(file_content)
    
    return file_path

def cleanup_temp_files():
    """Clean up temporary uploaded files"""
    temp_dir = "temp_uploads"
    if os.path.exists(temp_dir):
        import shutil
        try:
            shutil.rmtree(temp_dir)
            logging.info("Cleaned up temporary files")
        except Exception as e:
            logging.error(f"Error cleaning up temp files: {e}")

def format_dosage_instructions(instructions: str) -> str:
    """Format dosage instructions for better readability"""
    # Clean up common OCR artifacts
    instructions = instructions.replace('|', 'I')  # Common OCR mistake
    instructions = instructions.replace('0', 'O')  # Another common mistake
    
    # Add line breaks for better formatting
    instructions = instructions.replace('. ', '.\n')
    instructions = instructions.replace(', ', ',\n')
    
    return instructions.strip()

def validate_api_keys() -> Dict[str, bool]:
    """Validate that required API keys are present"""
    required_keys = {
        'OPENAI_API_KEY': os.getenv('OPENAI_API_KEY'),
        'GOOGLE_CLIENT_ID': os.getenv('GOOGLE_CLIENT_ID'),
        'GOOGLE_CLIENT_SECRET': os.getenv('GOOGLE_CLIENT_SECRET')
    }
    
    validation_results = {}
    for key_name, key_value in required_keys.items():
        validation_results[key_name] = bool(key_value)
    
    return validation_results 