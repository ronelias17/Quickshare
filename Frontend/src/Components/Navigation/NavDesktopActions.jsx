import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { LogOut } from 'lucide-react';

const NavDesktopActions = ({ user, handleLogout, closeMenu }) => (
  <div className="nav-group desktop-user-actions">
    {user ? (
      <>
        <span className="desktop-greeting">Hi, {user.name}</span>
        <button onClick={handleLogout} className="logout-btn">
          <LogOut size={16} /> Logout
        </button>
      </>
    ) : (
      <>
        <NavLink to="/login" className="nav-item" onClick={closeMenu}>Login</NavLink>
        <Link to="/register" className="nav-item register-btn" onClick={closeMenu}>Get Started</Link>
      </>
    )}
  </div>
);

export default NavDesktopActions;
