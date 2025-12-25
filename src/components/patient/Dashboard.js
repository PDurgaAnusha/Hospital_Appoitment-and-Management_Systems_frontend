import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Dashboard.css';
import WellnessWidget from './WellnessWidget';

function Dashboard() {
  const { patientProfile } = useAuth();
  const navigate = useNavigate();

  const handleHealthTipsClick = () => {
    const tipsSection = document.getElementById('health-tips');
    if (tipsSection) {
      tipsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const calculateProfileCompletion = () => {
    if (!patientProfile) return 0;
    
    const fields = [
      patientProfile.name,
      patientProfile.email,
      patientProfile.phone,
      patientProfile.address,
      patientProfile.dateOfBirth,
      patientProfile.gender,
      patientProfile.emergencyContact
    ];
    
    const completedFields = fields.filter(field => field && typeof field === 'string' && field.trim() !== '').length;
    return Math.round((completedFields / fields.length) * 100);
  };

  const profileCompletion = calculateProfileCompletion();

  return React.createElement(
    'div',
    { className: 'dashboard-container' },
    // Welcome Section
    React.createElement(
      'header',
      { className: 'welcome-section' },
      React.createElement('h1', null, `Welcome, ${patientProfile?.name || 'Patient'}!`),
      React.createElement('p', { className: 'welcome-quote' }, 'Healthy habits, happy life.')
    ),

    // Quick Actions
    React.createElement(
      'section',
      { className: 'quick-actions' },
      React.createElement('h2', null, 'Quick Actions'),
      React.createElement(
        'div',
        { className: 'action-buttons' },
        React.createElement('button', {
          onClick: () => navigate('/upcoming-appointments'),
          title: 'View Upcoming Appointments'
        }, '🗓️ Upcoming Appointments'),
        React.createElement('button', {
          onClick: handleHealthTipsClick,
          title: 'View Health Tips'
        }, '💡 Health Tips')
      )
    ),

    // Progress Section
    React.createElement(
      'section',
      { className: 'progress-section' },
      React.createElement('h2', null, '📊 Profile Completion'),
      React.createElement(
        'div',
        { className: 'progress-bar', title: 'Profile Setup 70% Complete' },
        React.createElement(
          'div',
          { className: 'progress-fill', style: { width: `${profileCompletion}%` } },
          React.createElement('span', { className: 'progress-label' }, `${profileCompletion}%`)
        )
      )
    ),

    // Wellness Widget
    React.createElement(WellnessWidget, null),

    // Health Tips Section
    React.createElement(
      'section',
      { id: 'health-tips', className: 'health-tips' },
      React.createElement('h2', null, 'Health Tips'),
      React.createElement(
        'div',
        { className: 'tips-grid' },
        [
          ['💧', 'Hydrate', 'Drink at least 8 glasses of water daily.'],
          ['🥗', 'Eat Smart', 'Choose colorful fruits and veggies every meal.'],
          ['🚶', 'Move Often', 'Take short walks to boost circulation.'],
          ['🧘', 'Relax', 'Practice deep breathing or meditation daily.'],
          ['😴', 'Sleep Well', 'Aim for 7–8 hours of restful sleep.'],
          ['🧴', 'Protect Skin', 'Use sunscreen before heading out.'],
          ['🦷', 'Dental Care', 'Brush twice and floss daily.'],
          ['📅', 'Stay Scheduled', 'Don\'t skip your checkups!'],
          ['🧠', 'Sharpen Your Mind', 'Read, learn, or play brain games daily.']
        ].map(([icon, title, desc], i) =>
          React.createElement(
            'div',
            { className: 'tip-card', key: i },
            `${icon} `,
            React.createElement('strong', null, `${title}:`),
            ` ${desc}`
          )
        )
      )
    )
  );
}

export default Dashboard;