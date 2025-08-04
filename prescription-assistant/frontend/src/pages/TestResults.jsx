import React, { useState } from 'react';
import { ArrowLeft, Download, Share2, Calendar, CheckCircle } from 'lucide-react';
import MedicineCard from '../components/MedicineCard';
import ScheduleCard from '../components/ScheduleCard';
import { prescriptionAPI, handleAPIError } from '../api/backend';
import toast from 'react-hot-toast';

const TestResults = () => {
  const [syncingCalendar, setSyncingCalendar] = useState(false);

  // Sample data to show what results should look like
  const sampleSchedules = [
    {
      times: ["08:00 AM", "08:00 PM"],
      duration_days: 5,
      medicine_name: "Paracetamol",
      dosage_amount: "500mg tablet"
    },
    {
      times: ["08:00 AM", "02:00 PM", "08:00 PM"],
      duration_days: 7,
      medicine_name: "Amoxicillin",
      dosage_amount: "250mg capsule"
    }
  ];

  const sampleExtractedText = "Paracetamol 500mg - Take 1 tablet twice daily for 5 days. Amoxicillin 250mg - Take 1 capsule three times daily for 7 days.";

  const handleCalendarSync = async () => {
    setSyncingCalendar(true);
    try {
      toast.loading('Syncing to Google Calendar...');
      const response = await prescriptionAPI.syncToCalendar(sampleSchedules);
      
      if (response.success) {
        toast.success('Successfully synced to calendar!');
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => window.history.back()}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back</span>
              </button>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => toast.success('PDF download started...')}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
              </button>
              
              <button
                onClick={() => toast.success('Link copied to clipboard!')}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>
          </div>
          
          <div className="mt-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Prescription Analysis Results
            </h1>
            <p className="text-gray-600">
              AI has successfully processed your prescription and extracted the following information.
            </p>
          </div>
        </div>

        {/* Extracted Text */}
        <div className="bg-white rounded-xl p-6 shadow-lg mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Extracted Text</h2>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-gray-700 font-mono text-sm">{sampleExtractedText}</p>
          </div>
        </div>

        {/* Medicine Cards */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Medicines Found</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {sampleSchedules.map((schedule, index) => (
              <MedicineCard key={index} schedule={schedule} />
            ))}
          </div>
        </div>

        {/* Schedule Cards */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Dosage Schedules</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {sampleSchedules.map((schedule, index) => (
              <ScheduleCard key={index} schedule={schedule} />
            ))}
          </div>
        </div>

        {/* Calendar Sync */}
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Sync to Google Calendar
              </h3>
              <p className="text-gray-600">
                Add medication reminders to your calendar with one click
              </p>
            </div>
            
            <button
              onClick={handleCalendarSync}
              disabled={syncingCalendar}
              className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              <Calendar className="w-5 h-5" />
              <span>{syncingCalendar ? 'Syncing...' : 'Sync to Calendar'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestResults; 