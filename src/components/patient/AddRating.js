import React, { useState } from 'react';
import './AddRating.css';
import { toast } from 'react-toastify';

function AddRating() {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    toast.success('Rating submitted successfully!');
    setRating(0);
    setComment('');
  };

  return (
    <div className="add-rating-container">
      <h2>Rate Your Experience</h2>
      <form onSubmit={handleSubmit} className="rating-form">
        <div className="rating-section">
          <label>Your Rating:</label>
          <div className="stars">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={`star ${star <= rating ? 'filled' : ''}`}
                onClick={() => setRating(star)}
              >
                ⭐
              </span>
            ))}
          </div>
        </div>
        
        <div className="comment-section">
          <label htmlFor="comment">Comments (Optional):</label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience..."
            rows="4"
          />
        </div>
        
        <button type="submit" className="submit-btn">Submit Rating</button>
      </form>
    </div>
  );
}

export default AddRating;