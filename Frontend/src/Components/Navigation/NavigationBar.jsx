import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import { User as UserIcon } from "lucide-react";
import FileSearch from "./FileSearch";
import "../../css/Navbar.css";

import NavLogo from "./NavLogo";
import NavLinks from "./NavLinks";
import NavMobileButton from "./NavMobileButton";
import NavDesktopActions from "./NavDesktopActions";
import NavMobileActions from "./NavMobileActions";

export default function NavigationBar() {
  const { user, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setIsMenuOpen(false);
    navigate("/");
  };

  const closeMenu = () => setIsMenuOpen(false);
  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  return (
    <>
      <nav className="navbar">
        <div className="nav-container">

          {/* Top Bar: Logo + Hamburger */}
          <div className="nav-top-bar">
            <NavLogo onClick={closeMenu} />
            <NavMobileButton isMenuOpen={isMenuOpen} toggleMenu={toggleMenu} />
          </div>

          {/* Sliding Menu Content */}
          <div className={`nav-content ${isMenuOpen ? "active" : ""}`}>

            {/* Mobile Greeting */}
            {user && (
              <div className="mobile-greeting-section">
                <div className="user-avatar-circle">
                  <UserIcon size={18} />
                </div>
                <span className="user-name-text">Hi, {user.name}</span>
              </div>
            )}

            {/* Nav Links */}
            <NavLinks user={user} closeMenu={closeMenu} />

            {/* Search */}
            <div className="nav-search-wrapper">
              <FileSearch />
            </div>

            {/* Desktop: Greeting + Logout or Login/Register */}
            <NavDesktopActions user={user} handleLogout={handleLogout} closeMenu={closeMenu} />

            {/* Mobile: Logout or Login/Register */}
            <NavMobileActions user={user} handleLogout={handleLogout} closeMenu={closeMenu} />

          </div>
        </div>
      </nav>

      {/* Mobile Backdrop */}
      {isMenuOpen && <div className="mobile-backdrop" onClick={closeMenu} />}
    </>
  );
}
