import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { FaUser, FaLock, FaEnvelope, FaBriefcaseMedical } from 'react-icons/fa';
import { toast } from 'react-toastify';

const API_REGISTER_URL = 'https://localhost:7000/api/Users/register';

const RegisterForm = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Patient");
  const [formMessage, setFormMessage] = useState({ text: '', isError: false });

  const displayMessage = (text, isError = false) => {
    setFormMessage({ text, isError });
    setTimeout(() => setFormMessage({ text: '', isError: false }), 5000);
  };

  const validateRegistration = (email, password) => {
    const emailRegex = /^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    const passwordRegex = /^(?=.{5,10}$)(?=[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,./<>?]).*$/;

    if (!email || email.trim() === "") {
      return "Email is required.";
    } else if (!emailRegex.test(email)) {
      return "Email must start with an Alphabet and should be in a valid Email-format.";
    }

    if (!password || password.trim() === "") {
      return "Password is required.";
    }

    const passwordLength = password.length;
    
    if (passwordLength < 5 || passwordLength > 10) {
      return "Password must be between 5 and 10 characters.";
    } else if (!passwordRegex.test(password)) {
      return (
        "Password must meet all requirements: " +
        "1. Start with an UPPERCASE letter, " +
        "2. Contain at least one numeric value, " +
        "3. Have at least one special character."
      );
    }
    
    return null;
  };

  const handleRegistration = async (e) => {
    e.preventDefault();
    setFormMessage({ text: '', isError: false });

    const validationError = validateRegistration(email, password);

    if (validationError) {
      toast.error(validationError);
      return;
    }

    const payload = { email, password, role };

    try {
      const response = await axios.post(API_REGISTER_URL, payload, {
        headers: { 
          "Content-Type": "application/json"
        }
      });

      if (response.status === 201) {
        toast.success("Registration successful! Please login.");
        setEmail("");
        setPassword("");
        setRole("Patient");
        navigate('/login');
      }
    } catch (error) {
      console.error('Registration API Error:', error.response?.data || error.message);
      if (error.response?.status === 409) {
        toast.error("Email already registered. Please use a different email.");
      } else if (error.response?.status === 400) {
        toast.error("Invalid registration data. Please check your inputs.");
      } else {
        toast.error("Registration failed. Please try again.");
      }
    }
  };

  return (
    <div className="registration-page-container">
      <div className="registration-box">
        <div className="user-icon-group">
          <FaUser size={100} />
        </div>
        
        <h2 className="title">REGISTER</h2>

        {formMessage.text && (
          <div className={`form-message ${formMessage.isError ? 'error-message' : 'success-message'}`}>
            {formMessage.text}
          </div>
        )}

        <form onSubmit={handleRegistration} className="registration-form">
          <div className="input-group">
            <FaEnvelope className="input-icon" />
            <input
              type="email"
              placeholder="Email"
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
          
          <div className="input-group select-group">
            <FaBriefcaseMedical className="input-icon" />
            <select value={role} onChange={(e) => setRole(e.target.value)} required>
              <option value="Patient">Patient</option>
              <option value="Doctor">Doctor</option>
            </select>
          </div>
          
          <button type="submit" className="login-button">
            REGISTER
          </button>

          <div className="form-links">
            <Link to="/login" className="login-link">
              Already have an account? Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterForm;