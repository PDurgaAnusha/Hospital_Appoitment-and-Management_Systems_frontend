import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaStar } from 'react-icons/fa';
import './CompletedAppointments.css';

function CompletedAppointments({ patientProfile }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (patientProfile?.patientId) {
      fetchCompletedAppointments();
    }
  }, [patientProfile]);

  const fetchCompletedAppointments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `https://localhost:7000/api/Appointment/patient/${patientProfile.patientId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // Filter for completed appointments (past date or status = 'Completed')
      const now = new Date();
      const completedAppts = response.data.filter(a => {
        const appointmentDateTime = new Date(`${a.appointmentDate}T${a.appointmentTime}`);
        return (
          a.status.toLowerCase() === 'completed' || 
          appointmentDateTime < now
        );
      });
      
      // Sort by date descending (most recent first)
      completedAppts.sort((a, b) => {
        const dateA = new Date(`${a.appointmentDate}T${a.appointmentTime}`);
        const dateB = new Date(`${b.appointmentDate}T${b.appointmentTime}`);
        return dateB - dateA;
      });
      
      console.log('Completed appointments:', completedAppts);
      console.log('First appointment data:', completedAppts[0]);
      setAppointments(completedAppts);
    } catch (err) {
      console.error('Error fetching completed appointments:', err);
      toast.error('Failed to load completed appointments.');
    } finally {
      setLoading(false);
    }
  };

  const handleRateDoctor = (doctorId, doctorName) => {
    alert(`Button clicked! DoctorId: ${doctorId}, DoctorName: ${doctorName}`);
    console.log('Navigating to rate doctor:', { doctorId, doctorName });
    
    if (!doctorId) {
      toast.error('Doctor ID not found. Cannot rate this appointment.');
      return;
    }
    
    // Save to localStorage as backup
    localStorage.setItem('ratingDoctorId', doctorId);
    localStorage.setItem('ratingDoctorName', doctorName);
    
    console.log('About to navigate to /rate-doctor');
    
    // Navigate to rating page with doctor info in state
    navigate('/rate-doctor', {
      state: { 
        doctorId: doctorId,
        doctorName: doctorName 
      }
    });
    
    console.log('Navigation called');
  };

  if (loading) {
    return <div className="loading">Loading completed appointments...</div>;
  }

  if (appointments.length === 0) {
    return (
      <div className="completed-appointments-container">
        <h2>Completed Appointments</h2>
        <div className="no-appointments">
          <p>No completed appointments yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="completed-appointments-container">
      <h2>Completed Appointments</h2>
      <p className="subtitle">Rate your experience with the doctors</p>
      
      <div className="appointments-grid">
        {appointments.map((appointment) => (
          <div key={appointment.appointmentId} className="appointment-card">
            <div className="appointment-header">
              <h3>Dr. {appointment.doctorName}</h3>
              <span className="appointment-date">
                {new Date(appointment.appointmentDate).toLocaleDateString()}
              </span>
            </div>
            
            <div className="appointment-details">
              <p><strong>Time:</strong> {appointment.appointmentTime}</p>
              <p><strong>Concern:</strong> {appointment.concern || 'General checkup'}</p>
              <p><strong>Status:</strong> <span className="status-completed">Completed</span></p>
            </div>
            
            <button 
              className="rate-btn"
              onClick={() => handleRateDoctor(appointment.doctorId, appointment.doctorName)}
            >
              <FaStar /> Rate Doctor
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CompletedAppointments;
