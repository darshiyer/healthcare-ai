import React from 'react';
import { Clock, Calendar, CheckCircle, AlertCircle } from 'lucide-react';

const ScheduleCard = ({ schedule }) => {
  const totalDoses = schedule.times.length * schedule.duration_days;
  const dosesPerDay = schedule.times.length;

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-blue-600 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white bg-opacity-20 rounded-lg">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Dosage Schedule</h3>
              <p className="text-green-100 text-sm">{schedule.medicine_name}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-white text-sm">
              <span className="font-medium">{dosesPerDay}</span> times per day
            </div>
            <div className="text-green-100 text-xs">
              {schedule.duration_days} days
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Details */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Daily Schedule */}
          <div>
            <h4 className="font-medium text-gray-900 mb-4 flex items-center space-x-2">
              <Clock className="w-5 h-5 text-gray-500" />
              <span>Daily Schedule</span>
            </h4>
            <div className="space-y-3">
              {schedule.times.map((time, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{time}</div>
                      <div className="text-sm text-gray-500">{schedule.dosage_amount}</div>
                    </div>
                  </div>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div>
            <h4 className="font-medium text-gray-900 mb-4 flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-gray-500" />
              <span>Summary</span>
            </h4>
            <div className="space-y-4">
              {/* Total Doses */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total Doses</span>
                  <span className="font-semibold text-gray-900">{totalDoses}</span>
                </div>
              </div>

              {/* Duration */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Duration</span>
                  <span className="font-semibold text-gray-900">
                    {schedule.duration_days} day{schedule.duration_days > 1 ? 's' : ''}
                  </span>
                </div>
              </div>

              {/* Frequency */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Frequency</span>
                  <span className="font-semibold text-gray-900">
                    {dosesPerDay} time{dosesPerDay > 1 ? 's' : ''} daily
                  </span>
                </div>
              </div>

              {/* Dosage Amount */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Dosage</span>
                  <span className="font-semibold text-gray-900">{schedule.dosage_amount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Important Notes */}
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <h5 className="font-medium text-yellow-800 mb-1">Important Notes</h5>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• Take medication at the exact times specified</li>
                <li>• Complete the full course of treatment</li>
                <li>• Contact your doctor if you miss a dose</li>
                <li>• Store medication as directed by your pharmacist</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Treatment Progress</span>
            <span className="text-sm text-gray-500">Day 1 of {schedule.duration_days}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(1 / schedule.duration_days) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScheduleCard; 