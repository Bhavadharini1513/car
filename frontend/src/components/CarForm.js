import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const CarForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    type: '',
    imageUrl: '',
    rate: '',
    availableTimes: [{ start: '', end: '' }]
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (id) {
      fetchCar();
    }
  }, [id]);

  const fetchCar = async () => {
    try {
      const res = await axios.get(`/api/cars/${id}`);
      setFormData({
        type: res.data.type,
        imageUrl: res.data.imageUrl,
        rate: res.data.rate,
        availableTimes: res.data.availableTimes || [{ start: '', end: '' }]
      });
    } catch (error) {
      setError('Failed to fetch car details');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleTimeChange = (index, field, value) => {
    const newTimes = [...formData.availableTimes];
    newTimes[index][field] = value;
    setFormData({ ...formData, availableTimes: newTimes });
  };

  const addTimeSlot = () => {
    setFormData({
      ...formData,
      availableTimes: [...formData.availableTimes, { start: '', end: '' }]
    });
  };

  const removeTimeSlot = (index) => {
    const newTimes = formData.availableTimes.filter((_, i) => i !== index);
    setFormData({ ...formData, availableTimes: newTimes });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (id) {
        await axios.put(`/api/cars/${id}`, formData);
        setSuccess('Car updated successfully');
      } else {
        await axios.post('/api/cars', formData);
        setSuccess('Car added successfully');
      }
      setTimeout(() => navigate('/my-cars'), 2000);
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed');
    }
  };

  return (
    <div>
      <h2>{id ? 'Edit Car' : 'Add New Car'}</h2>
      {error && <div>{error}</div>}
      {success && <div>{success}</div>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Car Type:</label>
          <input
            type="text"
            name="type"
            value={formData.type}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Image URL:</label>
          <input
            type="url"
            name="imageUrl"
            value={formData.imageUrl}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Rate per Hour ($):</label>
          <input
            type="number"
            name="rate"
            value={formData.rate}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Available Times:</label>
          {formData.availableTimes.map((time, index) => (
            <div key={index}>
              <input
                type="datetime-local"
                value={time.start}
                onChange={(e) => handleTimeChange(index, 'start', e.target.value)}
                required
              />
              <span> to </span>
              <input
                type="datetime-local"
                value={time.end}
                onChange={(e) => handleTimeChange(index, 'end', e.target.value)}
                required
              />
              {formData.availableTimes.length > 1 && (
                <button type="button" onClick={() => removeTimeSlot(index)}>Remove</button>
              )}
            </div>
          ))}
          <button type="button" onClick={addTimeSlot}>Add Time Slot</button>
        </div>
        <button type="submit">{id ? 'Update Car' : 'Add Car'}</button>
      </form>
    </div>
  );
};

export default CarForm;
