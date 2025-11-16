import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = ({ user, logout }) => {
  return (
    <nav>
      <h1><Link to="/">Car Rental Service</Link></h1>
      <div>
        <Link to="/cars">Cars</Link>
        {user ? (
          <>
            {user.role === 'owner' && (
              <>
                <Link to="/add-car">Add Car</Link>
                <Link to="/my-cars">My Cars</Link>
                <Link to="/bookings">Bookings</Link>
              </>
            )}
            {user.role === 'user' && (
              <Link to="/my-bookings">My Bookings</Link>
            )}
            <span>Welcome, {user.name}</span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
