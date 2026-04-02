import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { LogOut } from 'lucide-react';

const NavMobileActions = ({ user, handleLogout, closeMenu }) => (
  <div className="mobile-footer-actions">
    {user ? (
      <button onClick={handleLogout} className="logout-btn-mobile">
        <LogOut size={18} /> Logout
      </button>
    ) : (
      <div className="mobile-auth-buttons">
        <NavLink to="/login" className="mobile-auth-item login-btn-mobile" onClick={closeMenu}>
          Login
        </NavLink>
        <Link to="/register" className="mobile-auth-item register-btn-mobile" onClick={closeMenu}>
          Get Started
        </Link>
      </div>
    )}
  </div>
);

export default NavMobileActions;
