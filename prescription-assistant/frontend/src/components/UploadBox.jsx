import React, { useCallback, useState, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Image, X, CheckCircle, AlertCircle, Camera } from 'lucide-react';

const UploadBox = ({ onFileUpload, isLoading = false }) => {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError(null);
    
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.errors[0]?.code === 'file-too-large') {
        setError('File is too large. Please upload an image smaller than 10MB.');
      } else if (rejection.errors[0]?.code === 'file-invalid-type') {
        setError('Please upload a valid image file (JPEG, PNG, GIF, or BMP).');
      } else {
        setError('Invalid file. Please try again.');
      }
      return;
    }

    const file = acceptedFiles[0];
    if (file) {
      setUploadedFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
      
      // Call parent handler
      onFileUpload(file);
    }
  }, [onFileUpload]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.bmp']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false
  });

  const removeFile = () => {
    setUploadedFile(null);
    setPreview(null);
    setError(null);
  };

  const handleFileSelect = (file) => {
    setError(null);
    setUploadedFile(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
    
    // Call parent handler
    onFileUpload(file);
  };

  const handleCameraCapture = (event) => {
    const file = event.target.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleFileInput = (event) => {
    const file = event.target.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Upload Area */}
      <div
        {...getRootProps()}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 cursor-pointer ${
          isDragActive
            ? 'border-blue-400 bg-blue-50'
            : isDragReject
            ? 'border-red-400 bg-red-50'
            : 'border-gray-300 hover:border-gray-400 bg-white'
        } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input {...getInputProps()} disabled={isLoading} />
        
        {isLoading ? (
          <div className="flex flex-col items-center space-y-4">
            <div className="loading-spinner"></div>
            <p className="text-gray-600">Processing your prescription...</p>
          </div>
        ) : uploadedFile ? (
          <div className="flex flex-col items-center space-y-4">
            <CheckCircle className="w-12 h-12 text-green-500" />
            <div>
              <p className="text-lg font-medium text-gray-900">File uploaded successfully!</p>
              <p className="text-sm text-gray-500">{uploadedFile.name}</p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeFile();
              }}
              className="flex items-center space-x-2 px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
            >
              <X className="w-4 h-4" />
              <span>Remove</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-4">
            <div className={`p-4 rounded-full ${
              isDragActive ? 'bg-blue-100' : 'bg-gray-100'
            }`}>
              {isDragActive ? (
                <Upload className="w-8 h-8 text-blue-600" />
              ) : (
                <Image className="w-8 h-8 text-gray-400" />
              )}
            </div>
            
            <div>
              <p className="text-lg font-medium text-gray-900">
                {isDragActive ? 'Drop your prescription here' : 'Upload your prescription'}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Drag and drop an image, or use the buttons below
              </p>
            </div>
            
            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Image className="w-4 h-4" />
                <span>Choose File</span>
              </button>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  cameraInputRef.current?.click();
                }}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Camera className="w-4 h-4" />
                <span>Scan Now</span>
              </button>
            </div>
            
            <div className="text-xs text-gray-400">
              Supports: JPEG, PNG, GIF, BMP (max 10MB)
            </div>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="mt-4 flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-500" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Image Preview */}
      {preview && (
        <div className="mt-6">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Preview:</h3>
          <div className="relative inline-block">
            <img
              src={preview}
              alt="Prescription preview"
              className="max-w-full h-auto max-h-64 rounded-lg border border-gray-200 shadow-sm"
            />
            <div className="absolute top-2 right-2">
              <div className="bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                {uploadedFile?.size ? `${(uploadedFile.size / 1024 / 1024).toFixed(1)}MB` : ''}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      {!uploadedFile && !isLoading && (
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="text-sm font-medium text-blue-900 mb-2">Tips for best results:</h3>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• Ensure good lighting and clear handwriting</li>
            <li>• Take a photo from directly above the prescription</li>
            <li>• Make sure all text is clearly visible and readable</li>
            <li>• Avoid shadows or glare on the prescription</li>
          </ul>
        </div>
      )}

      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInput}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleCameraCapture}
        className="hidden"
      />
    </div>
  );
};

export default UploadBox; 