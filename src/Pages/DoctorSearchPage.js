import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import DoctorSearchFilters from '../components/doctor/DoctorSearchFilters';
import DoctorList from '../components/doctor/DoctorList';
import '../components/doctor/DoctorSearch.css';
import './PatientHomePage.css';

function DoctorSearchPage() {
  const { patientProfile, logout } = useAuth();
  const [filters, setFilters] = useState({ location: '', specialty: '' });
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!filters.location || !filters.specialty) {
      setError('Please select valid filter options.');
      setDoctors([]);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      
      // Handle mock token with sample data
      if (token && token.startsWith('mock-token-')) {
        const mockDoctors = [
          {
            doctorId: 1,
            name: 'Dr. John Smith',
            specialization: filters.specialty,
            experienceYears: 10,
            qualification: 'MBBS, MD',
            rating: 4.5,
            locations: [{ clinicName: 'City Hospital', address: filters.location }]
          },
          {
            doctorId: 2,
            name: 'Dr. Sarah Johnson',
            specialization: filters.specialty,
            experienceYears: 8,
            qualification: 'MBBS, MS',
            rating: 4.8,
            locations: [{ clinicName: 'Medical Center', address: filters.location }]
          }
        ];
        
        setTimeout(() => {
          setDoctors(mockDoctors);
          setLoading(false);
        }, 500);
        return;
      }
      
      const response = await fetch(
        `https://localhost:7000/api/Doctors/search/location-specialty?locationName=${filters.location}&specialty=${filters.specialty}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      if (!response.ok) throw new Error('Unable to load doctors, please try again later.');
      const data = await response.json();
      console.log('API Response - Doctors data:', data);
      
      if (data.length === 0) {
        setError('No doctors found for selected filters.');
      }
      setDoctors(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="app-container">
        <h2 className="form-title">Search for Trusted Doctors near You</h2>
        <DoctorSearchFilters filters={filters} setFilters={setFilters} onSearch={handleSearch} />
        {loading && <p className="message loading-indicator">Loading doctors...</p>}
        {error && <p className="message error">{error}</p>}
        <DoctorList doctors={doctors} locationName={filters.location} />
      </div>
    </div>
  );
}

export default DoctorSearchPage;