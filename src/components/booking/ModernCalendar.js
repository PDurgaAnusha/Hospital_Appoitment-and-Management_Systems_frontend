import React from 'react';
import Calendar from 'react-calendar';
import './ModernCalendar.css';

function ModernCalendar({ slots, doctorId, locationName, selectedDate, onDateChange }) {
  // Get unique available dates for this doctor and location
  const availableDates = [...new Set(
    slots
      .filter(slot => 
        slot.status?.toLowerCase() === 'available' &&
        slot.doctorId === parseInt(doctorId) &&
        slot.locationName?.trim().toLowerCase() === locationName.trim().toLowerCase()
      )
      .map(slot => slot.date?.split('T')[0])
      .filter(Boolean)
  )];

  // Check if a date is available
  const isDateAvailable = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    return availableDates.includes(dateStr);
  };

  // Disable dates that are not available or in the past
  const tileDisabled = ({ date }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today || !isDateAvailable(date);
  };

  // Add custom class names for styling
  const tileClassName = ({ date }) => {
    if (isDateAvailable(date)) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      if (dateStr === selectedDate) {
        return 'available-date selected-date';
      }
      return 'available-date';
    }
    return 'unavailable-date';
  };

  const handleDateChange = (date) => {
    if (isDateAvailable(date)) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      onDateChange(dateStr);
    }
  };

  return (
    <div className="modern-calendar-container">
      <h3 className="calendar-title">Select Appointment Date</h3>
      <Calendar
        onChange={handleDateChange}
        value={selectedDate ? new Date(selectedDate) : null}
        tileDisabled={tileDisabled}
        tileClassName={tileClassName}
        minDate={new Date()}
        showNeighboringMonth={false}
        prev2Label={null}
        next2Label={null}
        formatShortWeekday={(locale, date) => {
          const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
          return days[date.getDay()];
        }}
      />
      <div className="calendar-legend">
        <div className="legend-item">
          <div className="legend-color available"></div>
          <span>Available dates</span>
        </div>
        <div className="legend-item">
          <div className="legend-color unavailable"></div>
          <span>Unavailable dates</span>
        </div>
      </div>
    </div>
  );
}

export default ModernCalendar;