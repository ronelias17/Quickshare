import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion, Home } from 'lucide-react'; 
import '../css/NotFound.css'; 

export default function NotFound() {
  return (
    <div className="not-found-container">
      <div className="not-found-content">
        
        {/* Animated Icon */}
        <div className="icon-wrapper floating">
          <FileQuestion size={80} strokeWidth={1.5} />
        </div>

        <h1 className="error-code">404</h1>
        <h2 className="error-title">Page Not Found</h2>
        
        <p className="error-description">
          The file or page you are looking for might have expired, 
          been deleted, or never existed in the first place.
        </p>

        <div className="action-buttons">
          <Link to="/" className="btn btn-primary btn-large">
            <Home size={20} />
            Back to Home
          </Link>
        </div>

      </div>
    </div>
  );
}