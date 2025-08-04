import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Share2, Calendar, CheckCircle } from 'lucide-react';
import MedicineCard from '../components/MedicineCard';
import ScheduleCard from '../components/ScheduleCard';
import { prescriptionAPI, handleAPIError } from '../api/backend';
import toast from 'react-hot-toast';

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [schedules, setSchedules] = useState([]);
  const [extractedText, setExtractedText] = useState('');
  const [syncingCalendar, setSyncingCalendar] = useState(false);

  useEffect(() => {
    if (location.state) {
      setSchedules(location.state.schedules || []);
      setExtractedText(location.state.extractedText || '');
    } else {
      // If no data, redirect to home
      navigate('/');
    }
  }, [location.state, navigate]);

  const handleCalendarSync = async (scheduleData) => {
    setSyncingCalendar(true);
    try {
      toast.loading('Syncing to Google Calendar...');
      const response = await prescriptionAPI.syncToCalendar(scheduleData);
      
      if (response.success) {
        toast.success('Successfully synced to calendar!');
        // Open calendar in new tab
        window.open(response.calendar_link, '_blank');
      } else {
        toast.error('Failed to sync to calendar');
      }
    } catch (error) {
      const errorMessage = handleAPIError(error);
      toast.error(errorMessage);
    } finally {
      setSyncingCalendar(false);
      toast.dismiss();
    }
  };

  const handleDownloadPDF = () => {
    // Mock PDF download functionality
    toast.success('PDF download started...');
    // In a real implementation, you would generate and download a PDF
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'My Medication Schedule',
        text: `I have ${schedules.length} medication(s) scheduled using AI Health Assistant`,
        url: window.location.href
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  if (schedules.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-300 rounded-full mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Results Found</h2>
          <p className="text-gray-600 mb-4">Please upload a prescription to see results.</p>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/')}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back to Upload</span>
              </button>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={handleDownloadPDF}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
              </button>
              
              <button
                onClick={handleShare}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>
          </div>
          
          <div className="mt-6 text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Prescription Analysis Results
            </h1>
            <p className="text-gray-600">
              Found {schedules.length} medicine{schedules.length > 1 ? 's' : ''} in your prescription
            </p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Medicines Found</p>
                <p className="text-2xl font-bold text-gray-900">{schedules.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Doses</p>
                <p className="text-2xl font-bold text-gray-900">
                  {schedules.reduce((total, schedule) => total + (schedule.times.length * schedule.duration_days), 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Avg Duration</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(schedules.reduce((total, schedule) => total + schedule.duration_days, 0) / schedules.length)} days
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Extracted Text */}
        {extractedText && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Extracted Text</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-700 whitespace-pre-wrap">{extractedText}</p>
            </div>
          </div>
        )}

        {/* Medicine Cards */}
        <div className="space-y-8">
          {schedules.map((schedule, index) => (
            <div key={index} className="space-y-6">
              <MedicineCard 
                medicine={schedule} 
                onCalendarSync={handleCalendarSync}
              />
              <ScheduleCard schedule={schedule} />
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="mt-12 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => {
                schedules.forEach(schedule => {
                  handleCalendarSync({
                    medicine_name: schedule.medicine_name,
                    times: schedule.times,
                    duration_days: schedule.duration_days,
                    dosage_amount: schedule.dosage_amount
                  });
                });
              }}
              disabled={syncingCalendar}
              className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Calendar className="w-5 h-5" />
              <span>{syncingCalendar ? 'Syncing...' : 'Sync All to Calendar'}</span>
            </button>
            
            <button
              onClick={handleDownloadPDF}
              className="flex items-center justify-center space-x-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <Download className="w-5 h-5" />
              <span>Download Schedule</span>
            </button>
            
            <button
              onClick={() => navigate('/')}
              className="flex items-center justify-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <CheckCircle className="w-5 h-5" />
              <span>Process Another</span>
            </button>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <div className="w-5 h-5 text-yellow-600 mt-0.5">⚠️</div>
            <div>
              <h4 className="font-medium text-yellow-800 mb-1">Important Disclaimer</h4>
              <p className="text-sm text-yellow-700">
                This AI assistant is for informational purposes only. Always consult with your healthcare provider 
                before making any changes to your medication schedule. The information provided should not replace 
                professional medical advice.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Results; 