import React, { useContext } from 'react';
import { DownloadContext } from '../../Context/DownloadContext';
import FileHeader from './parts/FileHeader';
import FileMetadata from './parts/FileMetadata';
import PinSection from './parts/PinSection';
import ActionButton from './parts/ActionButton';

export default function DownloadCard() {
  const { 
    fileData, 
    status, 
    errorMsg, 
    pin, 
    setPin, 
    handleDownload, 
    fileId 
  } = useContext(DownloadContext);

  const now = Math.floor(Date.now() / 1000);
  const isExpired = fileData.fileExpiresAt < now;
  const isLimitReached = fileData.downloadsMax !== -1 && fileData.downloadsCurrent >= fileData.downloadsMax;
  const isDisabled = isExpired || isLimitReached;

  return (
    <div className="download-container">
      <div className="download-card">
        
        <FileHeader fileData={fileData} fileId={fileId} />

        <div className="divider"></div>

        <FileMetadata 
          fileData={fileData} 
          isExpired={isExpired} 
          isLimitReached={isLimitReached} 
        />

        {fileData.isPinLocked && !isDisabled && (
          <PinSection 
            pin={pin} 
            setPin={setPin} 
            errorMsg={errorMsg} 
          />
        )}

        {errorMsg && <p className="error-text">{errorMsg}</p>}

        <ActionButton 
          status={status}
          isDisabled={isDisabled}
          isExpired={isExpired}
          isLimitReached={isLimitReached}
          handleDownload={handleDownload}
        />

      </div>
    </div>
  );
}