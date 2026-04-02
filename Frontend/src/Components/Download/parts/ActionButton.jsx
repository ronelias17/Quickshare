import React from 'react';
import { Download, Ban, Loader2 } from 'lucide-react';

const ActionButton = ({ 
  status, 
  isDisabled, 
  isExpired, 
  isLimitReached, 
  handleDownload 
}) => {
  return (
    <button 
      className="btn-download"
      onClick={handleDownload}
      disabled={status === 'downloading' || isDisabled}
      style={{
        backgroundColor: isDisabled ? '#ef4444' : undefined,
        opacity: isDisabled ? 0.8 : 1,
        cursor: isDisabled ? 'not-allowed' : 'pointer'
      }}
    >
      {isExpired ? (
         <><Ban size={20} /> File Expired</>
      ) : isLimitReached ? (
         <><Ban size={20} /> Limit Reached</>
      ) : status === 'downloading' ? (
         <><Loader2 className="spin" size={20}/> Downloading...</>
      ) : (
         <><Download size={20} /> Download File</>
      )}
    </button>
  );
};

export default ActionButton;
