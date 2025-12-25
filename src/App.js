import React from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './toast-custom.css';
import { useAuth } from './context/AuthContext';
import MedCareLogo from './assets/medcare-logo.png';
import DoctorDashboardPage from './Pages/DoctorDashboardPage';
import PatientLayout from './components/patient/PatientLayout';
import DoctorLayout from './components/doctor/DoctorLayout';

import Dashboard from './components/patient/Dashboard';
import PatientProfile from './components/patient/PatientProfile';
import PatientProfilePage from './components/patient/PatientProfilePage';
import EditPatientProfile from './components/patient/EditPatientProfile';
import RatingPage from './components/patient/RatingPage';
import DoctorSchedule from './components/patient/DoctorSchedule';
import Notifications from './components/patient/Notifications';
import UpcomingAppointments from './components/patient/UpcomingAppointments';
import WellnessWidget from './components/patient/WellnessWidget';
import AddRating from './components/patient/AddRating';
import MedicalRecords from './components/patient/MedicalRecords';
import SchedulePage from './Pages/SchedulePage';
import RecordsPage from './Pages/RecordsPage';
import ProfilePage from './Pages/ProfilePage';
import FAQPage from './Pages/FAQPage';
import LoginPage from './Pages/LoginPage';
import RegistrationPage from './Pages/RegistrationPage';
import DoctorRegistrationPage from './Pages/DoctorRegistrationPage';
import PatientRegistrationPage from './Pages/PatientRegistrationPage';
import PatientHomePage from './Pages/PatientHomePage';
import DoctorSearchPage from './Pages/DoctorSearchPage';
import BookAppointmentPage from './Pages/BookAppointmentPage';
import ForgotPasswordPage from './Pages/ForgotPasswordPage';
import LandingPage from './components/LandingPage';
import './App.css';

function App() {
  const { isLoggedIn, doctorProfile, patientProfile, userRole, loading, login, logout, updateDoctorProfile } = useAuth();



  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!isLoggedIn) {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage onLogin={login} />} />
        <Route path="/register" element={<RegistrationPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    );
  }

  if (userRole === 'Doctor') {
    return (
      <>
        <Routes>
          <Route path="/" element={
            doctorProfile ? 
              <Navigate to="/home" /> : 
              <Navigate to="/doctor-registration" />
          } />
          <Route path="/doctor-registration" element={<DoctorRegistrationPage onComplete={updateDoctorProfile} />} />
          <Route element={<DoctorLayout />}>
            <Route path="/home" element={
              doctorProfile ? 
                <DoctorDashboardPage doctorProfile={doctorProfile} /> : 
                <Navigate to="/doctor-registration" />
            } />
            <Route path="/schedule" element={<SchedulePage doctorProfile={doctorProfile} />} />
            <Route path="/records" element={<RecordsPage doctorProfile={doctorProfile} />} />
            <Route path="/profile" element={<ProfilePage doctorProfile={doctorProfile} />} />
          </Route>
          <Route path="*" element={<Navigate to="/doctor-registration" />} />
        </Routes>
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnFocusLoss={false}
          pauseOnHover={false}
        />
      </>
    );
  }

  if (userRole === 'Patient') {
    return (
      <>
        <Routes>
          <Route path="/" element={<Navigate to="/patient-registration" />} />
          <Route path="/patient-registration" element={<PatientRegistrationPage />} />
          <Route element={<PatientLayout />}>
            <Route path="/patient-home" element={<PatientHomePage />} />
            <Route path="/doctor-search" element={<DoctorSearchPage />} />
            <Route path="/book/:doctorId" element={<BookAppointmentPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/upcoming-appointments" element={<UpcomingAppointments patientProfile={patientProfile} />} />
            <Route path="/add-rating" element={<AddRating />} />
            <Route path="/Ratings" element={<AddRating />} />
            <Route path="/medical-records" element={<MedicalRecords />} />
            <Route path="/patient-profile" element={<PatientProfilePage />} />
            <Route path="/edit-profile" element={<EditPatientProfile />} />
            <Route path="/rate-doctor" element={<RatingPage />} />
            <Route path="/doctor-schedule" element={<DoctorSchedule />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/faq" element={<FAQPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/patient-home" />} />
        </Routes>
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnFocusLoss={false}
          pauseOnHover={false}
        />
      </>
    );
  }

  // Fallback for unknown roles
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;