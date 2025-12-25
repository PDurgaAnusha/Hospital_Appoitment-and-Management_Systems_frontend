import React from 'react';
import DoctorCard from './DoctorCard';

function DoctorList({ doctors, locationName }) {
  if (!doctors || doctors.length === 0) return null;

  return (
    <div className="doctor-list">
      {doctors.map((doctor, index) => (
        <DoctorCard key={index} doctor={doctor} locationName={locationName} />
      ))}
    </div>
  );
}
export default DoctorList;