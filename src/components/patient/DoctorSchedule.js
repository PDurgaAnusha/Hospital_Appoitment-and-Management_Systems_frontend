import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import DoctorCard from '../doctor/DoctorCard';
import './DoctorSchedule.css';

function DoctorSchedule() {
  const [location, setLocation] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const doctorsPerPage = 8;

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!location || !specialty) {
      toast.error('Please enter both location and specialty');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `https://localhost:7000/api/Doctors/search?locationName=${location}&specialty=${specialty}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setDoctors(response.data);
      setCurrentPage(1);
      if (response.data.length === 0) {
        toast.info('No doctors found for the selected criteria');
      }
    } catch (error) {
      toast.error('Error searching doctors');
    } finally {
      setLoading(false);
    }
  };

  const indexOfLastDoctor = currentPage * doctorsPerPage;
  const indexOfFirstDoctor = indexOfLastDoctor - doctorsPerPage;
  const currentDoctors = doctors.slice(indexOfFirstDoctor, indexOfLastDoctor);
  const totalPages = Math.ceil(doctors.length / doctorsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="doctor-schedule-container">
      <div className="search-section">
        <h1>Find a Doctor</h1>
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Enter City (e.g., Mumbai)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <input
            type="text"
            placeholder="Enter Specialty (e.g., Cardiology)"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      {doctors.length > 0 && (
        <>
          <div className="doctors-grid">
            {currentDoctors.map((doctor) => (
              <DoctorCard key={doctor.doctorId} doctor={doctor} locationName={location} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button 
                onClick={() => handlePageChange(currentPage - 1)} 
                disabled={currentPage === 1}
                className="pagination-btn"
              >
                Previous
              </button>
              
              {[...Array(totalPages)].map((_, index) => (
                <button
                  key={index + 1}
                  onClick={() => handlePageChange(index + 1)}
                  className={`pagination-btn ${currentPage === index + 1 ? 'active' : ''}`}
                >
                  {index + 1}
                </button>
              ))}
              
              <button 
                onClick={() => handlePageChange(currentPage + 1)} 
                disabled={currentPage === totalPages}
                className="pagination-btn"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default DoctorSchedule;