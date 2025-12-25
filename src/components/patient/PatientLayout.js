import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import MedCareLogo from '../../assets/medcare-logo.png';
import Footer from '../common/Footer';
import './PatientLayout.css';

function PatientLayout() {
  const { patientProfile, logout } = useAuth();

  return (
    <div className="layout-wrapper">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-logo">
          <Link to="/patient-home">
            <img src={MedCareLogo} alt="MedCare Logo" />
          </Link>
        </div>
        <div className="navbar-links">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/patient-profile">Profile</Link>
          <Link to="/notifications">Notifications</Link>
          <Link to="/faq">FAQ</Link>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </nav>

      {/* Page Content */}
      <div className="layout-content">
        <Outlet />
      </div>

      <Footer />
    </div>
  );
}

export default PatientLayout;