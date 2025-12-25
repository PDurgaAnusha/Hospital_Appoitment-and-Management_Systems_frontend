import React from 'react';
import TimeSlotSelector from './TimeSlotSelector';

const BookingForm = ({
  selectedDate,
  setSelectedDate,
  availableSlots,
  selectedAvailability,
  setSelectedAvailability,
  concern,
  setConcern,
  loading,
  onSubmit,
  onCancel
}) => {
  return (
    <form onSubmit={onSubmit} className="booking-form">
      <TimeSlotSelector
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        availableSlots={availableSlots}
        selectedAvailability={selectedAvailability}
        setSelectedAvailability={setSelectedAvailability}
      />

      <div className="form-group">
        <label htmlFor="concern">Reason for Visit *</label>
        <textarea
          id="concern"
          value={concern}
          onChange={(e) => setConcern(e.target.value)}
          placeholder="Please describe your concern or reason for the appointment"
          rows="4"
          required
        />
      </div>

      <div className="form-actions">
        <button 
          type="button" 
          onClick={onCancel}
          className="cancel-btn"
        >
          Cancel
        </button>
        <button 
          type="submit" 
          disabled={loading}
          className="book-btn"
        >
          {loading ? 'Booking...' : 'Book Appointment'}
        </button>
      </div>
    </form>
  );
};

export default BookingForm;