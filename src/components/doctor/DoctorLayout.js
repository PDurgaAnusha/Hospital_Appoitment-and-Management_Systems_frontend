import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import MedCareLogo from '../../assets/medcare-logo.png';
import Footer from '../common/Footer';

const DoctorLayout = () => {
  const { doctorProfile, logout } = useAuth();

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-logo">
          <Link to="/home">
            <img src={MedCareLogo} alt="MedCare Logo" />
          </Link>
        </div>
        <div className="navbar-links">
          <Link to="/schedule">Schedule</Link>
          <Link to="/records">Records</Link>
          <Link to="/profile">Profile</Link>
          {doctorProfile && (
            <span className="doctor-info">
              Dr. {doctorProfile.name}
            </span>
          )}
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default DoctorLayout;