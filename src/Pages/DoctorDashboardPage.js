import React from 'react';
import DoctorDashboard from '../components/doctor/DoctorDashboard';
import './HomePage.css';

const DoctorDashboardPage = ({ doctorProfile }) => {
  return <DoctorDashboard doctorProfile={doctorProfile} />;
};

export default DoctorDashboardPage;