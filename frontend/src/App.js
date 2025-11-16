import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import CarList from './components/CarList';
import CarForm from './components/CarForm';
import BookingList from './components/BookingList';
import MyBookings from './components/MyBookings';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const res = await axios.get('/api/auth/me');
      setUser(res.data);
    } catch (error) {
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
    }
    setLoading(false);
  };

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem('token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <Router>
      <div className="App">
        <Navbar user={user} logout={logout} />
        <div className="container">
          <Routes>
            <Route path="/" element={<CarList />} />
            <Route path="/login" element={user ? <Navigate to="/" /> : <Login login={login} />} />
            <Route path="/register" element={user ? <Navigate to="/" /> : <Register login={login} />} />
            <Route path="/cars" element={<CarList />} />
            <Route path="/add-car" element={user?.role === 'owner' ? <CarForm /> : <Navigate to="/" />} />
            <Route path="/edit-car/:id" element={user?.role === 'owner' ? <CarForm /> : <Navigate to="/" />} />
            <Route path="/my-cars" element={user?.role === 'owner' ? <CarList ownerView={true} /> : <Navigate to="/" />} />
            <Route path="/bookings" element={user?.role === 'owner' ? <BookingList /> : <Navigate to="/" />} />
            <Route path="/my-bookings" element={user?.role === 'user' ? <MyBookings /> : <Navigate to="/" />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
