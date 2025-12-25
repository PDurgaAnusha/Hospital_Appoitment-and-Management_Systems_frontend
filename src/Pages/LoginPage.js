import React from 'react';
import LoginForm from '../components/auth/LoginForm';
import './AuthPages.css';

const LoginPage = ({ onLogin }) => {
  return <LoginForm onLogin={onLogin} />;
};

export default LoginPage;