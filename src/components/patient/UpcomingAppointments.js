import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './UpcomingAppointments.css';
import { toast } from 'react-toastify';

function UpcomingAppointments({ patientProfile }) {
  const [appointments, setAppointments] = useState([]);
  const [appointmentDates, setAppointmentDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    if (patientProfile?.patientId) {
      fetchAppointments();
    }
  }, [patientProfile]);

  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`https://localhost:7000/api/Appointment/patient/${patientProfile.patientId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const upcomingAppts = response.data.filter(a => 
        a.status.toLowerCase() === 'booked' && 
        new Date(a.appointmentDate) >= new Date()
      );
      setAppointments(upcomingAppts);
      setAppointmentDates(upcomingAppts.map(a => a.appointmentDate.split('T')[0]));
    } catch (err) {
      console.error('Error fetching appointments:', err);
      toast.error('❌ Failed to load appointments.');
    }
  };

  const handleDateClick = (date) => {
    const hasAppointment = appointmentDates.includes(date);
    if (hasAppointment) {
      setSelectedDate(date);
    } else {
      toast.info('ℹ️ No appointments on this date.');
    }
  };

  const handleCancel = async (appointmentId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`https://localhost:7000/api/Appointment/cancel/patient/${appointmentId}`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.status === 200) {
        // Create notification for patient cancellation
        try {
          await axios.post(`https://localhost:7000/api/Notification/cancelled-by-patient?appointmentId=${appointmentId}`, {}, {
            headers: { Authorization: `Bearer ${token}` }
          });
        } catch (notificationError) {
          console.log('Notification creation failed:', notificationError);
          // Don't fail the cancellation if notification fails
        }
        
        toast.success('✅ Appointment cancelled.');
        fetchAppointments();
        setSelectedDate('');
      }
    } catch (err) {
      console.error('Error cancelling appointment:', err);
      toast.error('❌ Failed to cancel appointment.');
    }
  };

  const renderCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
      const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const hasAppointment = appointmentDates.includes(date);
      const isSelected = selectedDate === date;
      
      days.push(
        <div 
          key={day}
          className={`calendar-day ${hasAppointment ? 'has-appointment' : 'no-appointment'} ${isSelected ? 'selected' : ''}`}
          onClick={() => handleDateClick(date)}
        >
          {day}
        </div>
      );
    }
    
    return days;
  };

  const selectedAppointments = appointments.filter(a => 
    a.appointmentDate.startsWith(selectedDate)
  );

  return (
    <div className="upcoming-appointments-container">
      <h2>Upcoming Appointments</h2>
      
      <div className="calendar-container">
        <div className="calendar-header">
          <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}>
            ‹
          </button>
          <h3>{currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h3>
          <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}>
            ›
          </button>
        </div>
        
        <div className="calendar-weekdays">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="weekday">{day}</div>
          ))}
        </div>
        
        <div className="calendar-grid">
          {renderCalendar()}
        </div>
      </div>

      {selectedDate && selectedAppointments.length > 0 && (
        <div className="appointments-list">
          <h3>Appointments on {selectedDate}</h3>
          <table className="appointments-table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Time</th>
                <th>Concern</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {selectedAppointments.map((a, index) => (
                <tr key={index}>
                  <td>{a.doctorName}</td>
                  <td>{a.appointmentTime}</td>
                  <td>{a.concern}</td>
                  <td>
                    <button className="cancel-btn" onClick={() => handleCancel(a.appointmentId)}>
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default UpcomingAppointments;