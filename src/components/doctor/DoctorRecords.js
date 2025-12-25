import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaCalendarAlt, FaCheckCircle, FaClock, FaUser, FaStethoscope, FaCalendarCheck } from 'react-icons/fa';
import '../../Pages/RecordPage/RecordPage.css';

function DoctorRecords({ doctorProfile }) {
  const [summary, setSummary] = useState({});
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (doctorProfile?.doctorId) {
      fetchData();
    } else if (doctorProfile === null) {
      setLoading(false);
    }
  }, [doctorProfile]);

  // Auto-refresh data every 30 seconds
  useEffect(() => {
    if (doctorProfile?.doctorId) {
      const interval = setInterval(() => {
        fetchData();
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [doctorProfile]);

  const fetchData = async () => {
    if (!doctorProfile?.doctorId) {
      setError('Doctor profile not found. Please complete your profile first.');
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('token');
    
    try {
      setLoading(true);
      setError(''); // Clear any previous errors
      
      // Fetch daily summary
      const summaryResponse = await axios.get(`https://localhost:7000/api/Appointment/doctor/summary/${doctorProfile.doctorId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      // Fetch appointments
      const appointmentsResponse = await axios.get(`https://localhost:7000/api/Appointment/doctor/${doctorProfile.doctorId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const appointmentsData = appointmentsResponse.data;
      // Filter today's appointments
      const today = new Date().toDateString();
      const todaysAppointments = appointmentsData.filter(apt => {
        const aptDate = new Date(apt.appointmentDate).toDateString();
        return aptDate === today;
      });
      
      // Calculate correct summary from actual appointments
      const calculatedSummary = {
        totalAppointments: todaysAppointments.length,
        completedAppointments: todaysAppointments.filter(apt => apt.status === 'Completed').length,
        remainingAppointments: todaysAppointments.filter(apt => apt.status === 'Booked').length
      };
      
      setSummary(calculatedSummary);
      setAppointments(todaysAppointments);

    } catch (error) {
      console.error('API Error:', error);
      
      // Check if it's a real connection error or just no data
      if (error.response) {
        // Backend responded with error
        if (error.response.status === 404) {
          // No appointments found - this is normal
          setSummary({ totalAppointments: 0, completedAppointments: 0, remainingAppointments: 0 });
          setAppointments([]);
          setError(''); // Clear error
        } else {
          setError('Unable to load appointments. Please try again.');
          setSummary({});
          setAppointments([]);
        }
      } else {
        // Network error - backend not reachable
        setError('Backend connection failed. Please check your connection.');
        setSummary({});
        setAppointments([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    const time = new Date(`1970-01-01T${timeString}`);
    return time.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'booked': return '#667eea';
      case 'completed': return '#28a745';
      case 'cancelledbydoctor':
      case 'cancelledbypatient': return '#dc3545';
      default: return '#6c757d';
    }
  };

  if (loading) {
    return (
      <div className="records-container">
        <div className="loading-state">
          <FaStethoscope className="loading-icon" />
          <p>Loading appointment records...</p>
        </div>
      </div>
    );
  }

  if (!doctorProfile) {
    return (
      <div className="records-container">
        <div className="loading-state">
          <p>Please complete your doctor profile first to view records.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="records-container">
      <div className="records-header">
        <h1>
          <FaCalendarCheck className="header-icon" />
          Appointment Records
        </h1>
        <p>Today's appointment summary and patient details</p>
        <button 
          onClick={fetchData} 
          className="refresh-btn"
          disabled={loading}
        >
          🔄 Refresh Data
        </button>
      </div>

      {error && error.trim() !== '' && (
        <div className="error-message">
          <p>{error}</p>
        </div>
      )}

      {/* Daily Summary Cards */}
      <div className="summary-section">
        <div className="summary-card total">
          <FaCalendarAlt className="card-icon" />
          <div className="card-content">
            <h3>Total Appointments</h3>
            <p className="card-number">{summary.totalAppointments || 0}</p>
            <span className="card-label">Today</span>
          </div>
        </div>

        <div className="summary-card completed">
          <FaCheckCircle className="card-icon" />
          <div className="card-content">
            <h3>Completed</h3>
            <p className="card-number">{summary.completedAppointments || 0}</p>
            <span className="card-label">Finished</span>
          </div>
        </div>

        <div className="summary-card remaining">
          <FaClock className="card-icon" />
          <div className="card-content">
            <h3>Remaining</h3>
            <p className="card-number">{summary.remainingAppointments || 0}</p>
            <span className="card-label">Pending</span>
          </div>
        </div>
      </div>

      {/* Patient Details Table */}
      <div className="appointments-section">
        <h2>
          <FaUser className="section-icon" />
          Today's Patient Details
        </h2>
        
        <div className="table-container">
          <table className="appointments-table">
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>Concern</th>
                <th>Time Slot</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length > 0 ? (
                appointments.map((appointment, index) => (
                  <tr key={index}>
                    <td>
                      <div className="patient-info">
                        <FaUser className="patient-icon" />
                        <span>{appointment.patientName || 'N/A'}</span>
                      </div>
                    </td>
                    <td>
                      <span className="concern-text">
                        {appointment.concern || 'No concern specified'}
                      </span>
                    </td>
                    <td>
                      <span className="time-slot">
                        {formatTime(appointment.appointmentTime)}
                      </span>
                    </td>
                    <td>
                      <span 
                        className="status-badge"
                        style={{ backgroundColor: getStatusColor(appointment.status) }}
                      >
                        {appointment.status || 'Unknown'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="no-appointments">
                    <FaCalendarAlt className="empty-icon" />
                    <span>No appointments scheduled for today</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default DoctorRecords;