import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import './EditPatientProfile.css';

const EditPatientProfile = () => {
  const navigate = useNavigate();
  const { patientProfile, updatePatientProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [patient, setPatient] = useState({
    patientId: 0,
    userId: 0,
    name: '',
    phone: '',
    gender: 0,
    dob: '',
    address: ''
  });

  useEffect(() => {
    fetchPatientData();
  }, [patientProfile]);

  // Convert gender from enum string to integer for form (case-insensitive)
  const getGenderValue = (gender) => {
    if (gender === 0 || (typeof gender === 'string' && gender.toLowerCase() === 'male')) return 0;
    if (gender === 1 || (typeof gender === 'string' && gender.toLowerCase() === 'female')) return 1;
    if (gender === 2 || (typeof gender === 'string' && gender.toLowerCase() === 'other')) return 2;
    return 0;
  };

  const fetchPatientData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      // Try to get current patient using /current endpoint
      try {
        const patientResponse = await axios.get('https://localhost:7000/api/Patients/current', { headers });
        const existingPatient = patientResponse.data;
        
        if (existingPatient) {
          console.log('Edit form - Gender from API:', existingPatient.gender);
          setPatient({
            ...existingPatient,
            dob: new Date(existingPatient.dob).toISOString().split('T')[0],
            gender: getGenderValue(existingPatient.gender)
          });
          console.log('Edit form - Gender after conversion:', getGenderValue(existingPatient.gender));
        }
      } catch (error) {
        // Patient record doesn't exist, initialize with data from patientProfile or empty
        const userId = patientProfile?.userId;
        setPatient({
          patientId: 0,
          userId: userId || 0,
          name: patientProfile?.name || '',
          phone: patientProfile?.phone || '',
          gender: getGenderValue(patientProfile?.gender) || 0,
          dob: patientProfile?.dateOfBirth ? new Date(patientProfile.dateOfBirth).toISOString().split('T')[0] : '',
          address: patientProfile?.address || ''
        });
      }
    } catch (error) {
      console.error('Error fetching patient data:', error);
      // Initialize with empty data on error
      setPatient({
        patientId: 0,
        userId: patientProfile?.userId || 0,
        name: '',
        phone: '',
        gender: 0,
        dob: '',
        address: ''
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPatient(prev => ({
      ...prev,
      [name]: name === 'gender' ? parseInt(value) : value
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);

    try {
      const token = localStorage.getItem('token');
      const headers = { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      };
      
      // Check if patient record exists using /current endpoint
      let existingPatient = null;
      try {
        const patientResponse = await axios.get('https://localhost:7000/api/Patients/current', { headers });
        existingPatient = patientResponse.data;
        console.log('Found existing patient:', existingPatient);
      } catch (error) {
        console.log('No existing patient found, will create new:', error.response?.status);
      }

      if (existingPatient) {
        // Update existing patient - match exact Swagger format
        const updateData = {
          patientId: existingPatient.patientId,
          userId: existingPatient.userId,
          name: patient.name,
          phone: patient.phone,
          createdAt: existingPatient.createdAt,
          gender: parseInt(patient.gender),
          dob: new Date(patient.dob).toISOString(),
          address: patient.address
        };
        
        console.log('Updating patient with data:', updateData);
        const response = await axios.put(`https://localhost:7000/api/Patients/${existingPatient.patientId}`, updateData, { headers });
        console.log('Update response:', response.data);
      } else {
        // Create new patient record - backend will get userId from JWT token
        const patientData = {
          name: patient.name,
          phone: patient.phone,
          gender: parseInt(patient.gender),
          dob: new Date(patient.dob).toISOString(),
          address: patient.address
        };
        console.log('Creating new patient with data:', patientData);
        await axios.post('https://localhost:7000/api/Patients', patientData, { headers });
      }
      
      // Update the patient profile in AuthContext
      await updatePatientProfile();
      
      toast.success('Profile saved successfully!');
      
      // Add a small delay to ensure data is updated before navigation
      setTimeout(() => {
        navigate('/patient-profile');
      }, 500);
    } catch (error) {
      
      if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
        toast.error('Profile already exists. Please contact support.');
      } else {
        toast.error(`Error saving profile: ${error.response?.data?.message || error.message}`);
      }
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading patient data...</div>;
  }

  return (
    <div className="edit-patient-container">
      <div className="edit-patient-card">
        <h2>Edit Patient Profile</h2>
        
        <form onSubmit={handleUpdate} className="edit-form">
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={patient.name}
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
              value={patient.phone}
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
              value={patient.gender}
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
              value={patient.dob}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">Address</label>
            <textarea
              id="address"
              name="address"
              value={patient.address}
              onChange={handleInputChange}
              rows="3"
            />
          </div>

          <button 
            type="submit" 
            className="update-btn"
            disabled={updating}
          >
            {updating ? 'Updating...' : 'Update Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditPatientProfile;