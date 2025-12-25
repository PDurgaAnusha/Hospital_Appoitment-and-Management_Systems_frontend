import React, { useState } from 'react';
import axios from 'axios';
import { FaCamera, FaUpload, FaSpinner } from 'react-icons/fa';
import { toast } from 'react-toastify';
import './ImageUpload.css';

const ImageUpload = ({ doctorId, currentImage, onImageUpdate }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        toast.error('File size must be less than 5MB');
        return;
      }
      
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Please select a valid image file (JPEG, PNG, GIF)');
        return;
      }
      
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(file);
      toast.info('Image selected successfully');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select an image first');
      return;
    }
    
    if (!doctorId) {
      toast.error('Doctor ID not found. Please refresh the page');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Authentication token not found. Please login again');
        return;
      }
      
      const response = await axios.post(
        `https://localhost:7000/api/Doctors/${doctorId}/upload-image`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      if (response.status === 200) {
        console.log('Upload response:', response.data);
        toast.success('Image uploaded successfully!');
        setSelectedFile(null);
        setPreview(null);
        if (onImageUpdate) onImageUpdate();
      }
    } catch (error) {
      console.error('Upload error:', error);
      if (error.response?.status === 401) {
        toast.error('Authentication failed. Please login again');
      } else if (error.response?.status === 404) {
        toast.error('Upload endpoint not found. Please check backend');
      } else if (error.response?.status === 413) {
        toast.error('File too large. Please select a smaller image');
      } else if (error.response?.status === 415) {
        toast.error('Unsupported file type. Please select a valid image');
      } else if (error.code === 'NETWORK_ERROR') {
        toast.error('Network error. Please check your connection');
      } else {
        toast.error('Failed to upload image. Please try again');
      }
    } finally {
      setUploading(false);
    }
  };

  const getImageUrl = () => {
    if (preview) return preview;
    if (currentImage) {
      console.log('Current image path:', currentImage);
      return `https://localhost:7000${currentImage}`;
    }
    return null;
  };

  return (
    <div className="image-upload-container">
      <div className="profile-image-section">
        <div className="image-preview">
          {getImageUrl() ? (
            <img src={getImageUrl()} alt="Profile" className="profile-image" />
          ) : (
            <div className="no-image">
              <FaCamera size={40} />
              <span>No Image</span>
            </div>
          )}
        </div>
        
        <div className="upload-controls">
          <input
            type="file"
            id="image-input"
            accept="image/*"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
          <label htmlFor="image-input" className="select-btn">
            <FaCamera /> Select Image
          </label>
          
          {selectedFile && (
            <button 
              onClick={handleUpload} 
              disabled={uploading}
              className="upload-btn"
            >
              {uploading ? <FaSpinner className="spinning" /> : <FaUpload />}
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageUpload;