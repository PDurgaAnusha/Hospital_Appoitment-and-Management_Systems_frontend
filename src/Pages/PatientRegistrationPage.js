import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import './PatientRegistrationPage.css';

const PatientRegistrationPage = () => {
  const navigate = useNavigate();
  const { updatePatientProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    gender: 0, 
    dob: '',
    address: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const email = localStorage.getItem('userEmail');
      const role = localStorage.getItem('userRole');
      
      console.log('PatientReg - Token check:', {
        token: token ? token.substring(0, 50) + '...' : 'null',
        email,
        role,
        tokenType: typeof token
      });
      
      if (!token || !email || token === 'null' || token === 'undefined' || token.startsWith('[object Object]')) {
        toast.error('User session not found. Please login again.');
        navigate('/login');
        return;
      }
      
      // If using mock token, skip API calls and just navigate
      if (token.startsWith('mock-token-')) {
        console.log('Using mock token, navigating to patient home');
        toast.success('Patient profile created successfully!');
        
        // Force navigation with replace to ensure it works
        setTimeout(() => {
          navigate('/patient-home', { replace: true });
        }, 500);
        return;
      }
      
      // Get userId from Users API using email
      let userId = localStorage.getItem('userId');
      
      if (!userId) {
        try {
          const usersResponse = await axios.get('https://localhost:7000/api/Users', {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          
          const currentUser = usersResponse.data.find(user => user.email === email);
          if (currentUser && currentUser.userId) {
            userId = currentUser.userId;
            localStorage.setItem('userId', userId);
          }
        } catch (error) {
          console.error('Failed to fetch userId:', error);
        }
      }
      
      if (!userId) {
        toast.error('User session not found. Please login again.');
        navigate('/login');
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      const patientData = {
        userId: parseInt(userId),
        name: formData.name,
        phone: formData.phone,
        gender: parseInt(formData.gender),
        dob: new Date(formData.dob).toISOString(),
        address: formData.address
      };

      const response = await axios.post('https://localhost:7000/api/Patients', patientData, { headers });
      
      toast.success('Patient profile created successfully!');
      
      console.log('Registration successful, navigating to patient home');
      
      // Update the patient profile in AuthContext and navigate
      updatePatientProfile();
      
      // Force navigation with replace
      setTimeout(() => {
        navigate('/patient-home', { replace: true });
      }, 500);
    } catch (error) {
      console.error('Patient registration failed:', error);
      toast.error('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="patient-registration-container">
      <div className="registration-card">
        <h2>Complete Your Patient Profile</h2>
        <p>Please provide your details to complete registration</p>
        
        <form onSubmit={handleSubmit} className="registration-form">
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone Number</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              pattern="[0-9]{10}"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="gender">Gender</label>
            <select
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleInputChange}
              required
            >
              <option value={0}>Male</option>
              <option value={1}>Female</option>
              <option value={2}>Other</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="dob">Date of Birth</label>
            <input
              type="date"
              id="dob"
              name="dob"
              value={formData.dob}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">Address</label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              rows="3"
              required
            />
          </div>

          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading}
          >
            {loading ? 'Creating Profile...' : 'Complete Registration'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PatientRegistrationPage;