import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import './AuthPages.css';

const ForgotPasswordPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    newPassword: ''
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await axios.post('https://localhost:7000/api/Users/reset-password', {
        email: formData.email,
        newPassword: formData.newPassword
      });

      toast.success('Password updated successfully! You can now login with your new password');
      setFormData({ email: '', newPassword: '' });
    } catch (error) {
      if (error.response?.status === 404) {
        toast.error('User not found. Please check your email address');
      } else if (error.response?.status === 400) {
        toast.error('Please provide valid email and password');
      } else if (error.response?.status === 401) {
        toast.error('Authentication failed. Please try again');
      } else if (error.code === 'NETWORK_ERROR') {
        toast.error('Network error. Please check your connection');
      } else {
        toast.error('Failed to reset password. Please try again');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="registration-page-container">
      <div className="registration-box">
        <h2 className="title">RESET PASSWORD</h2>
        <form onSubmit={handleSubmit} className="registration-form">
          <div className="input-group">
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
              pattern="^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$"
              title="Email must start with an alphabet and be in valid format"
            />
          </div>
          <div className="input-group">
            <input
              type="password"
              id="newPassword"
              name="newPassword"
              placeholder="New Password"
              value={formData.newPassword}
              onChange={handleChange}
              required
              minLength="5"
              maxLength="10"
              pattern="^(?=.{5,10}$)(?=[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':&quot;\\|,.&lt;&gt;\/?]).*$"
              title="Password must start with uppercase letter, contain at least one number and one special character (5-10 characters)"
            />
            <small className="password-hint">
              Password must: start with uppercase letter, contain at least one number and one special character (5-10 characters)
            </small>
          </div>
          {(error || message) && (
            <div className={`form-message ${error ? 'error-message' : 'success-message'}`}>
              {error || message}
            </div>
          )}
          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'RESETTING...' : 'RESET PASSWORD'}
          </button>

          <div className="form-links">
            <Link to="/login" className="login-link">
              Back to Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;