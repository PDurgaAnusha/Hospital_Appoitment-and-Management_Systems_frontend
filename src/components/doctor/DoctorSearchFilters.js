import React from 'react';

function DoctorSearchFilters({ filters, setFilters, onSearch }) {
  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  return (
    <div className="filter-container">
      <div className="form-row">
        <label htmlFor="location">Location (City)</label>
        <input
          type="text"
          id="location"
          name="location"
          value={filters.location}
          onChange={handleChange}
          maxLength="100"
          placeholder="Enter city name"
        />
      </div>

      <div className="form-row">
        <label htmlFor="specialty">Specialty</label>
        <select
          id="specialty"
          name="specialty"
          value={filters.specialty}
          onChange={handleChange}
        >
          <option value="">Select Specialty</option>
          <option value="Cardiology">Cardiology</option>
          <option value="Orthopedics">Orthopedics</option>
          <option value="Dermatologist"> Dermatologist (Skin Specialist)</option>
          <option value="Pediatrician">Pediatrician (Child Specialist)</option>
          <option value="Gynecologist">Gynecologist / Obstetrician (Women’s Health)</option>
          <option value="Orthopedic Surgeon"> Orthopedic Surgeon (Bones & Joints)</option>
          <option value="Neurologist">Neurologist (Brain & Nervous System)</option>
          <option value="Psychiatrist">Psychiatrist (Mental Health)</option>
          <option value="Dentist">Dentist (Oral Health)</option>
          <option value="ENT">ENT Specialist (Ear, Nose, Throat)</option>
          <option value="Ophthalmologist">Ophthalmologist (Eye Specialist)</option>
          <option value="Gastroenterologist">Gastroenterologist (Stomach, Liver, Digestive System)</option>
          <option value="Nephrologist">Nephrologist (Kidney Specialist)</option>
          <option value="Pulmonologist">Pulmonologist (Lungs & Respiratory System)</option>

        </select>
      </div>

      <div className="submit-row">
        <button type="button" onClick={onSearch}>Find Doctors</button>
      </div>
    </div>
  );
}

export default DoctorSearchFilters;