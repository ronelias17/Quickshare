import React, { useContext } from 'react';
import { useNavigate } from "react-router-dom";
import { DownloadContext } from '../../Context/DownloadContext';
import { Loader2, AlertCircle, Home } from 'lucide-react';

export default function StatusView() {
  const { status, errorMsg } = useContext(DownloadContext);
  const navigate = useNavigate(); 
  const goHome = () => {
    navigate('/'); 
  };
  
  if (status === 'loading') {
    return (
      <div className="download-container center-view">
        <div className="status-card">
            <Loader2 className="spin" size={50} color="#2563eb" style={{ marginBottom: '20px' }} />
            <p>Looking for your file...</p>
        </div>
      </div>
    );
  }

  if (status === 'expired') {
    return (
      <div className="download-container center-view">
        <div className="status-card">
          <div className="status-icon-circle">
             <AlertCircle size={48} color="#ef4444" />
          </div>
          <h2>File Unavailable</h2>
          <p>This file has expired</p>
          
          <button className="btn-home" onClick={goHome}>
            <Home size={16} /> Go Home
          </button>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="download-container center-view">
        <div className="status-card">
          <div className="status-icon-circle">
            <AlertCircle size={48} color="#ef4444" />
          </div>
          <h2>Download Error</h2>
          <p>{errorMsg || "We couldn't process your request at this time."}</p>
          
          <button className="btn-home" onClick={goHome}>
            <Home size={16} /> Go Home
          </button>
        </div>
      </div>
    );
  }

  return null;
}