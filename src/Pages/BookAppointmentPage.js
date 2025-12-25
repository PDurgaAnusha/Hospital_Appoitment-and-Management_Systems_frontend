import React, { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import SlotSelector from '../components/booking/SlotSelector';
import PatientDetailsForm from '../components/booking/PatientDetailsForm';
import ConfirmationMessage from '../components/booking/ConfirmationMessage';
import ModernCalendar from '../components/booking/ModernCalendar';
import './BookAppointment.css';

function BookAppointmentPage() {
  const { doctorId } = useParams();
  const { state } = useLocation(); // contains doctorId and locationName
  const { patientProfile } = useAuth();
  const locationName = state?.locationName || '';

  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showDetailsForm, setShowDetailsForm] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios
      .get('https://localhost:7000/api/Availability/with-names', {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then((response) => setSlots(response.data))
      .catch(() => setMessage('Unable to load slots, please try again.'));
  }, []);

  const filteredSlots = slots.filter((slot) => {
    const slotDate = slot.date?.split('T')[0];
    return (
      slot.status?.toLowerCase() === 'available' &&
      slot.doctorId === parseInt(doctorId) &&
      slot.locationName?.trim().toLowerCase() === locationName.trim().toLowerCase() &&
      selectedDate && slotDate === selectedDate
    );
  });

  const handleBooking = async (patientDetails) => {
    if (!selectedSlot) {
      setMessage('Selected slot not available, please choose another time.');
      return;
    }

    if (!patientProfile?.patientId) {
      setMessage('❌ Patient profile not found. Please complete your profile first.');
      return;
    }

    const payload = {
      appointmentId: 0,
      patientId: patientProfile.patientId, // Use logged-in patient ID
      doctorId: parseInt(doctorId),
      availabilityId: selectedSlot.availabilityId,
      appointmentDate: selectedSlot.date.split('T')[0],
      appointmentTime: selectedSlot.startTime,
      status: 0, // Booked status
      createdAt: new Date().toISOString(),
      concern: patientDetails.concern
    };

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('https://localhost:7000/api/Appointment/book', payload, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      setMessage('✅ Appointment booked successfully.');
      setSelectedSlot(null);
      setShowDetailsForm(false);
    } catch (error) {
      console.error('Booking error:', error);
      setMessage('❌ Unable to book appointment, please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <h2 className="form-title">Continue booking your appointment</h2>

      <ModernCalendar
        slots={slots}
        doctorId={doctorId}
        locationName={locationName}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
      />

      <SlotSelector
        slots={filteredSlots}
        setSelectedSlot={setSelectedSlot}
        setShowDetailsForm={setShowDetailsForm}
      />

      {showDetailsForm && (
        <PatientDetailsForm onSubmit={handleBooking} loading={loading} />
      )}

      <ConfirmationMessage message={message} />
    </div>
  );
}

export default BookAppointmentPage;