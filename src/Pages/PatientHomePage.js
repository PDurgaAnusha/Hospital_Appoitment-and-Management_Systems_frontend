import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './PatientHomePage.css';

const PatientHomePage = () => {
  const navigate = useNavigate();
  const { patientProfile } = useAuth();

  const handleBookNow = () => {
    navigate('/doctor-search');
  };

  return (
    <div className="patient-home">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Welcome to MedCare</h1>
          <p>Your trusted healthcare partner for quality medical services</p>
          <button onClick={handleBookNow} className="book-now-btn">
            Book Now
          </button>
        </div>
      </section>


    </div>
  );
};

export default PatientHomePage;