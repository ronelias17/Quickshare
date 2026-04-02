import React from 'react';
import { User, Calendar, Clock, HardDrive } from 'lucide-react';
import FormatDate from '../../../HelperFunctions/FormatDate';

const FileMetadata = ({ fileData, isExpired, isLimitReached }) => {
  return (
    <div className="meta-grid">
      {/* 1. Shared By */}
      <div className="meta-item">
        <User size={18} />
        <span>Shared by: <strong>{fileData.ownerName || 'Anonymous'}</strong></span>
      </div>

      {/* 2. Upload Date */}
      <div className="meta-item">
        <Calendar size={18} />
        <span>Uploaded: <strong>{FormatDate(fileData.uploadDate)}</strong></span>
      </div>

      {/* 3. Expiration */}
      <div className="meta-item">
        <Clock size={18} />
        <span style={{ color: isExpired ? '#ef4444' : 'inherit' }}>
            Expires: <strong>{FormatDate(fileData.fileExpiresAt)}</strong>
        </span>
      </div>

      {/* 4. Downloads */}
      <div className="meta-item">
        <HardDrive size={18} />
        <span style={{ color: isLimitReached ? '#ef4444' : 'inherit' }}>
            Downloads: <strong>{fileData.downloadsCurrent} / {fileData.downloadsMax === -1 ? '∞' : fileData.downloadsMax}</strong>
        </span>
      </div>
    </div>
  );
};

export default FileMetadata;
