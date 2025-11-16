import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BookingList = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await axios.get('/api/bookings');
      setBookings(res.data);
    } catch (error) {
      setError('Failed to fetch bookings');
    }
    setLoading(false);
  };

  const updateBookingStatus = async (id, status) => {
    try {
      await axios.put(`/api/bookings/${id}`, { status });
      setBookings(bookings.map(booking =>
        booking._id === id ? { ...booking, status } : booking
      ));
    } catch (error) {
      setError('Failed to update booking status');
    }
  };

  if (loading) return <div>Loading bookings...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div>
      <h2>All Bookings</h2>
      {bookings.length === 0 ? (
        <p>No bookings found.</p>
      ) : (
        bookings.map(booking => (
          <div key={booking._id}>
            <h4>{booking.car.type} - {booking.user.name} ({booking.user.email})</h4>
            <p>Start: {new Date(booking.startTime).toLocaleString()}</p>
            <p>End: {new Date(booking.endTime).toLocaleString()}</p>
            <p>Total Cost: ${booking.totalCost}</p>
            <p>Status: {booking.status}</p>
            <div>
              <button
                onClick={() => updateBookingStatus(booking._id, 'confirmed')}
                disabled={booking.status === 'confirmed'}
              >
                Confirm
              </button>
              <button
                onClick={() => updateBookingStatus(booking._id, 'cancelled')}
                disabled={booking.status === 'cancelled'}
              >
                Cancel
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default BookingList;
