import React from 'react';
import { NavLink } from 'react-router-dom';
import { Upload, LayoutDashboard } from 'lucide-react';

const NavLinks = ({ user, closeMenu }) => (
  <div className="nav-group links-group">
    <NavLink
      to="/upload"
      className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
      onClick={closeMenu}
    >
      <Upload size={18} />
      Upload
    </NavLink>

    {user && (
      <NavLink
        to="/dashboard"
        className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
        onClick={closeMenu}
      >
        <LayoutDashboard size={18} />
        Dashboard
      </NavLink>
    )}
  </div>
);

export default NavLinks;
