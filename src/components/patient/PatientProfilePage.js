import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import './PatientProfilePage.css';

const PatientProfilePage = () => {
  const navigate = useNavigate();
  const { patientProfile } = useAuth();
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ratings, setRatings] = useState([]);

  useEffect(() => {
    fetchPatientData();
  }, [patientProfile]);

  useEffect(() => {
    // Force refresh when component mounts
    fetchPatientData();
  }, []);

  const fetchPatientData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      if (!patientProfile?.patientId) {
        console.log('Patient profile not loaded yet, waiting...');
        setLoading(false);
        return;
      }
      
      try {
        // Use the new /current endpoint
        const patientResponse = await axios.get('https://localhost:7000/api/Patients/current', { headers });
        const patientData = patientResponse.data;
        
        if (patientData) {
          console.log('Found patient data:', patientData);
          console.log('Gender value from API:', patientData.gender);
          setPatient(patientData);
        }
      } catch (patientError) {
        console.log('Patient data not found:', patientError);
        setPatient(null);
      }

      try {
        console.log('Fetching appointments for patientId:', patientProfile.patientId);
        const appointmentsResponse = await axios.get(`https://localhost:7000/api/Appointment/patient/${patientProfile.patientId}`, { headers });
        console.log('Appointments fetched:', appointmentsResponse.data);
        
        const sortedAppointments = appointmentsResponse.data.sort((a, b) => 
          new Date(b.appointmentDate) - new Date(a.appointmentDate)
        );
        setAppointments(sortedAppointments);
      } catch (appointmentError) {
        console.error('Error fetching appointments:', appointmentError);
        toast.error('Failed to load appointment history');
        setAppointments([]);
      }
      
      try {
        const ratingsResponse = await axios.get('https://localhost:7000/api/Ratings', { headers });
        const patientRatings = ratingsResponse.data.filter(rating => 
          rating.patientId === patientProfile.patientId
        );
        setRatings(patientRatings);
      } catch (error) {
        setRatings([]);
      }
    } catch (error) {
      toast.error('Error fetching patient data');
    } finally {
      setLoading(false);
    }
  };

  const handleEditProfile = () => {
    navigate(`/edit-profile`);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB');
  };

  const getStatusDisplay = (status, appointmentDate) => {
    const today = new Date();
    const apptDate = new Date(appointmentDate);
    
    if (status.toLowerCase() === 'booked') {
      return apptDate < today ? 'Completed' : 'Booked';
    }
    if (status.toLowerCase() === 'completed') return 'Completed';
    if (status.toLowerCase() === 'cancelledbypatient') return 'Cancelled by You';
    if (status.toLowerCase() === 'cancelledbydoctor') return 'Cancelled by Doctor';
    return status;
  };

  const getStatusClass = (status, appointmentDate) => {
    const displayStatus = getStatusDisplay(status, appointmentDate);
    if (displayStatus === 'Completed') return 'completed';
    if (displayStatus === 'Booked') return 'booked';
    if (displayStatus.includes('Cancelled')) return 'cancelled';
    return 'default';
  };

  const handleRateDoctor = (doctorId, doctorName) => {
    console.log('Rating doctor:', { doctorId, doctorName });
    
    if (!doctorId) {
      toast.error('Doctor ID not found');
      return;
    }
    
    // Save to localStorage
    localStorage.setItem('ratingDoctorId', doctorId);
    localStorage.setItem('ratingDoctorName', doctorName || 'Doctor');
    
    // Navigate with state
    navigate('/rate-doctor', {
      state: { 
        doctorId: doctorId,
        doctorName: doctorName || 'Doctor'
      }
    });
  };

  const getRatingForDoctor = (doctorId) => {
    return ratings.find(rating => rating.doctorId === doctorId);
  };

  if (loading) {
    return <div className="loading">Loading patient data...</div>;
  }

  if (!patientProfile?.patientId) {
    return <div className="loading">Loading patient profile...</div>;
  }

  const getGenderText = (genderValue) => {
    console.log('Processing gender value:', genderValue, 'Type:', typeof genderValue);
    
    // Handle both enum string and integer values (case-insensitive)
    if (genderValue === 0 || genderValue === '0' || 
        (typeof genderValue === 'string' && genderValue.toLowerCase() === 'male')) return 'Male';
    if (genderValue === 1 || genderValue === '1' || 
        (typeof genderValue === 'string' && genderValue.toLowerCase() === 'female')) return 'Female';
    if (genderValue === 2 || genderValue === '2' || 
        (typeof genderValue === 'string' && genderValue.toLowerCase() === 'other')) return 'Other';
    
    console.log('Gender value not matched, returning N/A for:', genderValue);
    return 'N/A';
  };

  // Use patient API data with fallback to patientProfile data
  const displayPatient = {
    name: patient?.name || patientProfile?.name || 'N/A',
    phone: patient?.phone || patientProfile?.phone || 'N/A',
    gender: getGenderText(patient?.gender || patientProfile?.gender),
    dob: patient?.dob || patientProfile?.dateOfBirth || patientProfile?.dob || new Date().toISOString(),
    address: patient?.address || patientProfile?.address || 'N/A'
  };

  console.log('Display data:', { patient, patientProfile, displayPatient });

  if (!displayPatient && !loading) {
    return <div className="loading">Patient data not found. Please make sure you are logged in.</div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-content">
        <h1 className="welcome-heading">Hi, {displayPatient.name}</h1>
        
        <div className="details-section">
          <h2>My Details</h2>
          <div className="details-grid">
            <div className="detail-item">
              <label>Name</label>
              <span>{displayPatient.name}</span>
            </div>
            <div className="detail-item">
              <label>Phone Number</label>
              <span>{displayPatient.phone}</span>
            </div>
            <div className="detail-item">
              <label>Gender</label>
              <span>{displayPatient.gender}</span>
            </div>
            <div className="detail-item">
              <label>Date of Birth</label>
              <span>{formatDate(displayPatient.dob)}</span>
            </div>
            <div className="detail-item">
              <label>Address</label>
              <span>{displayPatient.address}</span>
            </div>
          </div>
          <div className="action-buttons">
            <button onClick={handleEditProfile} className="edit-profile-btn">
              Edit Profile
            </button>
          </div>
        </div>

        <div className="history-section">
          <h2>My History</h2>
          {appointments.length > 0 ? (
            <div className="appointments-table">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Doctor Name</th>
                    <th>Concern</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appointment, index) => {
                    const displayStatus = getStatusDisplay(appointment.status, appointment.appointmentDate);
                    const existingRating = getRatingForDoctor(appointment.doctorId);
                    
                    return (
                      <tr key={index}>
                        <td>{formatDate(appointment.appointmentDate)}</td>
                        <td>{appointment.doctorName}</td>
                        <td>{appointment.concern}</td>
                        <td className={`status ${getStatusClass(appointment.status, appointment.appointmentDate)}`}>
                          {displayStatus}
                        </td>
                        <td>
                          {displayStatus === 'Completed' && (
                            existingRating ? (
                              <span className="rated-message">
                                Rated {existingRating.value} by you
                              </span>
                            ) : (
                              <button 
                                className="rate-btn"
                                onClick={() => handleRateDoctor(appointment.doctorId, appointment.doctorName)}
                              >
                                Rate Us
                              </button>
                            )
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="no-appointments">No appointment history found</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientProfilePage;