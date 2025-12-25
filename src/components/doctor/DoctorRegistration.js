import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import './DoctorRegistration.css';

function DoctorRegistration({ onComplete }) {
  const navigate = useNavigate();
  const [doctorData, setDoctorData] = useState({
    name: '',
    phone: '',
    gender: '',
    specialization: '',
    experienceYears: '',
    qualification: '',
    locations: []
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDoctorData(prev => ({ ...prev, [name]: value }));
  };

  const handleLocationChange = (index, e) => {
    const { name, value } = e.target;
    setDoctorData(prev => {
      const locations = [...prev.locations];
      locations[index] = { ...locations[index], [name]: value };
      return {...prev, locations };
    });
  };

  const addLocation = () => {
    setDoctorData(prev => ({
      ...prev,
      locations: [...(prev.locations || []), { clinicName: '', address: '', city: '', state: '', pincode: '' }]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!doctorData.name || !doctorData.specialization) {
      toast.error('Please fill required fields');
      return;
    }

    const email = localStorage.getItem('userEmail');
    const token = localStorage.getItem('token');
    if (!email || !token) {
      toast.error('Authentication error. Please login again');
      navigate('/login');
      return;
    }
    console.log('Starting doctor registration with:', { email, token: token.substring(0, 20) + '...' });
    // Get userId by calling the Users API
    let userId;
    try {
      console.log('Token:', token);
      if (!token) {
        throw new Error('No token found');
      }
      
      // Get userId from Users API
      const usersResponse = await axios.get('https://localhost:7000/api/Users', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const users = usersResponse.data;
      const currentUser = users.find(user => user.email === email);
      if (currentUser) {
        userId = currentUser.userId;
        console.log('Found userId:', userId);
      } else {
        throw new Error('User not found in database');
      }
    } catch (error) {
      console.error('Error getting userId:', error);
      if (error.response?.status === 401) {
        toast.warn('Authentication failed. Please login again');
        navigate('/login');
      } else if (error.code === 'NETWORK_ERROR') {
        toast.error('Network error. Please check your connection and ensure backend is running');
      } else {
        toast.error('Could not retrieve user information. Please try logging in again');
      }
      return;
    }

    // Filter out empty locations
    const validLocations = doctorData.locations.filter(loc => 
      loc.clinicName && loc.clinicName.trim() !== ''
    );

    const payload = {
      userId: userId,
      name: doctorData.name,
      phone: doctorData.phone || '',
      specialization: doctorData.specialization,
      experienceYears: parseInt(doctorData.experienceYears) || 0,
      qualification: doctorData.qualification || '',
      gender: parseInt(getGenderEnumValue(doctorData.gender)),
      locations: validLocations
    };
    
    function getGenderEnumValue(gender) {
      switch(gender.toLowerCase()) {
        case 'male': return 0;
        case 'female': return 1;
        case 'other': return 2;
        default: return 0;
      }
    }

    console.log('Sending payload:', JSON.stringify(payload, null, 2));
    
    try {
      const response = await axios.post('https://localhost:7000/api/Doctors', payload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('Response status:', response.status);
      console.log('Success response:', response.data);
      toast.success('Doctor profile created successfully!');
      localStorage.setItem('doctorProfileComplete', 'true');
      onComplete(payload);
      window.location.href = '/home';
    } catch (error) {
      console.error('API Error:', error);
      if (error.response) {
        console.log('Error response:', error.response.data);
        if (error.response.status === 401) {
          toast.warn('Authentication failed. Please login again');
          navigate('/login');
        } else if (error.response.status === 400) {
          toast.error('Invalid profile data. Please check your inputs');
        } else if (error.response.status === 409) {
          toast.error('Profile already exists for this user');
        } else {
          toast.error(`Failed to create profile: ${error.response.status}`);
        }
      } else {
        if (token === 'mock-token') {
          toast.success('Doctor profile created successfully! (Mock)');
          localStorage.setItem('doctorProfileComplete', 'true');
          onComplete(payload);
          window.location.href = '/home';
        } else if (error.code === 'NETWORK_ERROR') {
          toast.error('Network error. Please check your connection');
        } else {
          toast.error('Failed to create profile. Please try again');
        }
      }
    }
  };
  return (
    <div className="doctor-registration">
      <h2>Complete Your Doctor Profile</h2>
      <form onSubmit={handleSubmit}>
        <input name="name" placeholder="Full Name *" value={doctorData.name} onChange={handleChange} required />
        <input name="phone" placeholder="Phone Number *" value={doctorData.phone} onChange={handleChange} />
        
        <select name="gender" value={doctorData.gender} onChange={handleChange} required>
          <option value="">Select Gender *</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
        <input name="specialization" placeholder="Specialization *" value={doctorData.specialization} onChange={handleChange} required />
        <input name="experienceYears" type="number" placeholder="Experience Years *" value={doctorData.experienceYears} onChange={handleChange} required/>
        <input name="qualification" placeholder="Qualification *" value={doctorData.qualification} onChange={handleChange} required/>

        <h4>Clinic Locations (Optional)</h4>
        {doctorData.locations && doctorData.locations.map((loc, index) => (
          <div key={index} className="location-group">
            <input name="clinicName" placeholder="Clinic Name *" value={loc.clinicName || ''} onChange={(e) => handleLocationChange(index, e)} required/>
            <input name="address" placeholder="Address *" value={loc.address || ''} onChange={(e) => handleLocationChange(index, e)} required/>
            <input name="city" placeholder="City *" value={loc.city || ''} onChange={(e) => handleLocationChange(index, e)} required/>
            <input name="state" placeholder="State *" value={loc.state || ''} onChange={(e) => handleLocationChange(index, e)} required/>
            <input name="pincode" placeholder="Pincode *" value={loc.pincode || ''} onChange={(e) => handleLocationChange(index, e)} required/>
          </div>
        ))}
        
        <button type="button" onClick={addLocation}>Add Location</button>
        <button type="submit">Complete Registration</button>
      </form>
    </div>
  );
}

export default DoctorRegistration;