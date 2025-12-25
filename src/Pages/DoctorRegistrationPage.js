import React from 'react';
import DoctorRegistration from '../components/doctor/DoctorRegistration';

const DoctorRegistrationPage = ({ onComplete }) => {
  return <DoctorRegistration onComplete={onComplete} />;
};

export default DoctorRegistrationPage;