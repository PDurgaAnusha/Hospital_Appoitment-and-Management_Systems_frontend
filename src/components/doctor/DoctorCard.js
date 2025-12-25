import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './DoctorCard.css';

function DoctorCard({ doctor, locationName }) {
  const navigate = useNavigate();
  const { patientProfile } = useAuth();
  const [rating, setRating] = useState(null);
  const [ratingLoading, setRatingLoading] = useState(true);

  const doctorId = doctor ? doctor.doctorId : null;
  
  console.log('Doctor data:', doctor);
  console.log('Doctor gender value:', doctor?.gender);
  console.log('Doctor gender type:', typeof doctor?.gender);
  console.log('Doctor profileImage:', doctor?.profileImage);

  useEffect(() => {
    if (!doctorId) {
      setRatingLoading(false);
      return;
    }

    const fetchRating = async () => {
      setRatingLoading(true);
      try {
        const response = await fetch(`https://localhost:7000/api/Ratings/doctor/${doctorId}/average`);

        if (!response.ok) {
          console.error('Could not fetch rating');
          setRating(null);
        } else {
          const data = await response.json();
          setRating(data.averageRating);
        }

      } catch (error) {
        console.error("Failed to fetch rating:", error);
        setRating(null);
      } finally {
        setRatingLoading(false);
      }
    };

    fetchRating();

  }, [doctorId]);

  const handleBookClick = () => {
    console.log('🔘 Book button clicked for doctor:', doctor);
    if (!doctor?.doctorId) {
      console.error('❌ Doctor ID missing:', doctor);
      return;
    }
    
    navigate(`/book/${doctor.doctorId}`, {
      state: {
        doctorId: doctor.doctorId,
        locationName: locationName,
        patientId: patientProfile?.patientId,
        patientName: patientProfile?.name
      }
    });
  };

  const renderRating = () => {
    if (ratingLoading) {
      return <span>Loading...</span>;
    }
    if (rating !== null && rating > 0) {
      return `Rating: ${rating.toFixed(1)} ★`;
    }
    return <span>No rating available</span>;
  };

  if (!doctor) {
    return (
      <div className="doctor-card">
        <div className="doctor-content-section">
          <p>Doctor information not available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="doctor-card">
      {/* Left side - Image */}
      <div className="doctor-image-section">
        <img
          src={
            doctor.profileImage 
              ? (doctor.profileImage.startsWith('http') 
                  ? doctor.profileImage 
                  : `https://localhost:7000${doctor.profileImage}`)
              : `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name)}&background=1B3C53&color=fff&size=200`
          }
          alt={doctor.name}
          className="doctor-image"
          onError={(e) => {
            console.log('Image load error for:', doctor.name);
            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name)}&background=1B3C53&color=fff&size=200`;
          }}
        />
      </div>

      {/* Right side - Content */}
      <div className="doctor-content-section">
        {/* Text information */}
        <div className="doctor-info">
          <h3 className="doctor-name">{doctor.name}</h3>
          <p className="doctor-specialty">{doctor.specialization}</p>
          <p className="doctor-qualification">{doctor.qualification}</p>
          <p className="doctor-gender"><strong>Gender:</strong> {(() => {
            // Handle string values from backend
            if (typeof doctor.gender === 'string') {
              const lowerGender = doctor.gender.toLowerCase();
              if (lowerGender === 'male') return 'Male';
              if (lowerGender === 'female') return 'Female';
              if (lowerGender === 'other') return 'Other';
            }
            // Handle numeric values
            const gender = parseInt(doctor.gender);
            if (gender === 0) return 'Male';
            if (gender === 1) return 'Female';
            if (gender === 2) return 'Other';
            return 'Unknown';
          })()}</p>
          <p className="doctor-phone"><strong>Phone:</strong> {doctor.phone}</p>
          <div className="doctor-rating">
            {renderRating()}
          </div>
          {doctor.locations && doctor.locations.length > 0 && locationName && (
            <div className="doctor-locations">
              <strong>Location:</strong>
              {doctor.locations
                .filter(loc => loc.city?.toLowerCase() === locationName.toLowerCase())
                .map((loc, idx) => (
                  <div key={idx} className="location-detail">
                    <p>{loc.clinicName}</p>
                    <p>{loc.address}, {loc.city}, {loc.state} - {loc.pincode}</p>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Button at bottom */}
        <div className="doctor-actions" style={{marginTop: 'auto', padding: '10px 0'}}>
          <button 
            className="book-appointment-btn" 
            onClick={handleBookClick}
            style={{
              display: 'block !important',
              visibility: 'visible !important',
              background: '#1B3C53',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'bold',
              width: '100%'
            }}
          >
            Book Appointment
          </button>
        </div>
      </div>
    </div>
  );
}

export default DoctorCard;