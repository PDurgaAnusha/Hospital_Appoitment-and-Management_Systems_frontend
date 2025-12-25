import React from 'react';

const DoctorInfo = ({ doctor, locationName }) => {
  if (!doctor) return null;

  return (
    <div className="doctor-info">
      <h2>Dr. {doctor.name}</h2>
      <p><strong>Specialization:</strong> {doctor.specialization}</p>
      <p><strong>Qualification:</strong> {doctor.qualification}</p>
      <p><strong>Experience:</strong> {doctor.experienceYears} years</p>
      {locationName && (
        <p><strong>Location:</strong> {locationName}</p>
      )}
    </div>
  );
};

export default DoctorInfo;