import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import MedCareLogo from '../../assets/medcare-logo.png';

const PatientNavbar = () => {
  const { patientProfile, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <Link to="/patient-home">
          <img src={MedCareLogo} alt="MedCare Logo" />
        </Link>
      </div>
      <div className="navbar-links">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/faq">FAQ</Link>
        <Link to="/patient-profile">Profile</Link>
        <Link to="/notifications">Notifications</Link>
        <button onClick={logout} className="logout-btn">Logout</button>
      </div>
    </nav>
  );
};

export default PatientNavbar;