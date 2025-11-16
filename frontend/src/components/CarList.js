import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const CarList = ({ ownerView = false }) => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCars();
  }, [ownerView]);

  const fetchCars = async () => {
    try {
      const endpoint = ownerView ? '/api/cars/owner/my-cars' : '/api/cars';
      const res = await axios.get(endpoint);
      setCars(res.data);
    } catch (error) {
      setError('Failed to fetch cars');
    }
    setLoading(false);
  };

  const deleteCar = async (id) => {
    if (window.confirm('Are you sure you want to delete this car?')) {
      try {
        await axios.delete(`/api/cars/${id}`);
        setCars(cars.filter(car => car._id !== id));
      } catch (error) {
        setError('Failed to delete car');
      }
    }
  };

  if (loading) return <div>Loading cars...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div>
      <h2>{ownerView ? 'My Cars' : 'Available Cars'}</h2>
      {ownerView && <Link to="/add-car">Add New Car</Link>}
      <div>
        {cars.map(car => (
          <div key={car._id}>
            <img src={car.imageUrl} alt={car.type} />
            <div>
              <h3>{car.type}</h3>
              <p>Rate: ${car.rate}/hour</p>
              <p>Owner: {car.owner?.name || 'N/A'}</p>
              {car.availableTimes && car.availableTimes.length > 0 && (
                <p>Available: {new Date(car.availableTimes[0].start).toLocaleDateString()} - {new Date(car.availableTimes[0].end).toLocaleDateString()}</p>
              )}
              {ownerView ? (
                <div>
                  <Link to={`/edit-car/${car._id}`}>Edit</Link>
                  <button onClick={() => deleteCar(car._id)}>Delete</button>
                </div>
              ) : (
                <Link to={`/my-bookings`}>Book Now</Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CarList;
