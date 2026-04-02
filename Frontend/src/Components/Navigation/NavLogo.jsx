import React from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud } from 'lucide-react';

const NavLogo = ({ onClick }) => (
  <Link to="/" className="nav-logo" onClick={onClick}>
    <div className="logo-icon-box">
      <UploadCloud size={20} />
    </div>
    QuickShare
  </Link>
);

export default NavLogo;
