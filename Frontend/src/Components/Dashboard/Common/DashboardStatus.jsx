import React from 'react';
import { Loader2, AlertCircle, RotateCcw } from 'lucide-react';

const DashboardStatus = ({ loading, error, onRetry, title, message }) => {
  if (loading) {
    return (
      <div className="dashboard-status-container">
        <Loader2 className="spin" size={48} color="#2563eb" />
        <h3>{title || 'Gathering Analytics...'}</h3>
        <p>{message || 'Crunching the numbers for you.'}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-status-container">
        <div className="error-icon-box">
          <AlertCircle size={40} />
        </div>
        <h3>{title || 'Oops! Unable to load data'}</h3>
        <p>{message || "We couldn't fetch your dashboard content right now."}</p>
        {onRetry && (
          <button onClick={onRetry} className="btn-retry">
            <RotateCcw size={18} /> Try Again
          </button>
        )}
      </div>
    );
  }

  return null;
};

export default DashboardStatus;
