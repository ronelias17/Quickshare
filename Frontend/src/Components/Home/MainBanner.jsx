import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ShieldCheck } from 'lucide-react';

const MainBanner = ({ user }) => {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <h1 className="hero-title">
          Share Files. <span className="highlight">Securely.</span> Instantly.
        </h1>
        <p className="hero-subtitle">
          Upload files with auto-expiration timers, max download limits, and PIN protection.
          No clutter, just sharing.
        </p>
        <div className="hero-actions">
          <Link to="/upload" className="btn btn-primary">
            Start Uploading <ArrowRight size={20} />
          </Link>
          {!user && (
            <Link to="/register" className="btn btn-secondary">
              Create Free Account
            </Link>
          )}
        </div>
      </div>
      {/* Abstract visual representation of file transfer */}
      <div className="hero-visual">
        <div className="floating-card card-1">
          <Clock size={24} className="icon-blue" />
          <span>Expires in: <strong>10:00</strong></span>
        </div>
        <div className="floating-card card-2">
          <ShieldCheck size={24} className="icon-green" />
          <span>PIN Protected</span>
        </div>
      </div>
    </section>
  );
};

export default MainBanner;
