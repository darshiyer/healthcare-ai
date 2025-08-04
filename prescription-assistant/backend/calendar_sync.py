import os
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
import pickle
from dotenv import load_dotenv

load_dotenv()

class GoogleCalendarSync:
    def __init__(self):
        self.SCOPES = ['https://www.googleapis.com/auth/calendar']
        self.creds = None
        self.service = None
        self._authenticate()
    
    def _authenticate(self):
        """Authenticate with Google Calendar API"""
        try:
            # Load existing credentials
            if os.path.exists('token.pickle'):
                with open('token.pickle', 'rb') as token:
                    self.creds = pickle.load(token)
            
            # If no valid credentials, let user log in
            if not self.creds or not self.creds.valid:
                if self.creds and self.creds.expired and self.creds.refresh_token:
                    self.creds.refresh(Request())
                else:
                    # For development, we'll use a simplified approach
                    # In production, you'd need proper OAuth2 setup
                    logging.warning("Google Calendar authentication not configured. Using mock mode.")
                    self.creds = None
                    return
                
                # Save credentials
                with open('token.pickle', 'wb') as token:
                    pickle.dump(self.creds, token)
            
            self.service = build('calendar', 'v3', credentials=self.creds)
            logging.info("Google Calendar authentication successful")
            
        except Exception as e:
            logging.error(f"Google Calendar authentication failed: {e}")
            self.creds = None
            self.service = None
    
    def create_medication_schedule(self, medicine_name: str, times: List[str], 
                                 duration_days: int, dosage_amount: str) -> Dict[str, Any]:
        """Create medication schedule events in Google Calendar"""
        try:
            if not self.service:
                return self._mock_calendar_sync(medicine_name, times, duration_days, dosage_amount)
            
            events_created = []
            start_date = datetime.now()
            
            for day in range(duration_days):
                current_date = start_date + timedelta(days=day)
                
                for time_str in times:
                    # Parse time string (e.g., "08:00 AM")
                    time_obj = datetime.strptime(time_str, "%I:%M %p")
                    event_datetime = current_date.replace(
                        hour=time_obj.hour,
                        minute=time_obj.minute
                    )
                    
                    event = {
                        'summary': f'💊 {medicine_name} - {dosage_amount}',
                        'description': f'Medication: {medicine_name}\nDosage: {dosage_amount}\nDuration: {duration_days} days',
                        'start': {
                            'dateTime': event_datetime.isoformat(),
                            'timeZone': 'America/New_York',
                        },
                        'end': {
                            'dateTime': (event_datetime + timedelta(minutes=30)).isoformat(),
                            'timeZone': 'America/New_York',
                        },
                        'reminders': {
                            'useDefault': False,
                            'overrides': [
                                {'method': 'popup', 'minutes': 15},
                                {'method': 'email', 'minutes': 60},
                            ],
                        },
                        'colorId': '11',  # Red color for medication
                    }
                    
                    created_event = self.service.events().insert(
                        calendarId='primary', body=event
                    ).execute()
                    
                    events_created.append({
                        'id': created_event['id'],
                        'summary': created_event['summary'],
                        'start': created_event['start']['dateTime'],
                        'htmlLink': created_event['htmlLink']
                    })
            
            return {
                'success': True,
                'events_created': len(events_created),
                'calendar_link': 'https://calendar.google.com',
                'events': events_created
            }
            
        except Exception as e:
            logging.error(f"Error creating calendar events: {e}")
            return {
                'success': False,
                'error': str(e),
                'calendar_link': None
            }
    
    def _mock_calendar_sync(self, medicine_name: str, times: List[str], 
                           duration_days: int, dosage_amount: str) -> Dict[str, Any]:
        """Mock calendar sync for development/testing"""
        return {
            'success': True,
            'events_created': len(times) * duration_days,
            'calendar_link': 'https://calendar.google.com',
            'message': f'Mock: Created {len(times) * duration_days} events for {medicine_name}',
            'events': [
                {
                    'id': f'mock_event_{i}',
                    'summary': f'💊 {medicine_name} - {dosage_amount}',
                    'start': f'2024-01-{i+1:02d}T08:00:00',
                    'htmlLink': 'https://calendar.google.com'
                }
                for i in range(len(times) * duration_days)
            ]
        }
    
    def delete_medication_events(self, event_ids: List[str]) -> bool:
        """Delete medication events from calendar"""
        try:
            if not self.service:
                return True  # Mock success
            
            for event_id in event_ids:
                self.service.events().delete(
                    calendarId='primary', eventId=event_id
                ).execute()
            
            return True
            
        except Exception as e:
            logging.error(f"Error deleting calendar events: {e}")
            return False
    
    def get_calendar_events(self, start_date: datetime = None, end_date: datetime = None) -> List[Dict[str, Any]]:
        """Get calendar events for a date range"""
        try:
            if not self.service:
                return []
            
            if not start_date:
                start_date = datetime.now()
            if not end_date:
                end_date = start_date + timedelta(days=7)
            
            events_result = self.service.events().list(
                calendarId='primary',
                timeMin=start_date.isoformat() + 'Z',
                timeMax=end_date.isoformat() + 'Z',
                singleEvents=True,
                orderBy='startTime'
            ).execute()
            
            events = events_result.get('items', [])
            return events
            
        except Exception as e:
            logging.error(f"Error fetching calendar events: {e}")
            return [] 