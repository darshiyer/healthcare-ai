import openai
import re
import logging
from typing import List, Dict, Any
import os
from dotenv import load_dotenv

load_dotenv()

class DosageParser:
    def __init__(self):
        self.client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    
    def extract_medicine_info(self, text: str) -> List[Dict[str, Any]]:
        """Extract medicine names and dosage information from prescription text"""
        try:
            # Use GPT to extract structured information
            prompt = f"""
            Extract medicine information from this prescription text. Return a JSON array with objects containing:
            - medicine_name: The name of the medicine
            - dosage_instructions: The dosage instructions as written
            - dosage_amount: The amount (e.g., "500mg", "1 tablet")
            
            Prescription text: {text}
            
            Return only valid JSON array.
            """
            
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a medical prescription parser. Extract medicine information and return only valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.1,
                max_tokens=500
            )
            
            import json
            result = response.choices[0].message.content.strip()
            
            # Clean the response to extract JSON
            if result.startswith("```json"):
                result = result[7:]
            if result.endswith("```"):
                result = result[:-3]
            
            medicines = json.loads(result)
            return medicines
            
        except Exception as e:
            logging.error(f"Error extracting medicine info: {e}")
            # Fallback to simple regex extraction
            return self._fallback_extraction(text)
    
    def parse_dosage_schedule(self, dosage_instructions: str) -> Dict[str, Any]:
        """Convert dosage instructions to structured schedule using GPT"""
        try:
            prompt = f"""
            Convert these dosage instructions into a structured schedule. Return JSON with:
            - times: Array of time strings in 12-hour format (e.g., ["08:00 AM", "08:00 PM"])
            - duration_days: Number of days to take the medicine
            
            Dosage instructions: {dosage_instructions}
            
            Examples:
            - "Take 1 tablet twice daily" → {{"times": ["08:00 AM", "08:00 PM"], "duration_days": 7}}
            - "Take 2 tablets every 8 hours for 5 days" → {{"times": ["08:00 AM", "04:00 PM", "12:00 AM"], "duration_days": 5}}
            
            Return only valid JSON.
            """
            
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a medical dosage parser. Convert instructions to structured schedules and return only valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.1,
                max_tokens=200
            )
            
            import json
            result = response.choices[0].message.content.strip()
            
            # Clean the response
            if result.startswith("```json"):
                result = result[7:]
            if result.endswith("```"):
                result = result[:-3]
            
            schedule = json.loads(result)
            return schedule
            
        except Exception as e:
            logging.error(f"Error parsing dosage schedule: {e}")
            # Fallback to default schedule
            return {"times": ["08:00 AM", "08:00 PM"], "duration_days": 7}
    
    def _fallback_extraction(self, text: str) -> List[Dict[str, Any]]:
        """Fallback method using regex patterns"""
        medicines = []
        
        # Simple regex patterns for common medicine names
        medicine_patterns = [
            r'\b(?:paracetamol|acetaminophen|ibuprofen|aspirin|amoxicillin|penicillin)\b',
            r'\b(?:tablet|capsule|pill|medicine|drug)\b',
        ]
        
        lines = text.split('\n')
        for line in lines:
            for pattern in medicine_patterns:
                matches = re.findall(pattern, line.lower())
                if matches:
                    medicines.append({
                        "medicine_name": matches[0].title(),
                        "dosage_instructions": line,
                        "dosage_amount": "1 tablet"
                    })
                    break
        
        return medicines 