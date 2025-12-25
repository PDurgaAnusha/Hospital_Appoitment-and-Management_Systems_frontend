import React from 'react';
import Dashboard from '../components/patient/Dashboard';
import UpcomingAppointments from '../components/patient/UpcomingAppointments';
import WellnessWidget from '../components/patient/WellnessWidget';

const PatientDashboardPage = ({ patientProfile }) => {
  return (
    <div>
      <Dashboard />
      <UpcomingAppointments patientProfile={patientProfile} />
      <WellnessWidget />
    </div>
  );
};

export default PatientDashboardPage;