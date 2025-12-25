import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { toast } from 'react-toastify';
import './DoctorSummary.css';

function DoctorSummary({ doctorProfile }) {
  const [selectedDate, setSelectedDate] = useState('');
  const [summary, setSummary] = useState(null);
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

  const formatDateToMMDDYYYY = (dateStr) => {
    const date = new Date(dateStr);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}-${day}-${year}`;
  };

  const formatDateForAPI = (dateStr) => {
    // Convert YYYY-MM-DD to MM-DD-YYYY for the API
    const [year, month, day] = dateStr.split('-');
    return `${month}-${day}-${year}`;
  };

  const handleFetchSummary = () => {
    if (!doctorProfile?.doctorId) {
      toast.error('❌ Doctor profile not found. Please complete your profile first.');
      setSummary(null);
      return;
    }
    if (!selectedDate) {
      toast.error('❌ Please select a date.');
      setSummary(null);
      return;
    }

    // Clear cache to get fresh data
    setSummary(null);

    const selectedDateObj = new Date(selectedDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
   
    if (selectedDateObj > today) {
      toast.warning('⚠️ You selected a future date. Showing scheduled appointments.');
    }

    const formattedDate = formatDateForAPI(selectedDate);
    console.log('Sending date to API:', formattedDate);
    console.log('Original selectedDate:', selectedDate);

    const token = localStorage.getItem('token');
    axios.get('https://localhost:7000/api/Appointment/GetDoctorSummaryByDate', {
      params: { doctorId: doctorProfile.doctorId, date: formattedDate },
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        // Also fetch actual appointments to calculate correct summary
        return axios.get(`https://localhost:7000/api/Appointment/doctor/${doctorProfile.doctorId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
      })
      .then(appointmentsRes => {
        const allAppointments = appointmentsRes.data || [];
        const selectedAppointments = allAppointments.filter(apt => {
          const aptDate = new Date(apt.appointmentDate).toDateString();
          const selectedDateObj = new Date(selectedDate).toDateString();
          return aptDate === selectedDateObj;
        });
        
        const totalCount = selectedAppointments.length;
        const completedCount = selectedAppointments.filter(apt => {
          const status = apt.status || apt.Status;
          return status && status.toLowerCase() === 'completed';
        }).length;
        const remainingCount = selectedAppointments.filter(apt => {
          const status = apt.status || apt.Status;
          return status && status.toLowerCase() === 'booked';
        }).length;
        
        const calculatedSummary = {
          totalAppointments: totalCount,
          completedAppointments: completedCount,
          remainingAppointments: remainingCount
        };
        
        toast.dismiss();
        if (totalCount === 0) {
          toast.info(`ℹ️ No appointments found for Dr. ${doctorProfile?.name} on ${selectedDate}.`);
        } else {
          toast.success(`✅ Found ${totalCount} appointment(s) for Dr. ${doctorProfile?.name} on ${selectedDate}.`);
        }
        
        setSummary(calculatedSummary);
      })
      .catch(err => {
        console.error('Error fetching summary:', err);
        const status = err.response?.status;
        const message = err.response?.data?.message || err.response?.data;
       
        if (status === 404) {
          toast.info(`ℹ️ No appointments found for Dr. ${doctorProfile?.name} on ${selectedDate}.`);
        } else if (status === 400) {
          toast.error('❌ Invalid doctor ID or date format.');
        } else if (status === 500) {
          toast.error('❌ Server error. Please try again later.');
        } else if (message) {
          toast.error(`❌ ${message}`);
        } else {
          toast.error('❌ Failed to fetch doctor summary. Please check your connection.');
        }
        setSummary(null);
      });
  };

  return (
    <div className="summary-container">
      <h2>Number of Appointments - Dr. {doctorProfile?.name}</h2>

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
              <button onClick={handleFetchSummary}>Get Summary</button>
            </div>
          )}
        </div>
      )}

      {summary && (
        <div className="summary-results">
          <div className="summary-box total">
            <h3>Total Appointments</h3>
            <p>{summary.totalAppointments || 0}</p>
          </div>
          <div className="summary-box remaining">
            <h3>Remaining Appointments</h3>
            <p>{summary.remainingAppointments || 0}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default DoctorSummary;