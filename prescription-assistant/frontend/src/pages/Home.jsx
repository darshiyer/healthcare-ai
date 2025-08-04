import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, Clock, Calendar, CheckCircle } from 'lucide-react';
import UploadBox from '../components/UploadBox';
import { prescriptionAPI, handleAPIError } from '../api/backend';
import toast from 'react-hot-toast';

const Home = () => {
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedText, setExtractedText] = useState('');
  const [parsedSchedules, setParsedSchedules] = useState([]);

  const handleFileUpload = async (file) => {
    setIsProcessing(true);
    
    try {
      // Step 1: Upload and extract text
      toast.loading('Uploading and processing prescription...');
      const uploadResponse = await prescriptionAPI.uploadPrescription(file);
      
      if (uploadResponse.success) {
        setExtractedText(uploadResponse.extracted_text);
        toast.success('Text extracted successfully!');
        
        // Step 2: Parse the extracted text
        toast.loading('Parsing medicine information...');
        const parseResponse = await prescriptionAPI.parseText(uploadResponse.extracted_text);
        
        if (parseResponse.success) {
          setParsedSchedules(parseResponse.schedules);
          toast.success(`Found ${parseResponse.schedules.length} medicine(s)!`);
          
          // Navigate to results page with data
          navigate('/results', { 
            state: { 
              extractedText: uploadResponse.extracted_text,
              schedules: parseResponse.schedules
            }
          });
        } else {
          toast.error('Failed to parse medicine information');
        }
      } else {
        toast.error('Failed to extract text from image');
      }
    } catch (error) {
      const errorMessage = handleAPIError(error);
      toast.error(errorMessage);
      console.error('Processing error:', error);
    } finally {
      setIsProcessing(false);
      toast.dismiss();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-6">
            <Upload className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            AI Health Assistant
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Upload your prescription and let AI extract medicine information, 
            create structured schedules, and sync to your calendar.
          </p>
        </div>

        {/* Upload Section */}
        <div className="mb-12">
          <UploadBox onFileUpload={handleFileUpload} isLoading={isProcessing} />
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mb-4">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">OCR Processing</h3>
            <p className="text-gray-600">
              Advanced TrOCR technology extracts text from handwritten prescriptions with high accuracy.
            </p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-4">
              <Clock className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart Parsing</h3>
            <p className="text-gray-600">
              AI-powered parsing converts dosage instructions into structured schedules with precise timing.
            </p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mb-4">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Calendar Sync</h3>
            <p className="text-gray-600">
              Automatically sync medication schedules to Google Calendar with reminders and notifications.
            </p>
          </div>
        </div>

        {/* How it works */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="relative">
                <div className="w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-4">
                  1
                </div>
                {window.innerWidth > 768 && (
                  <div className="absolute top-6 left-full w-full h-0.5 bg-gray-300 transform translate-x-2"></div>
                )}
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Upload Prescription</h3>
              <p className="text-sm text-gray-600">
                Take a photo or upload an image of your handwritten prescription
              </p>
            </div>

            <div className="text-center">
              <div className="relative">
                <div className="w-12 h-12 bg-green-500 text-white rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-4">
                  2
                </div>
                {window.innerWidth > 768 && (
                  <div className="absolute top-6 left-full w-full h-0.5 bg-gray-300 transform translate-x-2"></div>
                )}
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">AI Processing</h3>
              <p className="text-sm text-gray-600">
                Our AI extracts medicine names and dosage instructions using advanced OCR
              </p>
            </div>

            <div className="text-center">
              <div className="relative">
                <div className="w-12 h-12 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-4">
                  3
                </div>
                {window.innerWidth > 768 && (
                  <div className="absolute top-6 left-full w-full h-0.5 bg-gray-300 transform translate-x-2"></div>
                )}
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Get Information</h3>
              <p className="text-sm text-gray-600">
                View detailed drug information, side effects, and structured dosage schedules
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-4">
                4
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Sync Calendar</h3>
              <p className="text-sm text-gray-600">
                Add medication reminders to your Google Calendar with one click
              </p>
            </div>
          </div>
        </div>

        {/* Benefits */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Why Use AI Health Assistant?</h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <span className="text-gray-700">No more manual transcription of prescriptions</span>
              </li>
              <li className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <span className="text-gray-700">Accurate dosage scheduling with AI precision</span>
              </li>
              <li className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <span className="text-gray-700">Comprehensive drug information from FDA database</span>
              </li>
              <li className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <span className="text-gray-700">Never miss a dose with calendar integration</span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Privacy & Security</h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <span className="text-gray-700">Your data is processed securely and privately</span>
              </li>
              <li className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <span className="text-gray-700">No personal information is stored permanently</span>
              </li>
              <li className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <span className="text-gray-700">HIPAA-compliant data handling practices</span>
              </li>
              <li className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <span className="text-gray-700">Secure API connections with encryption</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home; 