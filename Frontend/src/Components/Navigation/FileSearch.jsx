import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, AlertCircle } from 'lucide-react';
import '../../css/FileSearch.css'; 

export default function FileSearch() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSearch = () => {
    // Helper function to show error for 2 seconds
    const showTemporaryError = (msg) => {
      setError(msg);
      setTimeout(() => {
        setError('');
      }, 2000); 
    };

    // 1. Validation: Must be exactly 8 chars, A-Z, a-z, 0-9
    const base62Regex = /^[a-zA-Z0-9]{8}$/;

    if (!code) {
      showTemporaryError("Please enter a code.");
      return;
    }

    if (!base62Regex.test(code)) {
      showTemporaryError("Invalid code. 8 characters between A-z, 0-9.");
      return;
    }
    
    navigate(`/download/${code}`);

    setCode('');
  };

  // Allow pressing "Enter" to trigger search since we removed the form
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="file-search-container">
      {/* Changed form to div */}
      <div className="search-bar">
        <Search className="search-icon" size={20} />
        
        <input 
          type="text" 
          className="search-input"
          placeholder="Enter 8-digit code (e.g. Ab3d9XyZ)" 
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={handleKeyDown} /* Added Enter key listener */
          maxLength={8} 
        />
        
        {/* Changed type="submit" to onClick */}
        <button className="go-btn" onClick={handleSearch}>
          <ArrowRight size={20} />
        </button>
      </div>

      {/* Error Message appears below if needed */}
      {error && (
        <div className="error-message">
          <AlertCircle size={16} /> {error}
        </div>
      )}
    </div>
  );
}