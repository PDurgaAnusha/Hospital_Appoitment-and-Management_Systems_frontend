import React, { useState } from 'react';

function PatientDetailsForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    concern: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (formData.concern.length > 25) return 'Concern should not exceed 25 characters.';
    if (!formData.concern.trim()) return 'Please describe your concern.';
    return null;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const error = validate();
    if (error) {
      alert(error);
      return;
    }
    onSubmit(formData);
  };

  return (
    <form className="availability-form" onSubmit={handleSubmit}>
      <h3 className="form-title">Enter Patient Details</h3>

      <div className="form-row">
        <label>Describe your Concern:</label>
        <input
          type="text"
          name="concern"
          value={formData.concern}
          onChange={handleChange}
          placeholder="e.g., Tooth pain"
          required
        />
      </div>

      <div className="submit-row">
        <button type="submit" disabled={loading}>
          {loading ? 'Booking...' : 'Book Appointment'}
        </button>
      </div>
    </form>
  );
}

export default PatientDetailsForm;