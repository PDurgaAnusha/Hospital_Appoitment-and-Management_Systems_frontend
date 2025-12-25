import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { FaUser, FaLock, FaEnvelope } from 'react-icons/fa';
import { toast } from 'react-toastify';

const API_LOGIN_URL = 'https://localhost:7000/api/Users/login';

const LoginForm = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [formMessage, setFormMessage] = useState({ text: '', isError: false });

  const displayMessage = (text, isError = false) => {
    setFormMessage({ text, isError });
    setTimeout(() => setFormMessage({ text: '', isError: false }), 5000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    console.log('Login button clicked!');
    console.log('Email:', email);
    console.log('Password:', password);
    setFormMessage({ text: '', isError: false });

    if (!email || !password) {
      console.log('Missing email or password');
      toast.error("Both email and password are required");
      return;
    }
    
    console.log('Making API call...');

    const payload = { email, password };

    try {
      const response = await axios.post(API_LOGIN_URL, payload, {
        headers: { 
          "Content-Type": "application/json"
        }
      });

      if (response.status === 200) {
        const responseData = response.data;
        
        // Extract token from API response
        let actualToken, role;
        
        if (typeof responseData === 'string') {
          actualToken = responseData;
          role = 'Patient';
        } else if (responseData.Token && typeof responseData.Token === 'string') {
          // Handle uppercase Token from backend
          actualToken = responseData.Token;
          role = responseData.Role || 'Patient';
        } else if (responseData.token && typeof responseData.token === 'string') {
          actualToken = responseData.token;
          role = responseData.role || 'Patient';
        } else if (responseData.token && responseData.token.token && typeof responseData.token.token === 'string') {
          actualToken = responseData.token.token;
          role = responseData.token.role || responseData.role || 'Patient';
        } else {
          if (responseData && (responseData.token === null || responseData.Token === null)) {
            throw new Error('Login failed: Invalid email or password');
          }
          throw new Error('Invalid token format received from server');
        }
        
        toast.success("Login successful! Redirecting...");
        localStorage.setItem('userEmail', email);
        localStorage.setItem('token', actualToken);
        localStorage.setItem('userRole', role);
        
        // Call onLogin first to load profile, then navigate
        await onLogin();
        
        // Navigate based on role
        if (role === 'Doctor') {
          navigate('/home');
        } else if (role === 'Patient') {
          navigate('/patient-registration');
        } else {
          navigate('/patient-registration');
        }
      }
    } catch (error) {
      console.error('Login API Error:', error.response?.data || error.message);
      if (error.response?.status === 401) {
        toast.error("Invalid email or password");
      } else if (error.response?.status === 404) {
        toast.error("User not found. Please check your email");
      } else if (error.response?.status === 400) {
        toast.error("Invalid login request. Please check your inputs");
      } else if (error.code === 'NETWORK_ERROR') {
        toast.error("Network error. Please check your connection");
      } else {
        toast.error("Login failed. Please try again");
      }
    }
  };



  return (
    <div className="registration-page-container">
      <div className="registration-box">
        <div className="user-icon-group">
          <FaUser size={100} />
        </div>
        <h2 className="title">LOGIN</h2>

        {formMessage.text && (
          <div className={`form-message ${formMessage.isError ? 'error-message' : 'success-message'}`}>
            {formMessage.text}
          </div>
        )}

        <form onSubmit={handleLogin} className="registration-form">
          <div className="input-group">
            <FaEnvelope className="input-icon" />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <FaLock className="input-icon" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="login-button">
            LOGIN
          </button>

          <div className="form-links">
            <Link to="/register" className="register-link">
              New user? Register Here
            </Link>
            <Link to="/forgot-password" className="forgot-password-link">
              Forgot Password?
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;