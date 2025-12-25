import React from 'react';
import { useNavigate } from 'react-router-dom';
import doctorImage from '../../assets/doctor.png';
import { FaCalendarAlt, FaUserMd, FaClipboardList, FaFacebookF, FaTwitter, FaLinkedinIn, FaInstagram } from 'react-icons/fa';

function DoctorDashboard({ doctorProfile }) {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      {/* Hero Section */}
      <div className="hero-section">
        <img src={doctorImage} alt="MedCare Hero" className="hero-image" />
        <div className="hero-overlay">
          <h2>Your Dashboard</h2>
          <p>Manage your appointments, patient records, and profile easily from one place.</p>
          <h1 className="animated-text">
            Welcome, {doctorProfile ? `Dr. ${doctorProfile.name}` : 'Doctor'}!
          </h1>
          {doctorProfile && (
            <div className="doctor-stats">
              <span className="specialization">{doctorProfile.specialization}</span>
              <span className="experience">{doctorProfile.experienceYears} years experience</span>
            </div>
          )}
          <span className="tagline">"Empowering healthcare, one click at a time"</span>

          {/* Action Buttons */}
          <div className="hero-buttons">
            <button className="hero-btn primary-btn" onClick={() => navigate('/schedule')}>
              <FaCalendarAlt /> Manage Schedule
            </button>
            <button className="hero-btn secondary-btn" onClick={() => navigate('/records')}>
              <FaClipboardList /> View Records
            </button>
            <button className="hero-btn tertiary-btn" onClick={() => navigate('/profile')}>
              <FaUserMd /> Update Profile
            </button>
          </div>
        </div>
      </div>


    </div>
  );
}

export default DoctorDashboard;