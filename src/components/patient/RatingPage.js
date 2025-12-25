import React, { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaStar, FaCommentDots } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import './RatingPage.css';

const RatingPage = () => {
  const { doctorId: doctorIdParam } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { patientProfile } = useAuth();
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Get doctorId from URL param, location state, or localStorage
  const doctorId = doctorIdParam || location.state?.doctorId || localStorage.getItem('ratingDoctorId');
  const doctorName = location.state?.doctorName || localStorage.getItem('ratingDoctorName');
  
  console.log('RatingPage loaded with:', { 
    doctorIdParam, 
    doctorId, 
    doctorName, 
    locationState: location.state,
    fromLocalStorage: localStorage.getItem('ratingDoctorId')
  });

  if (!patientProfile?.patientId) {
    return (
      <div className="rating-container">
        <div className="rating-card">
          <div className="rating-header">
            <h2>Patient profile not found</h2>
            <p>Please make sure you are logged in.</p>
          </div>
        </div>
      </div>
    );
  }
  
  if (!doctorId) {
    return (
      <div className="rating-container">
        <div className="rating-card">
          <div className="rating-header">
            <h2>Doctor information missing</h2>
            <p>Please select a doctor from your completed appointments.</p>
            <button onClick={() => navigate('/completed-appointments')} className="submit-btn">
              Go to Appointments
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    
    if (!patientProfile?.patientId) {
      toast.error('Patient ID not found. Please refresh and try again.');
      console.error('Missing patientId:', patientProfile);
      return;
    }
    
    if (!doctorId) {
      toast.error('Doctor ID not found.');
      return;
    }

    setLoading(true);
    
    const token = localStorage.getItem('token');
    
    // Log raw values first
    console.log('=== RAW VALUES ===');
    console.log('doctorId from URL:', doctorId, 'type:', typeof doctorId);
    console.log('patientProfile:', patientProfile);
    console.log('patientId:', patientProfile?.patientId, 'type:', typeof patientProfile?.patientId);
    console.log('rating:', rating, 'type:', typeof rating);
    console.log('feedback:', feedback);
    
    // Convert to integers
    const doctorIdInt = parseInt(doctorId, 10);
    const patientIdInt = parseInt(patientProfile.patientId, 10);
    const ratingInt = parseInt(rating, 10);
    
    console.log('=== CONVERTED VALUES ===');
    console.log('doctorIdInt:', doctorIdInt, 'isNaN:', isNaN(doctorIdInt));
    console.log('patientIdInt:', patientIdInt, 'isNaN:', isNaN(patientIdInt));
    console.log('ratingInt:', ratingInt, 'isNaN:', isNaN(ratingInt));
    
    // Validate conversions
    if (isNaN(doctorIdInt) || isNaN(patientIdInt) || isNaN(ratingInt)) {
      console.error('❌ Conversion failed!');
      toast.error('Invalid data. Please try again.');
      setLoading(false);
      return;
    }
    
    // Backend expects PascalCase: DoctorId, PatientId, Value, Feedback
    const ratingData = {
      DoctorId: doctorIdInt,
      PatientId: patientIdInt,
      Value: ratingInt,
      Feedback: feedback?.trim() || ''
    };
    
    console.log('=== FINAL PAYLOAD ===');
    console.log(JSON.stringify(ratingData, null, 2));
    
    try {
      const headers = { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };
      
      console.log('Submitting rating data:', ratingData);
      console.log('Token:', token?.substring(0, 20) + '...');

      const response = await axios.post('https://localhost:7000/api/Ratings', ratingData, { headers });
      console.log('Rating response:', response.data);
      toast.success('Thanks for rating!');
      navigate('/patient-profile');
    } catch (error) {
      console.error('Rating submission failed:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      console.error('Sent data:', ratingData);
      
      let errorMessage = 'Failed to submit rating. Please try again.';
      
      if (error.response?.data?.errors) {
        const errors = Object.values(error.response.data.errors).flat();
        errorMessage = errors.join(', ');
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.title) {
        errorMessage = error.response.data.title;
      } else if (typeof error.response?.data === 'string') {
        errorMessage = error.response.data;
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rating-container">
      <div className="rating-card">
        <div className="rating-header">
          <h2><FaStar className="star-icon" /> Rate Your Experience</h2>
        </div>

        <form onSubmit={handleSubmitRating}>
          <div className="rating-section">
            <label>Overall Rating: {rating} Star(s)</label>
            <div className="stars-container">
              {[1, 2, 3, 4, 5].map((star) => (
                <FaStar
                  key={star}
                  className={`star ${star <= rating ? 'active' : ''}`}
                  onClick={() => setRating(star)}
                />
              ))}
            </div>
          </div>

          <div className="feedback-section">
            <label htmlFor="feedback">
              <FaCommentDots /> Feedback (Optional)
            </label>
            <textarea
              id="feedback"
              placeholder="Share your experience..."
              rows="4"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />
          </div>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Submitting...' : 'Submit Rating'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RatingPage;