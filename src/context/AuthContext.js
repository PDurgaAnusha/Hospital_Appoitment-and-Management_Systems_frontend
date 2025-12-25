import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [patientProfile, setPatientProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on app start
    const savedToken = localStorage.getItem('token');
    const savedEmail = localStorage.getItem('userEmail');
    const savedRole = localStorage.getItem('userRole');
    
    if (savedToken && savedEmail && savedRole) {
      // Check if token is valid JWT format
      try {
        if (savedToken.includes('.') && savedToken.split('.').length === 3) {
          const tokenPayload = JSON.parse(atob(savedToken.split('.')[1]));
          const currentTime = Date.now() / 1000;
          
          if (tokenPayload.exp > currentTime) {
            // Token is valid, restore session
            setIsLoggedIn(true);
            setToken(savedToken);
            setUserRole(savedRole);
            
            if (savedRole === 'Doctor') {
              loadDoctorProfile(savedEmail, savedToken);
            } else if (savedRole === 'Patient') {
              loadPatientProfile(savedEmail, savedToken);
            }
          } else {
            // Token expired, clear storage
            localStorage.clear();
            setLoading(false);
          }
        } else {
          // Invalid token format, clear storage
          console.log('Invalid token format, clearing storage');
          localStorage.clear();
          setLoading(false);
        }
      } catch (error) {
        // Invalid token, clear storage
        console.log('Token validation error:', error);
        localStorage.clear();
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const loadDoctorProfile = async (email, token) => {
    try {
      console.log('🔍 Loading doctor profile for:', email);
      console.log('🔑 Using token:', token?.substring(0, 30) + '...');
      
      const doctorResponse = await axios.get('https://localhost:7000/api/Doctors/current', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const doctorBasic = doctorResponse.data;
      console.log('✅ Found doctor data:', doctorBasic);
      
      if (doctorBasic && doctorBasic.doctorId) {
        // Get doctor locations separately
        try {
          const locationsResponse = await axios.get(`https://localhost:7000/api/Locations/doctor/${doctorBasic.doctorId}`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          
          const doctorWithLocations = {
            ...doctorBasic,
            locations: locationsResponse.data || []
          };
          
          console.log('🏥 Doctor with locations:', doctorWithLocations);
          setDoctorProfile(doctorWithLocations);
        } catch (locationError) {
          console.log('⚠️ Could not fetch locations, using basic profile:', locationError);
          setDoctorProfile({ ...doctorBasic, locations: [] });
        }
      } else {
        console.log('❌ No doctor data in response');
        setDoctorProfile(null);
      }
    } catch (doctorError) {
      console.error('❌ Doctor profile API error:', doctorError.response?.status, doctorError.response?.data);
      console.log('📝 Error details:', {
        status: doctorError.response?.status,
        message: doctorError.message,
        data: doctorError.response?.data
      });
      
      if (doctorError.response?.status === 404) {
        console.log('🔴 Doctor profile not found (404) - needs registration');
      }
      
      setDoctorProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const loadPatientProfile = async (email, token) => {
    try {
      // Use the new /current endpoint to get patient profile
      try {
        const patientResponse = await axios.get('https://localhost:7000/api/Patients/current', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        const patientData = patientResponse.data;
        console.log('Found patient data:', patientData);  
        const profile = {
          patientId: patientData.patientId,
          userId: patientData.userId,
          name: patientData.name,
          email: email,
          phone: patientData.phone,
          address: patientData.address,
          dateOfBirth: patientData.dob,
          gender: patientData.gender,
          emergencyContact: patientData.emergencyContact
        };
        console.log('Setting patient profile:', profile);
        setPatientProfile(profile);
      } catch (patientError) {
        console.log('No patient profile found, user needs to complete registration:', patientError);
        // Set minimal profile to indicate user exists but needs to complete profile
        const nameFromEmail = email.split('@')[0];
        const profile = {
          userId: null, // Will be set from JWT token
          name: null, // Indicates incomplete profile
          email: email,
          needsCompletion: true
        };
        console.log('Setting incomplete patient profile:', profile);
        setPatientProfile(profile);
      }
    } catch (error) {
      console.error('Failed to load patient profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async () => {
    console.log('Login function called');
    const savedToken = localStorage.getItem('token');
    const savedEmail = localStorage.getItem('userEmail');
    const savedRole = localStorage.getItem('userRole');
    
    console.log('Login data:', { savedToken: savedToken?.substring(0, 20) + '...', savedEmail, savedRole });
    
    setIsLoggedIn(true);
    setToken(savedToken);
    setUserRole(savedRole);
    
    if (savedToken && savedEmail) {
      if (savedRole === 'Doctor') {
        console.log('Loading doctor profile');
        await loadDoctorProfile(savedEmail, savedToken);
      } else if (savedRole === 'Patient') {
        console.log('Loading patient profile');
        await loadPatientProfile(savedEmail, savedToken);
      }
    }
  };

  const logout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    setToken(null);
    setUserRole(null);
    setDoctorProfile(null);
    setPatientProfile(null);
  };

  const updateDoctorProfile = () => {
    const savedToken = localStorage.getItem('token');
    const savedEmail = localStorage.getItem('userEmail');
    if (savedToken && savedEmail) {
      setLoading(true);
      loadDoctorProfile(savedEmail, savedToken);
    }
  };

  const updatePatientProfile = async () => {
    const savedToken = localStorage.getItem('token');
    const savedEmail = localStorage.getItem('userEmail');
    if (savedToken && savedEmail) {
      setLoading(true);
      await loadPatientProfile(savedEmail, savedToken);
      return true;
    }
    return false;
  };

  const value = {
    isLoggedIn,
    token,
    userRole,
    doctorProfile,
    patientProfile,
    loading,
    login,
    logout,
    updateDoctorProfile,
    updatePatientProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};