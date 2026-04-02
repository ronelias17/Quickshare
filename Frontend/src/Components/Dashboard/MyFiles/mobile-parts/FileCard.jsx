import React from 'react';
import { 
  X, Download, Calendar, HardDrive, Clock, 
  Users, Key 
} from 'lucide-react';

const FileCard = ({ file, onCancel }) => {
  return (
    <div className="mobile-file-card">
      
      {/* --- TOP ROW: Icon + Name --- */}
      <div className="mf-top-row">
        {/* File Ext Box */}
        <div className="mf-ext-box">
          {file.ext}
        </div>

        {/* Filename & ID */}
        <div className="mf-file-info">
          <strong className="mf-filename">
            {file.filename.length >= 20 ? `${file.filename.slice(0, 16)} ...` : file.filename}
          </strong>
          <span className="mf-file-id">
            {file.fileId}
          </span>
        </div>
      </div>

      {/* Absolute Delete Button - Only shown if file is Active */}
      {file.isActive && (
        <div className="mf-cancel-wrapper">
           <button 
              onClick={() => onCancel(file.fileId)} 
              className="mf-cancel-btn"
              type="button"
          >
              <X size={14} />
              <span>Cancel</span>
          </button>
        </div>
      )}

      {/* --- MIDDLE: INFO GRID --- */}
      <div className="mf-info-grid">
         {/* Date */}
         <div className="mf-info-item">
            <span className="mf-label">
               <Calendar size={10} /> Uploaded
            </span>
            <span className="mf-value">
               {file.formattedDate}
            </span>
         </div>

         {/* Size */}
         <div className="mf-info-item">
            <span className="mf-label">
               <HardDrive size={10} /> Size
            </span>
            <span className="mf-value">
               {file.formattedSize}
            </span>
         </div>

         {/* Downloads */}
         <div className="mf-info-item">
            <span className="mf-label">
               <Download size={10} /> Downloads
            </span>
            <span className="mf-value">
               {file.downloadsCurrent} / {file.downloadsMax === -1 ? '∞' : file.downloadsMax}
            </span>
         </div>

         {/* Time Left */}
         <div className="mf-info-item">
            <span className="mf-label">
               <Clock size={14} /> Time Remaining:
            </span>
            <span className="mf-value">
               {file.timeLeft ? file.timeLeft : 0 }
            </span>
         </div>
      </div>

      {/* --- SECURITY ROW --- */}
      <div className="mf-security-row">
         
         {/* Status Pill */}
         <div 
           className="mf-status-pill"
           style={{ background: file.statusObj.color, color: file.statusObj.text }}
         >
           {file.statusObj.icon} {file.statusObj.label}
         </div>

         {/* PIN Box */}
         {file.pinCode && (
           <div className="mf-badge pin">
              <Key size={12} color="#d97706" />
              <span className="mf-badge-label">PIN:</span>
              <span className="mf-badge-value">{file.pinCode}</span>
           </div>
         )}

         {/* Group Box */}
         {file.distributedGroup && (
           <div className="mf-badge group">
              <Users size={12} color="#2563eb" />
              <span className="mf-badge-label">Group:</span>
              <span className="mf-badge-value">{file.distributedGroup}</span>
           </div>
         )}
      </div>

    </div>
  );
};

export default FileCard;
