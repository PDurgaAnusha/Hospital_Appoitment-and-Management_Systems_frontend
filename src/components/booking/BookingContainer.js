import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import DoctorInfo from './DoctorInfo';
import PatientInfo from './PatientInfo';
import BookingForm from './BookingForm';

const BookingContainer = () => {
  const { doctorId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { patientProfile } = useAuth();

  const [doctor, setDoctor] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedAvailability, setSelectedAvailability] = useState(null);
  const [concern, setConcern] = useState('');
  const [loading, setLoading] = useState(false);

  const doctorInfo = state || {};

  useEffect(() => {
    if (doctorId) {
      fetchDoctorDetails();
      if (selectedDate) {
        fetchAvailableSlots();
      }
    }
  }, [doctorId, selectedDate]);

  const fetchDoctorDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`https://localhost:7000/api/Doctors/${doctorId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDoctor(response.data);
    } catch (error) {
      console.error('Error fetching doctor details:', error);
      toast.error('Failed to load doctor details');
    }
  };

  const fetchAvailableSlots = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('https://localhost:7000/api/Availability', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const allAvailability = response.data || [];
      console.log('All availability data:', allAvailability);
      console.log('Selected date:', selectedDate);
      console.log('Doctor ID:', doctorId);
      
      const doctorAvailability = allAvailability.filter(slot => {
        console.log('Checking slot:', slot);
        console.log('Slot doctorId:', slot.doctorId, 'Target doctorId:', parseInt(doctorId));
        console.log('Slot date:', slot.date, 'Selected date:', selectedDate);
        console.log('Slot status:', slot.status);
        
        // Handle different date formats - backend uses yyyy-mm-dd
        let slotDate;
        if (slot.date.includes('T')) {
          // If datetime format, extract date part
          slotDate = slot.date.split('T')[0];
        } else {
          // If already in yyyy-mm-dd format
          slotDate = slot.date;
        }
        
        console.log('Normalized slot date:', slotDate, 'Target date:', selectedDate);
        
        const doctorMatch = slot.doctorId === parseInt(doctorId);
        const dateMatch = slotDate === selectedDate;
        const statusMatch = slot.status && (slot.status.toLowerCase() === 'available' || slot.status.toLowerCase() === 'unavailable');
        
        console.log('Doctor match:', doctorMatch, 'Date match:', dateMatch, 'Status match:', statusMatch);
        
        return doctorMatch && dateMatch && statusMatch;
      });
      
      console.log('Filtered available slots for doctor:', doctorAvailability);
      setAvailableSlots(doctorAvailability);
    } catch (error) {
      console.error('Error fetching available slots:', error);
      setAvailableSlots([]);
    }
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    
    if (!selectedDate || !selectedAvailability || !concern.trim()) {
      toast.error('Please fill all required fields');
      return;
    }

    if (!patientProfile?.patientId) {
      toast.error('Patient profile not found. Please complete your profile first.');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');

      const appointmentData = {
        doctorId: parseInt(doctorId),
        patientId: patientProfile.patientId,
        availabilityId: selectedAvailability.availabilityId,
        appointmentDate: selectedDate,
        appointmentTime: selectedAvailability.startTime,
        concern: concern.trim(),
        status: 0
      };

      console.log('Booking appointment:', appointmentData);

      const response = await axios.post('https://localhost:7000/api/Appointment/book', appointmentData, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });

      toast.success('Appointment booked successfully!');
      
      try {
        await axios.post(`https://localhost:7000/api/Notification/booked?appointmentId=${response.data.appointmentId}`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (notifError) {
        console.log('Notification creation failed:', notifError);
      }

      setTimeout(() => {
        navigate('/upcoming-appointments');
      }, 2000);

    } catch (error) {
      console.error('Booking failed:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      if (error.response?.status === 400) {
        toast.error('Invalid booking data. Please check your inputs.');
      } else if (error.response?.status === 409) {
        toast.error('This time slot is no longer available. Please select another time.');
      } else if (error.response?.status === 500) {
        toast.error('Server error occurred. Please try again later.');
      } else {
        toast.error('Failed to book appointment. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  if (!patientProfile) {
    return (
      <div className="error-message">
        <h2>Profile Required</h2>
        <p>Please complete your patient profile before booking appointments.</p>
      </div>
    );
  }

  return (
    <div className="booking-card">
      <h1>Book Appointment</h1>
      
      <DoctorInfo doctor={doctor} locationName={doctorInfo.locationName} />
      <PatientInfo patientProfile={patientProfile} />
      
      <BookingForm
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        availableSlots={availableSlots}
        selectedAvailability={selectedAvailability}
        setSelectedAvailability={setSelectedAvailability}
        concern={concern}
        setConcern={setConcern}
        loading={loading}
        onSubmit={handleBookAppointment}
        onCancel={handleCancel}
      />
    </div>
  );
};

export default BookingContainer;