import React from 'react';

function SlotSelector({ slots, setSelectedSlot, setShowDetailsForm }) {
  if (!slots || slots.length === 0) {
    return <p className="message">No available slots found for selected date.</p>;
  }

  const handleSelect = (slot) => {
    setSelectedSlot(slot);
    setShowDetailsForm(true); // Show patient details immediately
  };

  return (
    <div className="slot-selector">
      <h3 className="form-title">Select Available Slot</h3>
      <div className="slot-list">
        {slots.map((slot) => (
          <button
            key={slot.availabilityId}
            className="slot-btn"
            onClick={() => handleSelect(slot)}
          >
            {slot.startTime.slice(0, 5)} - {slot.endTime.slice(0, 5)}
          </button>
        ))}
      </div>
    </div>
  );
}

export default SlotSelector;