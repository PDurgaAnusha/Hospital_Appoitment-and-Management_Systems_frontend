import React from 'react';
import './MedicalRecords.css';

function MedicalRecords() {
  return (
    <div className="medical-records-container">
      <h2>Medical History</h2>
      <div className="records-content">
        <p>Your medical records will be displayed here.</p>
        <div className="records-placeholder">
          <h3>📁 No Records Available</h3>
          <p>Your medical history will appear here once you have appointments and consultations.</p>
        </div>
      </div>
    </div>
  );
}

export default MedicalRecords;