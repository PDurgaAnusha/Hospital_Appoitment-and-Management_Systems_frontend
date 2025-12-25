import React from 'react';
import DoctorProfile from '../components/doctor/DoctorProfile';
import './ProfilePage.css';

const ProfilePage = ({ doctorProfile }) => {
  return <DoctorProfile doctorProfile={doctorProfile} />;
};

export default ProfilePage;