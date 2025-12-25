import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { toast } from 'react-toastify';
import './ManageAvailability.css';

function ManageAvailability({ doctorProfile }) {
  const [availabilities, setAvailabilities] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({});
  const [doctorOptions, setDoctorOptions] = useState([]);
  const [locationOptions, setLocationOptions] = useState([]);
  const [doctorLocationMap, setDoctorLocationMap] = useState({});
  const [search, setSearch] = useState({ date: '', locationName: '' });
  const [availabilityDates, setAvailabilityDates] = useState([]);
  const [showCalendar, setShowCalendar] = useState(true);

  const fetchAvailabilities = () => {
    const token = localStorage.getItem('token');
    axios.get('https://localhost:7000/api/Availability/with-names', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (res.data && res.data.length > 0) {
          setAvailabilities(res.data);

          const uniqueDoctors = [];
          const seen = new Set();
          res.data.forEach(a => {
            const key = `${a.doctorId}-${a.doctorName}`;
            if (!seen.has(key)) {
              seen.add(key);
              uniqueDoctors.push({ doctorId: a.doctorId, doctorName: a.doctorName });
            }
          });
          setDoctorOptions(uniqueDoctors);

          const uniqueLocations = Array.from(new Set(res.data.map(a => a.locationName)));
          setLocationOptions(uniqueLocations);

          const map = {};
          res.data.forEach(a => {
            const key = `${a.doctorId}`;
            if (!map[key]) map[key] = new Set();
            map[key].add(a.locationName);
          });
          setDoctorLocationMap(map);
        } else {
          setAvailabilities([]);
          setDoctorOptions([]);
          setLocationOptions([]);
          setDoctorLocationMap({});
        }
      })
      .catch(err => {
        console.error('Error fetching availabilities:', err);
        toast.error('❌ Failed to load availability data. Please check your connection.');
      });
  };

  useEffect(() => {
    fetchAvailabilities();
  }, []);

  // Separate effect to handle doctor profile locations
  useEffect(() => {
    if (doctorProfile?.locations && doctorProfile.locations.length > 0) {
      const doctorId = doctorProfile.doctorId;
      console.log('Adding doctor profile locations:', doctorProfile.locations);
      
      setDoctorLocationMap(prev => {
        const newMap = { ...prev };
        if (!newMap[doctorId]) {
          newMap[doctorId] = new Set();
        }
        
        doctorProfile.locations.forEach(loc => {
          if (loc.city) {
            newMap[doctorId].add(loc.city);
          }
        });
        
        console.log('Updated doctor location map:', newMap);
        return newMap;
      });
    }
  }, [doctorProfile]);

  // Add effect to refresh data when component becomes visible
  useEffect(() => {
    const handleFocus = () => {
      fetchAvailabilities();
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const handleSearchChange = (e) => {
    const { name, value } = e.target;
    setSearch(prev => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    if (doctorProfile?.doctorId) {
      const now = new Date();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const currentTime = now.getHours() * 60 + now.getMinutes();
     
      const doctorAvailabilities = availabilities.filter(a => {
        const availabilityDate = new Date(a.date);
        const isToday = availabilityDate.getTime() === today.getTime();
       
        if (isToday) {
          const startTime = a.startTime.split(':');
          const slotMinutes = parseInt(startTime[0]) * 60 + parseInt(startTime[1]);
          return a.doctorId === doctorProfile.doctorId &&
                 a.status === 'Available' &&
                 slotMinutes > currentTime;
        } else {
          return a.doctorId === doctorProfile.doctorId &&
                 a.status === 'Available' &&
                 availabilityDate > today;
        }
      });
      const dates = doctorAvailabilities.map(a => a.date.split('T')[0]);
      setAvailabilityDates([...new Set(dates)]);
    } else {
      setAvailabilityDates([]);
    }
  }, [doctorProfile, availabilities]);

  const handleSearchSubmit = () => {
    const { date, locationName } = search;

    if (!date && !locationName) {
      toast.error('❌ Please select at least one search criteria.');
      return;
    }

    if (locationName && doctorLocationMap[doctorProfile?.doctorId] && !doctorLocationMap[doctorProfile?.doctorId].has(locationName)) {
      toast.warning(`⚠️ Dr. ${doctorProfile?.name} is not linked to ${locationName}.`);
      setFiltered([]);
      return;
    }

    const now = new Date();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const currentTime = now.getHours() * 60 + now.getMinutes();
   
    const filteredData = availabilities.filter(a => {
      const availabilityDate = new Date(a.date);
      const isToday = availabilityDate.getTime() === today.getTime();
     
      let timeValid = true;
      if (isToday) {
        const startTime = a.startTime.split(':');
        const slotMinutes = parseInt(startTime[0]) * 60 + parseInt(startTime[1]);
        timeValid = slotMinutes > currentTime;
      }
     
      return (!date || a.date.includes(date)) &&
             (a.doctorId === doctorProfile?.doctorId) &&
             (!locationName || a.locationName === locationName) &&
             (availabilityDate > today || (isToday && timeValid));
    });

    if (filteredData.length === 0) {
      toast.info('ℹ️ No availability records found matching your search criteria.');
    } else {
      toast.success(`✅ Found ${filteredData.length} availability record(s).`);
    }

    const sorted = filteredData.sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      if (dateA < dateB) return -1;
      if (dateA > dateB) return 1;

      const doctorA = a.doctorName.toLowerCase();
      const doctorB = b.doctorName.toLowerCase();
      if (doctorA < doctorB) return -1;
      if (doctorA > doctorB) return 1;

      const timeA = a.startTime;
      const timeB = b.startTime;
      if (timeA < timeB) return -1;
      if (timeA > timeB) return 1;

      return 0;
    });

    setFiltered(sorted);
  };

  const handleEdit = (availability) => {
    setEditingId(availability.availabilityId);
    setFormData({ ...availability });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({});
    toast.info('ℹ️ Edit cancelled.');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleUpdate = () => {
    const formatTime = (time) => time.length === 5 ? `${time}:00` : time;

    if (!formData.startTime || !formData.endTime) {
      toast.error('❌ Please provide both start and end times.');
      return;
    }

    if (formData.endTime <= formData.startTime) {
      toast.error('❌ End time must be greater than start time.');
      return;
    }

    const payload = {
      doctorId: formData.doctorId,
      locationId: formData.locationId,
      date: formData.date,
      startTime: formatTime(formData.startTime),
      endTime: formatTime(formData.endTime),
      status: formData.status
    };

    axios.put(`https://localhost:7000/api/Availability/${formData.availabilityId}`, payload)
      .then((response) => {
        toast.success(`✅ Status changed to ${formData.status} for ${formData.doctorName}!`);
       
        const updatedAvailabilities = availabilities.map(a =>
          a.availabilityId === formData.availabilityId ? { ...a, ...payload, doctorName: formData.doctorName, locationName: formData.locationName } : a
        );
        setAvailabilities(updatedAvailabilities);
       
        const updatedFiltered = filtered.map(a =>
          a.availabilityId === formData.availabilityId ? { ...a, ...payload, doctorName: formData.doctorName, locationName: formData.locationName } : a
        );
        setFiltered(updatedFiltered);
       
        setEditingId(null);
        setFormData({});
      })
      .catch(err => {
        console.error('Update error:', err);
        const status = err.response?.status;
        const message = err.response?.data?.message || err.response?.data;
       
        if (status === 404) {
          toast.error('❌ Availability record not found.');
        } else if (status === 400) {
          toast.error('❌ Invalid data provided.');
        } else if (status === 409) {
          toast.warning('⚠️ Conflicting availability slot exists.');
        } else if (status === 500) {
          toast.error('❌ Server error. Please try again later.');
        } else if (message) {
          toast.error(`❌ ${message}`);
        } else {
          toast.error('❌ Failed to update availability.');
        }
      });
  };

  const handleDelete = (id) => {
    const availability = availabilities.find(a => a.availabilityId === id);
   
    axios.delete(`https://localhost:7000/api/Availability/${id}`)
      .then(() => {
        toast.success(`✅ Availability deleted successfully for ${availability?.doctorName}.`);
       
        const updatedAvailabilities = availabilities.filter(a => a.availabilityId !== id);
        setAvailabilities(updatedAvailabilities);
       
        const updatedFiltered = filtered.filter(a => a.availabilityId !== id);
        setFiltered(updatedFiltered);
      })
      .catch(err => {
        console.error('Delete error:', err);
        const status = err.response?.status;
        const message = err.response?.data?.message || err.response?.data;
       
        if (status === 404) {
          toast.error('❌ Availability record not found.');
        } else if (status === 409) {
          toast.warning('⚠️ Cannot delete availability. It may be linked to existing appointments.');
        } else if (status === 500) {
          toast.error('❌ Server error. Please try again later.');
        } else if (message) {
          toast.error(`❌ ${message}`);
        } else {
          toast.error('❌ Failed to delete availability.');
        }
      });
  };

  return (
    <div className="manage-container">
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
        <h2>Manage Availability - Dr. {doctorProfile?.name}</h2>
        <button 
          onClick={fetchAvailabilities}
          style={{
            background: '#10b981', 
            color: 'white', 
            border: 'none', 
            padding: '0.5rem 1rem', 
            borderRadius: '6px', 
            cursor: 'pointer',
            fontSize: '0.9rem'
          }}
        >
          🔄 Refresh
        </button>
      </div>

      <div className="search-row">
        <select name="locationName" value={search.locationName} onChange={handleSearchChange}>
          <option value="">Select City</option>
          {doctorProfile?.doctorId && doctorLocationMap[doctorProfile.doctorId] && doctorLocationMap[doctorProfile.doctorId].size > 0 ? 
            [...doctorLocationMap[doctorProfile.doctorId]].map(city => (
              <option key={city} value={city}>{city}</option>
            )) : 
            doctorProfile?.locations && doctorProfile.locations.length > 0 ?
            doctorProfile.locations.map(loc => (
              <option key={loc.city} value={loc.city}>{loc.city}</option>
            )) :
            <option disabled>No locations available</option>
          }
        </select>
      </div>

      {doctorProfile?.doctorId && (
        <div className="calendar-container">
          {!showCalendar && search.date && (
            <div className="calendar-toggle">
              <button className="calendar-btn" onClick={() => setShowCalendar(true)}>
                📅 {search.date}
              </button>
            </div>
          )}
          {showCalendar && (
            <>
              <Calendar
                onChange={(date) => {
                  const year = date.getFullYear();
                  const month = String(date.getMonth() + 1).padStart(2, '0');
                  const day = String(date.getDate()).padStart(2, '0');
                  const dateStr = `${year}-${month}-${day}`;
                  setSearch(prev => ({ ...prev, date: dateStr }));
                  setShowCalendar(false);
                }}
                value={search.date ? new Date(search.date) : new Date()}
                tileClassName={({ date }) => {
                  const year = date.getFullYear();
                  const month = String(date.getMonth() + 1).padStart(2, '0');
                  const day = String(date.getDate()).padStart(2, '0');
                  const dateStr = `${year}-${month}-${day}`;
                  return availabilityDates.includes(dateStr) ? 'appointment-date' : null;
                }}
              />
            </>
          )}
          {search.date && (
            <div className="selected-date">
              <p>Selected: {search.date}</p>
              <button onClick={handleSearchSubmit}>Search</button>
            </div>
          )}
        </div>
      )}

      {filtered.length > 0 && (
        <table className="center-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Start</th>
              <th>End</th>
              <th>Status</th>
              <th>City</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(a => (
              <tr key={a.availabilityId}>
                <td>
                  {editingId === a.availabilityId
                    ? new Date(formData.date).toLocaleDateString()
                    : new Date(a.date).toLocaleDateString()}
                </td>
                <td>
                  {editingId === a.availabilityId ? (
                    <input type="time" name="startTime" value={formData.startTime} onChange={handleChange} />
                  ) : (
                    a.startTime
                  )}
                </td>
                <td>
                  {editingId === a.availabilityId ? (
                    <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} />
                  ) : (
                    a.endTime
                  )}
                </td>
                <td>
                  {editingId === a.availabilityId ? (
                    <select name="status" value={formData.status} onChange={handleChange}>
                      <option value="Available">Available</option>
                      <option value="Unavailable">Unavailable</option>
                    </select>
                  ) : (
                    a.status
                  )}
                </td>
                <td>
                  {editingId === a.availabilityId ? (
                    <select name="locationId" value={formData.locationId} onChange={handleChange}>
                      {[...doctorLocationMap[a.doctorId]].map(city => (
                        <option key={city} value={formData.locationId}>{city}</option>
                      ))}
                    </select>
                  ) : (
                    a.locationName
                  )}
                </td>
                <td>
                  <div className="action-buttons">
                    {editingId === a.availabilityId ? (
                      <>
                        <button className="update-btn" onClick={handleUpdate}>
                          Update
                        </button>
                        <button className="cancel-btn" onClick={handleCancel}>
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button className="edit-btn" onClick={() => handleEdit(a)}>
                          Edit
                        </button>
                        <button className="delete-btn" onClick={() => handleDelete(a.availabilityId)}>
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default ManageAvailability;