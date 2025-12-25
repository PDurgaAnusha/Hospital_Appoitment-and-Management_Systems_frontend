import React from 'react';
import DoctorRecords from '../components/doctor/DoctorRecords';
import './RecordPage/RecordPage.css';

const RecordsPage = ({ doctorProfile }) => {
  return <DoctorRecords doctorProfile={doctorProfile} />;
};

export default RecordsPage;