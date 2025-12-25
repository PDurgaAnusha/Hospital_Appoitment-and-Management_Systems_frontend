import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import './NotificationPage.css';

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { patientProfile, userRole, isLoggedIn } = useAuth();

  const fetchNotifications = async () => {
    console.log('Auth Context:', { patientProfile, userRole, isLoggedIn });
    console.log('Patient profile:', patientProfile);
    console.log('User ID from profile:', patientProfile?.userId);
    
    // Try to get userId from different possible sources
    const userId = patientProfile?.userId || patientProfile?.patientId;
    console.log('Final userId:', userId);
    
    if (!userId) {
      setError('Patient profile not found. Please complete your profile first.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      console.log('Making API call to:', `https://localhost:7000/api/Notification/current`);
      console.log('Token:', token ? 'Present' : 'Missing');
      
      const response = await axios.get(`https://localhost:7000/api/Notification/current`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log('API Response:', response.data);
      console.log('Response length:', response.data?.length);
      
      // Deduplicate notifications based on notificationId or combination of message and createdAt
      const uniqueNotifications = [];
      const seen = new Set();
      
      (response.data || []).forEach(notification => {
        const uniqueKey = notification.notificationId || 
                         `${notification.message}_${notification.createdAt}`;
        
        if (!seen.has(uniqueKey)) {
          seen.add(uniqueKey);
          uniqueNotifications.push(notification);
        }
      });
      
      console.log('Unique notifications:', uniqueNotifications.length);
      setNotifications(uniqueNotifications);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        setError('Authentication failed. Please login again.');
      } else if (err.response?.status === 404) {
        setError('No notifications found.');
      } else {
        setError('Unable to load notifications, please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const userId = patientProfile?.userId || patientProfile?.patientId;
    
    if (userId && isMounted) {
      fetchNotifications();
    }
    
    return () => {
      isMounted = false;
    };
  }, [patientProfile?.userId, patientProfile?.patientId]);

  return (
    <div className="notification-container">
      <h2 className="page-title">Your Notifications</h2>
      
      <button 
        onClick={fetchNotifications} 
        style={{
          background: '#234C6A', 
          color: 'white', 
          border: 'none', 
          padding: '10px 20px', 
          borderRadius: '6px', 
          cursor: 'pointer',
          marginBottom: '20px'
        }}
      >
        🔄 Refresh Notifications
      </button>

      {loading && <p>Loading notifications...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && notifications.length === 0 && (
        <div>
          <p>No notifications found.</p>
          <p style={{fontSize: '12px', color: '#666'}}></p>
        </div>
      )}

      {!loading && notifications.length > 0 && (
        <ul className="notification-list">
          {notifications.map((n) => (
            <li key={n.notificationId || n.id} className="notification-item">
              <div className="notification-header">
                <span className="notification-date">
                  {new Date(n.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="notification-message">
                <p className="notification-text">{n.message}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Notifications;