import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { toast } from 'react-toastify';
import './ManageAppointments.css';

function DoctorAppointmentSearch({ doctorProfile }) {
  const [selectedDate, setSelectedDate] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [statusMap, setStatusMap] = useState({});
  const [appointmentDates, setAppointmentDates] = useState([]);
  const [showCalendar, setShowCalendar] = useState(true);

  useEffect(() => {
    if (doctorProfile?.doctorId) {
      const token = localStorage.getItem('token');
      axios.get(`https://localhost:7000/api/Appointment/doctor/${doctorProfile.doctorId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => {
          const dates = res.data
            .filter(a => {
              const status = a.status || a.Status;
              return status && status.toLowerCase() === 'booked';
            })
            .map(a => {
              const appointmentDate = a.appointmentDate || a.AppointmentDate;
              return appointmentDate.split('T')[0];
            });
          setAppointmentDates([...new Set(dates)]);
        })
        .catch(err => {
          setAppointmentDates([]);
        });
    } else {
      setAppointmentDates([]);
    }
  }, [doctorProfile]);

  const handleSearch = () => {
    if (!doctorProfile?.doctorId || !selectedDate) {
      toast.error('❌ Please select a date.');
      return;
    }

    // Clear cache to get fresh data
    setAppointments([]);

    const selectedDateObj = new Date(selectedDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
   
    toast.dismiss();
    if (selectedDateObj < today) {
      toast.warning('⚠️ You selected a past date. Showing historical appointments.');
    }

    const token = localStorage.getItem('token');
    axios.get(`https://localhost:7000/api/Appointment/doctor/${doctorProfile.doctorId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (res.data && res.data.length > 0) {
          const filtered = res.data.filter(a => {
            const status = a.status || a.Status;
            const appointmentDate = a.appointmentDate || a.AppointmentDate;
            return status && status.toLowerCase() === 'booked' && appointmentDate.includes(selectedDate);
          });
         
          if (filtered.length === 0) {
            toast.info(`ℹ️ No booked appointments found for Dr. ${doctorProfile?.name} on ${selectedDate}.`);
          } else {
            toast.success(`✅ Found ${filtered.length} appointment(s) for Dr. ${doctorProfile?.name} on ${selectedDate}.`);
          }
          setAppointments(filtered);
        } else {
          toast.info(`ℹ️ No appointments found for Dr. ${doctorProfile?.name}.`);
          setAppointments([]);
        }
      })
      .catch(err => {
        // Check if it's a "no appointments found" message from backend
        if (err.response?.data?.error?.includes('No appointments found')) {
          toast.info(`ℹ️ No appointments found for Dr. ${doctorProfile?.name} on ${selectedDate}.`);
        } else if (err.response?.status === 404) {
          toast.error('❌ Doctor appointments endpoint not found. Check your backend API.');
        } else {
          toast.error('❌ Failed to load appointments.');
        }
        setAppointments([]);
      });
  };

  const handleEdit = (appointmentId) => {
    setEditingId(appointmentId);
    setStatusMap(prev => ({ ...prev, [appointmentId]: 'CancelledByDoctor' }));
  };

  const handleStatusChange = (appointmentId, newStatus) => {
    setStatusMap(prev => ({ ...prev, [appointmentId]: newStatus }));
  };

  const handleUpdate = (appointmentId) => {
    const newStatus = statusMap[appointmentId];
    if (newStatus !== 'CancelledByDoctor') {
      toast.error('❌ Only "Cancel by Doctor" is allowed.');
      return;
    }

    const appointment = appointments.find((a, idx) => {
      const id = a.appointmentId || a.AppointmentId;
      const tempId = id || `temp_${idx}_${a.patientName || a.PatientName}_${a.appointmentTime || a.AppointmentTime}`;
      return tempId === appointmentId;
    });
    
    if (!appointment) {
      toast.error('❌ Appointment not found.');
      return;
    }

    const token = localStorage.getItem('token');
    axios.put(`https://localhost:7000/api/Appointment/cancel/doctor/${appointmentId}`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (res.status === 200) {
          toast.success(`✅ Appointment cancelled by doctor for patient ${appointment.patientName || appointment.PatientName}.`);
          setAppointments(prev =>
            prev.filter((a, idx) => {
              const id = a.appointmentId || a.AppointmentId;
              const tempId = id || `temp_${idx}_${a.patientName || a.PatientName}_${a.appointmentTime || a.AppointmentTime}`;
              return tempId !== appointmentId;
            })
          );
          setEditingId(null);
          setStatusMap(prev => {
            const updated = { ...prev };
            delete updated[appointmentId];
            return updated;
          });
        } else {
          toast.error('❌ Unexpected response from server.');
        }
      })
      .catch(err => {
        const status = err.response?.status;
        const message = err.response?.data?.message || err.response?.data;
       
        if (status === 404) {
          toast.error('❌ Appointment not found or already cancelled.');
        } else if (status === 400) {
          toast.error('❌ Invalid appointment ID or cancellation not allowed.');
        } else if (status === 409) {
          toast.warning('⚠️ Appointment is already cancelled or completed.');
        } else if (status === 500) {
          toast.error('❌ Server error. Please try again later.');
        } else if (message) {
          toast.error(`❌ ${message}`);
        } else {
          toast.error('❌ Failed to cancel appointment. Please try again.');
        }
      });
  };

  const handleCancel = () => {
    setEditingId(null);
    setStatusMap(prev => {
      const updated = { ...prev };
      delete updated[editingId];
      return updated;
    });
    toast.info('ℹ️ Cancellation cancelled.');
  };

  return (
    <div className="manage-container">
      <h2>Upcoming Appointments - Dr. {doctorProfile?.name}</h2>

      {doctorProfile?.doctorId && (
        <div className="calendar-container">
          {!showCalendar && selectedDate && (
            <div className="calendar-toggle">
              <button className="calendar-btn" onClick={() => setShowCalendar(true)}>
                📅 {selectedDate}
              </button>
            </div>
          )}
          {showCalendar && (
            <>
              <Calendar
                onChange={(date) => {
                  const year = date.getFullYear();
                  const month = String(date.getMonth() + 1).padStart(2, '0');
                  const day = String(date.getDate()).padStart(2, '0');
                  const dateStr = `${year}-${month}-${day}`;
                  setSelectedDate(dateStr);
                  setShowCalendar(false);
                }}
                value={selectedDate ? new Date(selectedDate) : new Date()}
                tileClassName={({ date }) => {
                  const year = date.getFullYear();
                  const month = String(date.getMonth() + 1).padStart(2, '0');
                  const day = String(date.getDate()).padStart(2, '0');
                  const dateStr = `${year}-${month}-${day}`;
                  return appointmentDates.includes(dateStr) ? 'appointment-date' : null;
                }}
              />
            </>
          )}
          {selectedDate && (
            <div className="selected-date">
              <p>Selected: {selectedDate}</p>
              <button onClick={handleSearch}>Search</button>
            </div>
          )}
        </div>
      )}

      {appointments.length > 0 && (
        <>
          <table className="center-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Slot</th>
              <th>Concern</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((a, index) => {
              // Handle both camelCase and PascalCase
              const appointmentId = a.appointmentId || a.AppointmentId || `temp_${index}_${a.patientName || a.PatientName}_${a.appointmentTime || a.AppointmentTime}`;
              
              return (
                <tr key={index}>
                  <td>{a.patientName || a.PatientName}</td>
                  <td>{a.appointmentTime || a.AppointmentTime}</td>
                  <td>{a.concern || a.Concern}</td>
                  <td>
                    {editingId === appointmentId ? (
                      <select
                        value={statusMap[appointmentId]}
                        onChange={e => handleStatusChange(appointmentId, e.target.value)}
                      >
                        <option value="Booked">Booked</option>
                        <option value="CancelledByDoctor">Cancel by Doctor</option>
                      </select>
                    ) : (
                      a.status || a.Status
                    )}
                  </td>
                  <td>
                    {editingId === appointmentId ? (
                      <>
                        <button className="update" onClick={() => handleUpdate(appointmentId)}>
                          Update
                        </button>
                        <button className="delete" onClick={handleCancel}>
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button className="delete" onClick={() => handleEdit(appointmentId)}>
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </>
      )}
    </div>
  );
}

export default DoctorAppointmentSearch;