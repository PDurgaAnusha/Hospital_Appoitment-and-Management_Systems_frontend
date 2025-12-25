import React, { useState } from 'react';
import DoctorSummary from './DoctorSummary';
import DoctorAppointmentSearch from './DoctorAppointmentSearch';
import ManageAvailability from './ManageAvailability';
import AddAvailability from './AddAvailability';
import { FaFacebookF, FaTwitter, FaLinkedinIn, FaInstagram } from 'react-icons/fa';
import './ScheduleManager.css';

function ScheduleManager({ doctorProfile }) {
  const [activeSection, setActiveSection] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  return (
    <div className="doctor-schedule-page">
      {/* Page Header */}
      <div className="page-header">
        <h1 className="page-title">Doctor Schedule Management</h1>
        <p className="page-subtitle">Manage your appointments and availability efficiently</p>
      </div>

      {/* Welcome Section - Now at Top */}
      {!activeSection && (
        <div className="welcome-section">
          <div className="welcome-content">
            <div className="welcome-animation">
              <div className="floating-icon">🏥</div>
            </div>
            <h2>Welcome to Schedule Management</h2>
            <p>Select an option below to get started with managing your schedule</p>
            <div className="welcome-features">
              <div className="feature">
                <span className="feature-icon">📊</span>
                <span>Track appointment statistics</span>
              </div>
              <div className="feature">
                <span className="feature-icon">📅</span>
                <span>Manage upcoming appointments</span>
              </div>
              <div className="feature">
                <span className="feature-icon">🛠️</span>
                <span>Set availability schedules</span>
              </div>
            </div>
            <div className="welcome-stats">
              <div className="stat-item">
                <div className="stat-number">24/7</div>
                <div className="stat-label">Available</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">100+</div>
                <div className="stat-label">Doctors</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">1000+</div>
                <div className="stat-label">Patients</div>
              </div>
            </div>
          </div>
          <div className="welcome-background">
            <div className="bg-shape shape-1"></div>
            <div className="bg-shape shape-2"></div>
            <div className="bg-shape shape-3"></div>
          </div>
        </div>
      )}

      {/* Action Cards - Now Below Welcome */}
      <div className="action-cards">
        <div
          className={`action-card ${activeSection === 'summary' ? 'active' : ''}`}
          onClick={() => setActiveSection('summary')}
        >
          <div className="card-icon">📊</div>
          <h3>No. of Appointments</h3>
          <p>View appointment statistics and summaries</p>
        </div>

        <div
          className={`action-card ${activeSection === 'appointments' ? 'active' : ''}`}
          onClick={() => setActiveSection('appointments')}
        >
          <div className="card-icon">📅</div>
          <h3>Upcoming Appointments</h3>
          <p>Manage and view your scheduled appointments</p>
        </div>

        <div
          className={`action-card ${activeSection === 'availability' ? 'active' : ''}`}
          onClick={() => setActiveSection('availability')}
        >
          <div className="card-icon">🛠️</div>
          <h3>Manage Availability</h3>
          <p>Set and update your available time slots</p>
        </div>
      </div>

      {/* Content Section */}
      <div className="content-section">
        {activeSection === 'summary' && (
          <div className="content-wrapper">
            <DoctorSummary doctorProfile={doctorProfile} />
          </div>
        )}
       
        {activeSection === 'appointments' && (
          <div className="content-wrapper">
            <DoctorAppointmentSearch doctorProfile={doctorProfile} />
          </div>
        )}
       
        {activeSection === 'availability' && (
          <div className="content-wrapper">
            <ManageAvailability doctorProfile={doctorProfile} />
           
            {/* Add Availability Section */}
            <div className="add-availability-section">
              <button
                className={`add-availability-btn ${showAddForm ? 'active' : ''}`}
                onClick={() => setShowAddForm(prev => !prev)}
              >
                {showAddForm ? '✖️ Close Add Form' : '➕ Add New Availability'}
              </button>
             
              {showAddForm && (
                <div className="add-form-container">
                  <AddAvailability doctorProfile={doctorProfile} />
                </div>
              )}
            </div>
          </div>
        )}
      </div>


    </div>
  );
}

export default ScheduleManager;