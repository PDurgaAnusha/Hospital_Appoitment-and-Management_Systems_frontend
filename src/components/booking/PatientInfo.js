import React from 'react';

const PatientInfo = ({ patientProfile }) => {
  if (!patientProfile) return null;

  return (
    <div className="patient-info">
      <h3>Patient Information</h3>
      <p><strong>Name:</strong> {patientProfile.name}</p>
      <p><strong>Email:</strong> {patientProfile.email}</p>
    </div>
  );
};

export default PatientInfo;