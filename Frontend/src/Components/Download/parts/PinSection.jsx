import React from 'react';
import { ShieldAlert } from 'lucide-react';

const PinSection = ({ pin, setPin, errorMsg }) => {
  return (
    <div className="pin-section">
      <div className="pin-label">
        <ShieldAlert size={18} color="#f59e0b" />
        <span>This file is password protected</span>
      </div>
      <input 
        type="text" 
        placeholder="Enter 4-Digit PIN"
        maxLength="4"
        className={`pin-input ${errorMsg && errorMsg.includes('PIN') ? 'error-border' : ''}`}
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/\D/g,''))}
      />
    </div>
  );
};

export default PinSection;
