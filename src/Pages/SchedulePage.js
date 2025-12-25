import React from 'react';
import ScheduleManager from '../components/schedule/ScheduleManager';

function SchedulePage({ doctorProfile }) {
  return <ScheduleManager doctorProfile={doctorProfile} />;
}

export default SchedulePage;