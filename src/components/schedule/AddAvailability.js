import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './AddAvailability.css';

function AddAvailability({ doctorProfile }) {
  const [formData, setFormData] = useState({
    locationName: '',
    date: '',
    startTime: '',
    endTime: '',
    status: 'Available'
  });

  const [locations, setLocations] = useState([]);
  const [filteredLocations, setFilteredLocations] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios.get('https://localhost:7000/api/Locations', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (res.data && res.data.length > 0) {
          const uniqueLocations = Array.from(
            new Map(res.data.map(l => [l.city, l])).values()
          );
          setLocations(uniqueLocations);
        } else {
          toast.info('ℹ️ No locations found in the system.');
        }
      })
      .catch(err => {
        console.error('Error fetching locations:', err);
        toast.error('❌ Failed to load locations. Please check your connection.');
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'locationName') {
      const filtered = locations.filter(l =>
        l.city.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredLocations(filtered);
    }
  };

  const handleSelectLocation = (city) => {
    setFormData(prev => ({ ...prev, locationName: city }));
    setFilteredLocations([]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!doctorProfile?.doctorId) {
      toast.error('❌ Doctor profile not found. Please complete your profile first.');
      return;
    }

    const selectedLocation = locations.find(l => l.city === formData.locationName);
    if (!selectedLocation) {
      toast.error('❌ Please select a valid location.');
      return;
    }

    if (!formData.date) {
      toast.error('❌ Please select a date.');
      return;
    }

    if (!formData.startTime) {
      toast.error('❌ Please select start time.');
      return;
    }

    if (!formData.endTime) {
      toast.error('❌ Please select end time.');
      return;
    }

    if (formData.endTime <= formData.startTime) {
      toast.error('❌ End time must be greater than start time.');
      return;
    }

    const selectedDate = new Date(formData.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      toast.error('❌ Cannot add availability for past dates.');
      return;
    }

    const formatTime = (time) => time.length === 5 ? `${time}:00` : time;

    const payload = {
      doctorId: doctorProfile.doctorId,
      locationId: selectedLocation.locationId,
      date: formData.date,
      startTime: formatTime(formData.startTime),
      endTime: formatTime(formData.endTime),
      status: formData.status
    };

    const token = localStorage.getItem('token');
    axios.post('https://localhost:7000/api/Availability', payload, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(() => {
        toast.success(`✅ Availability added successfully for Dr. ${doctorProfile?.name} on ${formData.date}!`);
        setFormData({
          locationName: '',
          date: '',
          startTime: '',
          endTime: '',
          status: 'Available'
        });
      })
      .catch((error) => {
        console.error('Add error:', error);
        const status = error.response?.status;
        const message = error.response?.data?.message || error.response?.data;

        if (status === 400) {
          toast.error('❌ Invalid data provided. Please check all fields.');
        } else if (status === 404) {
          toast.error('❌ Doctor or location not found.');
        } else if (status === 409) {
          toast.warning('⚠️ Availability slot already exists for this doctor at this time.');
        } else if (status === 422) {
          toast.error('❌ Invalid time format or date.');
        } else if (status === 500) {
          toast.error('❌ Server error. Please try again later.');
        } else if (message) {
          toast.error(`❌ ${message}`);
        } else {
          toast.error('❌ Failed to add availability. Please try again.');
        }
      });
  };

  return (
    <form className="availability-form" onSubmit={handleSubmit}>
      <h2 className="form-title">Add Availability - Dr. {doctorProfile?.name}</h2>

      <div className="form-row">
        <label htmlFor="locationName">City:</label>
        <input
          type="text"
          id="locationName"
          name="locationName"
          placeholder="Search City"
          value={formData.locationName}
          onChange={handleChange}
          autoComplete="off"
          required
        />
        {filteredLocations.length > 0 && (
          <ul className="dropdown">
            {filteredLocations.map(l => (
              <li key={l.locationId} onClick={() => handleSelectLocation(l.city)}>
                {l.city}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="form-row">
        <label htmlFor="date">Date:</label>
        <input
          type="date"
          id="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-row">
        <label htmlFor="startTime">Start Time:</label>
        <input
          type="time"
          id="startTime"
          name="startTime"
          value={formData.startTime}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-row">
        <label htmlFor="endTime">End Time:</label>
        <input
          type="time"
          id="endTime"
          name="endTime"
          value={formData.endTime}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-row">
        <label htmlFor="status">Status:</label>
        <select
          id="status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          required
        >
          <option value="Available">Available</option>
          <option value="Unavailable">Unavailable</option>
        </select>
      </div>

      <div className="submit-row">
        <button type="submit">Submit</button>
      </div>
    </form>
  );
}

export default AddAvailability;