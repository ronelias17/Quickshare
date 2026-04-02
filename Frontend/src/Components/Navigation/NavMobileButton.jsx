import React from 'react';
import { Menu, X } from 'lucide-react';

const NavMobileButton = ({ isMenuOpen, toggleMenu }) => (
  <button className="mobile-menu-btn" onClick={toggleMenu}>
    {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
  </button>
);

export default NavMobileButton;
