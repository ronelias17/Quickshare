import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';

const UpsellSection = ({ user }) => {
  if (user) return null;

  return (
    <section className="upsell-section">
      <div className="upsell-content">
        <h2>Get More with an Account</h2>
        <p>Guests can share quickly, but registered users get the powerhouse features.</p>

        <div className="benefits-list">
          <div className="benefit-item">
            <CheckCircle2 size={20} className="check-icon" />
            <span>Longer expiration times (up to 1 day)</span>
          </div>
          <div className="benefit-item">
            <CheckCircle2 size={20} className="check-icon" />
            <span>Higher file size limits</span>
          </div>
          <div className="benefit-item">
            <CheckCircle2 size={20} className="check-icon" />
            <span>Manage & Delete active files via Dashboard</span>
          </div>
          <div className="benefit-item">
            <CheckCircle2 size={20} className="check-icon" />
            <span>Save Email Distribution Groups</span>
          </div>
        </div>

        <Link to="/register" className="btn btn-primary btn-large">
          Sign Up for Free
        </Link>
      </div>
    </section>
  );
};

export default UpsellSection;
