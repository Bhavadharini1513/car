import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCar, setSelectedCar] = useState('');
  const [bookingData, setBookingData] = useState({ startTime: '', endTime: '' });

  useEffect(() => {
    fetchBookings();
    fetchCars();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await axios.get('/api/bookings/my-bookings');
      setBookings(res.data);
    } catch (error) {
      setError('Failed to fetch bookings');
    }
  };

  const fetchCars = async () => {
    try {
      const res = await axios.get('/api/cars');
      setCars(res.data);
    } catch (error) {
      setError('Failed to fetch cars');
    }
    setLoading(false);
  };

  const handleBookingChange = (e) => {
    setBookingData({ ...bookingData, [e.target.name]: e.target.value });
  };

  const createBooking = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/bookings', {
        carId: selectedCar,
        startTime: bookingData.startTime,
        endTime: bookingData.endTime
      });
      setBookingData({ startTime: '', endTime: '' });
      setSelectedCar('');
      fetchBookings();
      alert('Booking created successfully!');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create booking');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2>My Bookings</h2>
      {error && <div>{error}</div>}

      <div>
        <h3>Book a Car</h3>
        <form onSubmit={createBooking}>
          <div>
            <label>Select Car:</label>
            <select value={selectedCar} onChange={(e) => setSelectedCar(e.target.value)} required>
              <option value="">Choose a car</option>
              {cars.map(car => (
                <option key={car._id} value={car._id}>
                  {car.type} - ${car.rate}/hour (Owner: {car.owner.name})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label>Start Time:</label>
            <input
              type="datetime-local"
              name="startTime"
              value={bookingData.startTime}
              onChange={handleBookingChange}
              required
            />
          </div>
          <div>
            <label>End Time:</label>
            <input
              type="datetime-local"
              name="endTime"
              value={bookingData.endTime}
              onChange={handleBookingChange}
              required
            />
          </div>
          <button type="submit">Book Car</button>
        </form>
      </div>

      <h3>My Booking History</h3>
      {bookings.length === 0 ? (
        <p>No bookings found.</p>
      ) : (
        bookings.map(booking => (
          <div key={booking._id}>
            <h4>{booking.car.type}</h4>
            <p>Rate: ${booking.car.rate}/hour</p>
            <p>Start: {new Date(booking.startTime).toLocaleString()}</p>
            <p>End: {new Date(booking.endTime).toLocaleString()}</p>
            <p>Total Cost: ${booking.totalCost}</p>
            <p>Status: {booking.status}</p>
          </div>
        ))
      )}
    </div>
  );
};

export default MyBookings;
