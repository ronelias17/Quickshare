import React from 'react';
import { File } from 'lucide-react';
import QRCode from 'react-qr-code';
import FormatBytes from '../../../HelperFunctions/FormatBytes';
import { FRONTEND_URL } from '../../../HelperFunctions/app_config';

const FileHeader = ({ fileData, fileId }) => {
  return (
    <div className="file-header">
      <div className="header-icon-box">
        <File size={40} color="#2563eb" />
      </div>
      
      <div className="file-details">
        <h1>{fileData.filename}</h1>
        <span className="meta-tag">{FormatBytes(fileData.fileSize)}</span>
      </div>

      <div className="qr-wrapper">
        <QRCode 
            value={`${FRONTEND_URL}/index.html#/download/${fileId}`} 
            size={90} 
            fgColor="#0f172a"
            bgColor="#ffffff"
            style={{ height: "auto", maxWidth: "100%", width: "100%" }}
        />
      </div>
    </div>
  );
};

export default FileHeader;
