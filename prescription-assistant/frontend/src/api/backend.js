import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// API functions
export const prescriptionAPI = {
  // Upload prescription image
  uploadPrescription: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/upload-prescription', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Parse extracted text
  parseText: async (rawText) => {
    const response = await api.post('/parse-text', { raw_text: rawText });
    return response.data;
  },

  // Get drug information
  getDrugInfo: async (medicineName) => {
    const response = await api.get(`/drug-info?name=${encodeURIComponent(medicineName)}`);
    return response.data;
  },

  // Sync to Google Calendar
  syncToCalendar: async (scheduleData) => {
    const response = await api.post('/sync-calendar', scheduleData);
    return response.data;
  },

  // Get drug alternatives
  getDrugAlternatives: async (medicineName) => {
    const response = await api.get(`/drug-alternatives?name=${encodeURIComponent(medicineName)}`);
    return response.data;
  },

  // Delete calendar events
  deleteCalendarEvents: async (eventIds) => {
    const response = await api.delete('/calendar-events', {
      data: { event_ids: eventIds }
    });
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

// Error handling utility
export const handleAPIError = (error) => {
  if (error.response) {
    // Server responded with error status
    const { status, data } = error.response;
    switch (status) {
      case 400:
        return `Bad Request: ${data.detail || 'Invalid input data'}`;
      case 401:
        return 'Unauthorized: Please check your credentials';
      case 403:
        return 'Forbidden: You don\'t have permission to access this resource';
      case 404:
        return 'Not Found: The requested resource was not found';
      case 413:
        return 'File Too Large: Please upload a smaller image';
      case 422:
        return `Validation Error: ${data.detail || 'Invalid data format'}`;
      case 429:
        return 'Too Many Requests: Please wait a moment and try again';
      case 500:
        return 'Server Error: Something went wrong on our end';
      case 502:
        return 'Bad Gateway: Service temporarily unavailable';
      case 503:
        return 'Service Unavailable: Please try again later';
      default:
        return `Error ${status}: ${data.detail || 'An unexpected error occurred'}`;
    }
  } else if (error.request) {
    // Network error
    return 'Network Error: Please check your internet connection';
  } else {
    // Other error
    return `Error: ${error.message}`;
  }
};

// File validation utility
export const validateFile = (file) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp'];
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Please upload a valid image file (JPEG, PNG, GIF, or BMP)'
    };
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File size must be less than 10MB'
    };
  }

  return { valid: true };
};

// Time formatting utility
export const formatTime = (timeString) => {
  try {
    const time = new Date(`2000-01-01T${timeString}`);
    return time.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  } catch {
    return timeString;
  }
};

// Duration formatting utility
export const formatDuration = (days) => {
  if (days === 1) return '1 day';
  if (days < 7) return `${days} days`;
  if (days === 7) return '1 week';
  if (days < 14) return `${days} days`;
  const weeks = Math.floor(days / 7);
  const remainingDays = days % 7;
  if (remainingDays === 0) return `${weeks} week${weeks > 1 ? 's' : ''}`;
  return `${weeks} week${weeks > 1 ? 's' : ''} and ${remainingDays} day${remainingDays > 1 ? 's' : ''}`;
};

export default api; 