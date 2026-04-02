import React, { useContext, useRef } from 'react';
import { UploadContext } from '../../Context/UploadContext';
import { isMobile } from 'react-device-detect';
import { UploadCloud, File, X, AlertCircle } from 'lucide-react';

export default function FileDropZone() {
  const { selectedFile, handleFileSelect, resetUpload, errorMessage, user } = useContext(UploadContext);
  const fileInputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    handleFileSelect(e.dataTransfer.files[0]);
  };

  return (
    <div className="upload-section main-drop">
      <h2>Upload File</h2>
      <p className="sub-text">Max size: {user ? '500MB' : '50MB'}</p>
      
      <div 
        className={`drop-zone ${selectedFile ? 'has-file' : ''}`}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileInputRef.current.click()}
      >
        <input type="file" ref={fileInputRef} hidden onChange={(e) => handleFileSelect(e.target.files[0])} />
        
        {selectedFile ? (
          <div className="file-preview">
            <File size={48} className="file-icon" />
            <div className="file-info">
              <span className="file-name">{selectedFile.name}</span>
              <span className="file-size">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</span>
            </div>
            <button className="remove-file-btn" onClick={(e) => { e.stopPropagation(); resetUpload(); }}>
              <X size={20} />
            </button>
          </div>
        ) : (
          <div className="empty-state">
            <UploadCloud size={64} className="upload-icon" />
            <h3>Click {!isMobile && "or Drag File"} Here</h3>
          </div>
        )}
      </div>
      
      {errorMessage && <div className="error-banner"><AlertCircle size={16}/> {errorMessage}</div>}
    </div>
  );
}