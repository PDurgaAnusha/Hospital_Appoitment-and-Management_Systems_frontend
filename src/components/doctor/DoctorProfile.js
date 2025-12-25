import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaUser, FaPhone, FaGraduationCap, FaStethoscope, FaMapMarkerAlt, FaEdit, FaSave, FaPlus, FaTrash } from 'react-icons/fa';
import { toast } from 'react-toastify';
import ImageUpload from './ImageUpload';

function DoctorProfile({ doctorProfile }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    specialization: '',
    experienceYears: '',
    qualification: '',
    gender: '',
    locations: []
  });

  // Handle both enum string and integer values for gender
  const getGenderString = (gender) => {
    // Handle string values from backend
    if (typeof gender === 'string') {
      const lowerGender = gender.toLowerCase();
      if (lowerGender === 'male') return 'Male';
      if (lowerGender === 'female') return 'Female';
      if (lowerGender === 'other') return 'Other';
    }
    // Handle numeric values
    if (gender === 0 || gender === '0') return 'Male';
    if (gender === 1 || gender === '1') return 'Female';
    if (gender === 2 || gender === '2') return 'Other';
    return 'Male';
  };

  const getGenderEnumValue = (gender) => {
    switch(gender.toLowerCase()) {
      case 'male': return 0;
      case 'female': return 1;
      case 'other': return 2;
      default: return 0;
    }
  };

  useEffect(() => {
    if (doctorProfile) {
      console.log('👨‍⚕️ Doctor profile data:', doctorProfile);
      console.log('🏥 Profile locations:', doctorProfile.locations);
      console.log('🖼️ Profile image:', doctorProfile.profileImage);
      
      const genderString = getGenderString(doctorProfile.gender);
      
      const locations = doctorProfile.locations || [];
      console.log('📋 Setting form locations:', locations);
      
      setFormData({
        name: doctorProfile.name || '',
        phone: doctorProfile.phone || '',
        specialization: doctorProfile.specialization || '',
        experienceYears: doctorProfile.experienceYears || '',
        qualification: doctorProfile.qualification || '',
        gender: genderString,
        locations: locations
      });
    }
  }, [doctorProfile]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addLocation = () => {
    setFormData(prev => ({
      ...prev,
      locations: [...(prev.locations || []), { clinicName: '', address: '', city: '', state: '', pincode: '' }]
    }));
  };

  const removeLocation = async (index) => {
    const location = formData.locations[index];
    
    // If location has an ID, delete it from backend
    if (location.locationId) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`https://localhost:7000/api/Locations/${location.locationId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        toast.success('Location deleted successfully!');
      } catch (error) {
        console.error('Failed to delete location:', error);
        toast.error('Failed to delete location');
        return; // Don't remove from UI if backend delete failed
      }
    }
    
    // Remove from UI
    setFormData(prev => ({
      ...prev,
      locations: prev.locations.filter((_, i) => i !== index)
    }));
  };

  const handleLocationChange = (index, field, value) => {
    setFormData(prev => {
      const locations = [...prev.locations];
      locations[index] = { ...locations[index], [field]: value };
      return { ...prev, locations };
    });
  };

  const handleSave = async () => {
    const token = localStorage.getItem('token');
    
    if (!doctorProfile?.doctorId) {
      toast.error('Doctor ID not found. Please refresh the page');
      return;
    }
    


    // Filter out empty locations
    const validLocations = (formData.locations || []).filter(loc => 
      loc.clinicName && loc.clinicName.trim() !== ''
    );

    const genderValue = getGenderEnumValue(formData.gender);
    console.log('Gender string:', formData.gender);
    console.log('Gender enum value:', genderValue);
    
    const payload = {
      doctorId: doctorProfile.doctorId,
      userId: doctorProfile.userId,
      name: formData.name,
      phone: formData.phone || '',
      gender: genderValue,
      specialization: formData.specialization,
      experienceYears: parseInt(formData.experienceYears) || 0,
      qualification: formData.qualification || '',
      locations: validLocations
    };
    
    console.log('🔄 Saving doctor profile...');
    console.log('📋 Payload:', JSON.stringify(payload, null, 2));

    try {
      // Update doctor basic info (without locations)
      const doctorPayload = {
        doctorId: payload.doctorId,
        userId: payload.userId,
        name: payload.name,
        phone: payload.phone,
        gender: payload.gender,
        specialization: payload.specialization,
        experienceYears: payload.experienceYears,
        qualification: payload.qualification
      };
      
      console.log('=== UPDATE REQUEST ===');
      console.log('Sending update payload:', JSON.stringify(doctorPayload, null, 2));
      console.log('Gender being sent:', doctorPayload.gender, 'Type:', typeof doctorPayload.gender);
      
      const updateResponse = await axios.put(`https://localhost:7000/api/Doctors/${doctorProfile.doctorId}`, doctorPayload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('=== UPDATE RESPONSE ===');
      console.log('✅ Doctor update successful:', updateResponse.data);
      console.log('Response gender value:', updateResponse.data.gender);
      console.log('Response status:', updateResponse.status);
      
      // Handle locations separately - only add NEW locations
      if (validLocations.length > 0) {
        try {
          // Get existing locations
          const existingResponse = await axios.get(`https://localhost:7000/api/Locations/doctor/${doctorProfile.doctorId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          const existingLocations = existingResponse.data || [];
          console.log('📍 Existing locations:', existingLocations);
          
          // Find new locations (ones without LocationId)
          const newLocations = validLocations.filter(loc => !loc.locationId);
          console.log('🆕 New locations to add:', newLocations);
          
          // Add only new locations
          for (const location of newLocations) {
            const locationPayload = {
              doctorId: doctorProfile.doctorId,
              clinicName: location.clinicName,
              address: location.address || '',
              city: location.city,
              state: location.state || '',
              pincode: location.pincode || ''
            };
            
            console.log('➕ Adding location:', locationPayload);
            
            await axios.post('https://localhost:7000/api/Locations', locationPayload, {
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              }
            });
          }
          
          console.log('✅ Locations updated successfully');
        } catch (locationError) {
          console.error('❌ Location update failed:', locationError);
          toast.warning('Profile updated but locations may not have saved properly.');
        }
      }
      
      toast.success('Profile updated successfully!');
      setIsEditing(false);
      
      // Update the doctorProfile data directly instead of reloading
      // This ensures the UI shows the updated data immediately
      if (doctorProfile) {
        doctorProfile.name = formData.name;
        doctorProfile.phone = formData.phone;
        doctorProfile.specialization = formData.specialization;
        doctorProfile.experienceYears = parseInt(formData.experienceYears) || 0;
        doctorProfile.qualification = formData.qualification;
        doctorProfile.gender = getGenderEnumValue(formData.gender);
      }
      
    } catch (error) {
      console.error('❌ Update failed:', error);
      console.error('📄 Error response:', error.response?.data);
      
      if (error.response?.status === 400) {
        toast.error('Invalid data. Check console for details.');
      } else {
        toast.error('Update failed. Please try again.');
      }
    }
  };

  const handleDelete = async () => {
    if (!doctorProfile?.doctorId) {
      toast.error('Doctor ID not found. Please refresh the page');
      return;
    }
    
    if (window.confirm('Are you sure you want to delete your profile?')) {
      try {
        const token = localStorage.getItem('token');
        console.log('Deleting doctor with ID:', doctorProfile.doctorId);
        
        const deleteResponse = await axios.delete(`https://localhost:7000/api/Doctors/${doctorProfile.doctorId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        console.log('Delete response status:', deleteResponse.status);
        console.log('Delete success response:', deleteResponse.data);
        toast.success('Profile deleted successfully!');
        localStorage.removeItem('doctorProfileComplete');
        setTimeout(() => {
          window.location.href = '/doctor-registration';
        }, 1000);
      } catch (error) {
        console.error('API Error:', error);
        if (error.response) {
          console.error('Delete error:', error.response.data);
          if (error.response.status === 401) {
            toast.error('Authentication failed. Please login again');
          } else if (error.response.status === 404) {
            toast.error('Profile not found or already deleted');
          } else if (error.response.status === 403) {
            toast.error('You do not have permission to delete this profile');
          } else {
            toast.error(`Failed to delete profile: ${error.response.status}`);
          }
        } else if (error.code === 'NETWORK_ERROR') {
          toast.error('Network error. Please check your connection');
        } else {
          toast.error('Delete failed. Please try again');
        }
      }
    }
  };

  if (!doctorProfile) {
    return (
      <div className="profile-container">
        <div className="no-profile">
          <h2>No Profile Found</h2>
          <p>Please complete your doctor registration first.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <ImageUpload 
          doctorId={doctorProfile?.doctorId}
          currentImage={doctorProfile?.profileImage}
          onImageUpdate={() => {
            console.log('Image updated, reloading...');
            setTimeout(() => {
              window.location.reload();
            }, 3000);
          }}
        />
        <div className="profile-title">
          <h1>Dr. {doctorProfile.name}</h1>
          <p>{doctorProfile.specialization}</p>
        </div>
        <div className="profile-actions">
          <button 
            className={`edit-btn ${isEditing ? 'save-btn' : ''}`}
            onClick={isEditing ? handleSave : () => setIsEditing(true)}
          >
            {isEditing ? <><FaSave /> Save</> : <><FaEdit /> Edit Profile</>}
          </button>
          <button className="delete-btn" onClick={handleDelete}>
            <FaTrash /> Delete Profile
          </button>
        </div>
      </div>

      <div className="profile-content">
        <div className="profile-section">
          <h3>Personal Information</h3>
          <div className="info-grid">
            <div className="info-item">
              <FaUser className="info-icon" />
              <label>Full Name</label>
              {isEditing ? (
                <input name="name" value={formData.name} onChange={handleChange} />
              ) : (
                <span>{doctorProfile.name}</span>
              )}
            </div>
            
            <div className="info-item">
              <FaPhone className="info-icon" />
              <label>Phone</label>
              {isEditing ? (
                <input name="phone" value={formData.phone} onChange={handleChange} />
              ) : (
                <span>{doctorProfile.phone || 'Not provided'}</span>
              )}
            </div>

            <div className="info-item">
              <FaStethoscope className="info-icon" />
              <label>Specialization</label>
              {isEditing ? (
                <input name="specialization" value={formData.specialization} onChange={handleChange} />
              ) : (
                <span>{doctorProfile.specialization}</span>
              )}
            </div>

            <div className="info-item">
              <FaGraduationCap className="info-icon" />
              <label>Qualification</label>
              {isEditing ? (
                <input name="qualification" value={formData.qualification} onChange={handleChange} />
              ) : (
                <span>{doctorProfile.qualification || 'Not provided'}</span>
              )}
            </div>

            <div className="info-item">
              <label>Experience</label>
              {isEditing ? (
                <input name="experienceYears" type="number" value={formData.experienceYears} onChange={handleChange} />
              ) : (
                <span>{doctorProfile.experienceYears} years</span>
              )}
            </div>

            <div className="info-item">
              <label>Gender</label>
              {isEditing ? (
                <select name="gender" value={formData.gender} onChange={handleChange}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              ) : (
                <span>{getGenderString(doctorProfile.gender)}</span>
              )}
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h3>Clinic Locations</h3>
          {isEditing ? (
            <div>
              {formData.locations && formData.locations.length > 0 ? (
                formData.locations.map((location, index) => (
                  <div key={index} className="location-edit">
                    <input 
                      placeholder="Clinic Name" 
                      value={location.clinicName || ''} 
                      onChange={(e) => handleLocationChange(index, 'clinicName', e.target.value)} 
                    />
                    <input 
                      placeholder="Address" 
                      value={location.address || ''} 
                      onChange={(e) => handleLocationChange(index, 'address', e.target.value)} 
                    />
                    <input 
                      placeholder="City" 
                      value={location.city || ''} 
                      onChange={(e) => handleLocationChange(index, 'city', e.target.value)} 
                    />
                    <input 
                      placeholder="State" 
                      value={location.state || ''} 
                      onChange={(e) => handleLocationChange(index, 'state', e.target.value)} 
                    />
                    <input 
                      placeholder="Pincode" 
                      value={location.pincode || ''} 
                      onChange={(e) => handleLocationChange(index, 'pincode', e.target.value)} 
                    />
                    <button 
                      type="button" 
                      onClick={() => removeLocation(index)}
                      style={{background: '#dc2626', color: 'white', padding: '0.5rem', borderRadius: '4px', border: 'none', cursor: 'pointer'}}
                    >
                      {location.locationId ? 'Delete' : 'Remove'}
                    </button>
                  </div>
                ))
              ) : (
                <p>No locations added yet.</p>
              )}
              <button type="button" onClick={addLocation}><FaPlus /> Add Location</button>
            </div>
          ) : (
            <div className="locations-list">
              {doctorProfile.locations && doctorProfile.locations.length > 0 ? (
                doctorProfile.locations.map((location, index) => (
                  <div key={index} className="location-item">
                    <FaMapMarkerAlt className="location-icon" />
                    <div>
                      <h4>{location.clinicName}</h4>
                      <p>{location.address}, {location.city}, {location.state} - {location.pincode}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p>No locations added yet.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DoctorProfile;