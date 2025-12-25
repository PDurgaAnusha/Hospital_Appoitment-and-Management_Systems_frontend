import React from 'react';
import { useNavigate } from 'react-router-dom';
import MedCareLogo from '../assets/medcare-logo.png';
import './LandingPage.css';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      {/* Visitor Navbar */}
      <nav className="visitor-navbar">
        <div className="navbar-container">
          <div className="navbar-logo">
            <img src={MedCareLogo} alt="MedCare Logo" className="logo-image" />
          </div>
          <div className="navbar-buttons">
            <button onClick={() => navigate('/login')} className="login-btn">
              Login
            </button>
            <button onClick={() => {
              console.log('Sign Up button clicked');
              navigate('/register');
            }} className="signup-btn">
              Sign Up
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Your Health, Our Priority</h1>
          <p className="hero-subtitle">
            Search, compare, and book appointments with trusted doctors easily.
          </p>
          <div className="hero-buttons">
            <button onClick={() => {
              console.log('Get Started button clicked');
              navigate('/register');
            }} className="get-started-btn">
              Get Started
            </button>
            <button className="learn-more-btn">
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <p>&copy; 2024 MedCare. All rights reserved.</p>
          <div className="footer-links">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Contact Us</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;