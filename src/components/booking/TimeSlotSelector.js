import React from 'react';

const TimeSlotSelector = ({ 
  selectedDate, 
  setSelectedDate, 
  availableSlots, 
  selectedAvailability, 
  setSelectedAvailability 
}) => {
  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  return (
    <>
      <div className="form-group">
        <label htmlFor="date">Select Date *</label>
        <input
          type="date"
          id="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          min={getMinDate()}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="time">Select Available Time Slot *</label>
        <select
          id="time"
          value={selectedAvailability?.availabilityId || ''}
          onChange={(e) => {
            const slot = availableSlots.find(s => s.availabilityId === parseInt(e.target.value));
            setSelectedAvailability(slot);
          }}
          required
        >
          <option value="">Choose an available time slot</option>
          {availableSlots.map(slot => (
            <option key={slot.availabilityId} value={slot.availabilityId}>
              {slot.startTime} - {slot.endTime} ({slot.locationName})
            </option>
          ))}
        </select>
        {selectedDate && availableSlots.length === 0 && (
          <p style={{color: '#dc2626', fontSize: '0.9rem', marginTop: '0.5rem'}}>
            No available slots for this date. Please select another date.
          </p>
        )}
      </div>
    </>
  );
};

export default TimeSlotSelector;