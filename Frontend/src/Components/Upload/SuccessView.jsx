import React, { useContext, useState } from 'react';
import { UploadContext } from '../../Context/UploadContext';
import { RotateCcw, CheckCircle, Copy, Check, ExternalLink } from 'lucide-react';
import QRCode from 'react-qr-code';

export default function SuccessView() {
  const { uploadResult, resetUpload } = useContext(UploadContext);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(uploadResult.downloadLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000); // Reset icon after 2s
  };

  return (
    <div className="upload-container">
      <div className="success-card">
        
        {/* Icon & Title */}
        <div className="success-icon">
            <CheckCircle size={64} color="#10b981" />
        </div>
        
        <h2>Upload Complete!</h2>
        
        <div className="success-details">
            <p>Your file expires on: <strong>{uploadResult.expiresAt}</strong></p>
            <p>File Unique ID: <strong>{uploadResult.fileId}</strong></p>
        </div>

        {/* QR Code */}
        <div className="qr-container">
            <QRCode 
                value={uploadResult.downloadLink} 
                size={140} 
                fgColor="#0f172a"
                bgColor="#ffffff"
            />
        </div>

        {/* --- NEW LINK BOX LAYOUT --- */}
        <div className="link-wrapper">
            
            {/* 1. The Input & Small Copy Button */}
            <div className="compact-link-box">
                <input type="text" readOnly value={uploadResult.downloadLink} />
                <button 
                    className={`btn-copy-small ${copied ? 'copied' : ''}`} 
                    onClick={handleCopy}
                    title="Copy to clipboard"
                >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                </button>
            </div>

            {/* 2. The Direct Clickable Link */}
            <a 
                href={uploadResult.downloadLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="direct-link"
            >
                Open Download Page <ExternalLink size={14} />
            </a>

        </div>
              
        {/* Restart Button */}
        <button onClick={resetUpload} className="btn-restart">
            <RotateCcw size={20} />
            Start New Upload
        </button>

      </div>
    </div>
  );
}