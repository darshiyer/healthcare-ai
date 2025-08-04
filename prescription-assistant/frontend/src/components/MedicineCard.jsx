import React, { useState } from 'react';
import { Pill, Clock, Calendar, Info, AlertTriangle, ExternalLink } from 'lucide-react';
import { prescriptionAPI, formatDuration } from '../api/backend';

const MedicineCard = ({ medicine, onCalendarSync }) => {
  const [drugInfo, setDrugInfo] = useState(null);
  const [loadingDrugInfo, setLoadingDrugInfo] = useState(false);
  const [showDrugInfo, setShowDrugInfo] = useState(false);

  const fetchDrugInfo = async () => {
    if (drugInfo) return;
    
    setLoadingDrugInfo(true);
    try {
      const response = await prescriptionAPI.getDrugInfo(medicine.medicine_name);
      setDrugInfo(response.drug_info);
    } catch (error) {
      console.error('Error fetching drug info:', error);
    } finally {
      setLoadingDrugInfo(false);
    }
  };

  const handleCalendarSync = () => {
    onCalendarSync({
      medicine_name: medicine.medicine_name,
      times: medicine.times,
      duration_days: medicine.duration_days,
      dosage_amount: medicine.dosage_amount
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white bg-opacity-20 rounded-lg">
              <Pill className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{medicine.medicine_name}</h3>
              <p className="text-blue-100 text-sm">{medicine.dosage_amount}</p>
            </div>
          </div>
          <button
            onClick={() => {
              setShowDrugInfo(!showDrugInfo);
              if (!drugInfo) fetchDrugInfo();
            }}
            className="p-2 text-white hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
          >
            <Info className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Dosage Schedule */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Times */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <Clock className="w-5 h-5 text-gray-500" />
              <h4 className="font-medium text-gray-900">Dosage Times</h4>
            </div>
            <div className="space-y-2">
              {medicine.times.map((time, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <span className="text-gray-700">{time}</span>
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                </div>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <Calendar className="w-5 h-5 text-gray-500" />
              <h4 className="font-medium text-gray-900">Duration</h4>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-700">{formatDuration(medicine.duration_days)}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleCalendarSync}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <Calendar className="w-5 h-5" />
            <span>Sync to Calendar</span>
          </button>
          
          <button
            onClick={() => {
              setShowDrugInfo(!showDrugInfo);
              if (!drugInfo) fetchDrugInfo();
            }}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
          >
            <Info className="w-5 h-5" />
            <span>{showDrugInfo ? 'Hide' : 'Show'} Drug Info</span>
          </button>
        </div>
      </div>

      {/* Drug Information */}
      {showDrugInfo && (
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          {loadingDrugInfo ? (
            <div className="flex items-center justify-center py-8">
              <div className="loading-spinner"></div>
              <span className="ml-3 text-gray-600">Loading drug information...</span>
            </div>
          ) : drugInfo ? (
            <div className="space-y-4">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Generic Name</h5>
                  <p className="text-sm text-gray-600">{drugInfo.generic_name || 'Not available'}</p>
                </div>
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Brand Name</h5>
                  <p className="text-sm text-gray-600">{drugInfo.brand_name || 'Not available'}</p>
                </div>
              </div>

              {/* Description */}
              {drugInfo.description && (
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Description</h5>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {drugInfo.description.length > 200 
                      ? `${drugInfo.description.substring(0, 200)}...` 
                      : drugInfo.description}
                  </p>
                </div>
              )}

              {/* Warnings */}
              {drugInfo.warnings && (
                <div>
                  <h5 className="font-medium text-gray-900 mb-2 flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-orange-500" />
                    <span>Warnings</span>
                  </h5>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {drugInfo.warnings.length > 150 
                      ? `${drugInfo.warnings.substring(0, 150)}...` 
                      : drugInfo.warnings}
                  </p>
                </div>
              )}

              {/* Side Effects */}
              {drugInfo.adverse_reactions && (
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Side Effects</h5>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {drugInfo.adverse_reactions.length > 150 
                      ? `${drugInfo.adverse_reactions.substring(0, 150)}...` 
                      : drugInfo.adverse_reactions}
                  </p>
                </div>
              )}

              {/* External Link */}
              <div className="pt-4 border-t border-gray-200">
                <a
                  href={`https://www.fda.gov/drugs/drug-approvals-and-databases/drugsfda-data-files`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 text-sm text-blue-600 hover:text-blue-700"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>View on FDA website</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <AlertTriangle className="w-8 h-8 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">Drug information not available</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MedicineCard; 